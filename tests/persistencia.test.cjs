"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { URL } = require("node:url");

function cargarModulo(archivo, clave, extras = {}) {
  const datos = new Map(Object.entries(extras.storageData || {}));
  let bloquearEscritura = false;
  const localStorage = {
    getItem(nombre) { return datos.has(nombre) ? datos.get(nombre) : null; },
    setItem(nombre, valor) {
      if (bloquearEscritura) throw new Error("Escritura bloqueada en prueba");
      datos.set(nombre, String(valor));
    }
  };
  let secuencia = 0;
  const crypto = { randomUUID: () => "id-prueba-" + (++secuencia) };
  const sandbox = {
    window: { crypto, ...extras.window },
    crypto,
    document: {
      readyState: "loading",
      addEventListener() {},
      getElementById() { return null; }
    },
    localStorage,
    URL,
    console: { error() {}, warn() {}, log() {} },
    alert() {},
    confirm() { return true; },
    ...extras
  };
  const source = fs.readFileSync(path.join(__dirname, "..", archivo), "utf8");
  vm.runInNewContext(source, sandbox, { filename: archivo });
  return {
    api: sandbox.window[archivo === "materiales.js" ? "MaterialesElectricPro" : "ProyectosElectricPro"],
    bloquear(valor) { bloquearEscritura = valor; },
    datos
  };
}

test("materiales: no crea ni duplica listas si falla la persistencia", () => {
  const entorno = cargarModulo("materiales.js", "electricpro_materiales");
  const api = entorno.api;
  const cantidadInicial = api.listar().length;
  entorno.bloquear(true);

  assert.equal(api.crearLista("No persistida"), false);
  assert.equal(api.duplicarLista(), false);
  assert.equal(api.listar().length, cantidadInicial);
  assert.equal(api.obtenerListaActual().nombre, "Materiales del proyecto");
});

test("materiales: revierte selección y eliminación de listas si falla el guardado", () => {
  const entorno = cargarModulo("materiales.js", "electricpro_materiales");
  const api = entorno.api;
  const primera = api.obtenerListaActual();
  const segunda = api.crearLista("Segunda");
  assert.ok(segunda);
  assert.equal(api.seleccionarLista(primera.id), true);

  entorno.bloquear(true);
  assert.equal(api.seleccionarLista(segunda.id), false);
  assert.equal(api.obtenerListaActual().id, primera.id);
  assert.equal(api.eliminarLista(segunda.id), false);
  assert.equal(api.buscarLista(segunda.id).id, segunda.id);
});

test("materiales: no informa eliminación de material si no se guardó", () => {
  const entorno = cargarModulo("materiales.js", "electricpro_materiales");
  const api = entorno.api;
  const material = api.agregar({ nombre: "Interruptor", cantidad: 2, precio: 1000 });
  assert.ok(material);

  entorno.bloquear(true);
  assert.equal(api.eliminar(material.id), false);
  assert.equal(
    api.obtenerListaActual().materiales.some(item => item.id === material.id),
    true
  );
});


test("materiales: revierte la fecha si falla agregar o actualizar un material", () => {
  const entorno = cargarModulo("materiales.js", "electricpro_materiales");
  const api = entorno.api;
  const lista = api.obtenerListaActual();
  const material = api.agregar({ nombre: "Protección", cantidad: 1, precio: 500 });
  assert.ok(material);
  const fechaAntesDeAgregar = lista.fechaActualizacion;

  entorno.bloquear(true);
  assert.equal(api.agregar({ nombre: "No guardado", cantidad: 1, precio: 100 }), false);
  assert.equal(lista.fechaActualizacion, fechaAntesDeAgregar);

  const fechaAntesDeActualizar = lista.fechaActualizacion;
  assert.equal(api.actualizar(material.id, { precio: 900 }), false);
  assert.equal(lista.fechaActualizacion, fechaAntesDeActualizar);
  assert.equal(api.obtenerListaActual().materiales.find(item => item.id === material.id).precio, 500);
});

test("materiales: revierte el renombrado cuando falla la persistencia", () => {
  const entorno = cargarModulo("materiales.js", "electricpro_materiales");
  const api = entorno.api;
  const nombreAnterior = api.obtenerListaActual().nombre;

  entorno.bloquear(true);
  assert.equal(api.renombrarLista("Nombre no guardado"), false);
  assert.equal(api.obtenerListaActual().nombre, nombreAnterior);
});

test("proyectos: conserva asociaciones si falla el guardado al desvincular", () => {
  const entorno = cargarModulo("proyectos.js", "electricpro_proyectos", {
    window: {
      TablerosElectricPro: { buscar: id => id === "tablero-1" ? { id } : null },
      MaterialesElectricPro: { buscarLista: id => id === "lista-1" ? { id } : null }
    }
  });
  const api = entorno.api;
  const proyecto = api.crear({ nombre: "Proyecto de prueba" });
  assert.ok(proyecto);
  assert.equal(api.vincularTablero(proyecto.id, "tablero-1"), true);
  assert.equal(api.vincularListaMateriales(proyecto.id, "lista-1"), true);

  entorno.bloquear(true);
  assert.equal(api.desvincularTablero(proyecto.id, "tablero-1"), false);
  assert.equal(api.desvincularListaMateriales(proyecto.id, "lista-1"), false);
  assert.deepEqual(Array.from(proyecto.tablerosIds), ["tablero-1"]);
  assert.deepEqual(Array.from(proyecto.listasMaterialesIds), ["lista-1"]);
});


test("proyectos: revierte asociaciones y fecha si falla guardar al vincular", () => {
  const entorno = cargarModulo("proyectos.js", "electricpro_proyectos", {
    window: {
      TablerosElectricPro: { buscar: id => id === "tablero-2" ? { id } : null },
      MaterialesElectricPro: { buscarLista: id => id === "lista-2" ? { id } : null }
    }
  });
  const api = entorno.api;
  const proyecto = api.crear({ nombre: "Proyecto de vinculación" });
  assert.ok(proyecto);
  const fechaAnterior = proyecto.fechaActualizacion;

  entorno.bloquear(true);
  assert.equal(api.vincularTablero(proyecto.id, "tablero-2"), false);
  assert.equal(api.vincularListaMateriales(proyecto.id, "lista-2"), false);
  assert.deepEqual(Array.from(proyecto.tablerosIds), []);
  assert.deepEqual(Array.from(proyecto.listasMaterialesIds), []);
  assert.equal(proyecto.fechaActualizacion, fechaAnterior);
});


test("proyectos: importa el estado dentro de la misma escritura persistente", () => {
  class FileReaderPrueba {
    readAsText() {
      this.result = JSON.stringify({
        nombre: "Proyecto importado",
        estado: "Finalizado",
        cliente: "Cliente de prueba"
      });
      this.onload();
    }
  }
  const entorno = cargarModulo("proyectos.js", "electricpro_proyectos", {
    FileReader: FileReaderPrueba
  });

  assert.equal(entorno.api.importarJSON({ nombre: "archivo.json" }), true);
  assert.equal(entorno.api.listar().length, 1);
  assert.equal(entorno.api.listar()[0].estado, "Finalizado");
  const guardados = JSON.parse(entorno.datos.get("electricpro_proyectos"));
  assert.equal(guardados.proyectos[0].estado, "Finalizado");
});

test("proyectos: no deja un proyecto parcial si falla la escritura de una importación", () => {
  class FileReaderPrueba {
    readAsText() {
      this.result = JSON.stringify({
        nombre: "Proyecto que no debe quedar",
        estado: "Finalizado"
      });
      this.onload();
    }
  }
  const entorno = cargarModulo("proyectos.js", "electricpro_proyectos", {
    FileReader: FileReaderPrueba
  });

  entorno.bloquear(true);
  assert.equal(entorno.api.importarJSON({ nombre: "archivo.json" }), true);
  assert.equal(entorno.api.listar().length, 0);
  const guardados = JSON.parse(entorno.datos.get("electricpro_proyectos"));
  assert.equal(guardados.proyectos.length, 0);
});


test("materiales: conserva datos originales si el almacenamiento contiene JSON dañado", () => {
  const original = "{datos-materiales-incompletos";
  const entorno = cargarModulo("materiales.js", "electricpro_materiales", {
    storageData: { electricpro_materiales: original }
  });

  assert.equal(entorno.datos.get("electricpro_materiales"), original);
  assert.equal(entorno.api.crearLista("No debe sobrescribir"), false);
  assert.equal(entorno.datos.get("electricpro_materiales"), original);
});

test("proyectos: conserva datos originales si el almacenamiento contiene JSON dañado", () => {
  const original = "{datos-proyectos-incompletos";
  const entorno = cargarModulo("proyectos.js", "electricpro_proyectos", {
    storageData: { electricpro_proyectos: original }
  });

  assert.equal(entorno.datos.get("electricpro_proyectos"), original);
  assert.equal(entorno.api.crear({ nombre: "No debe sobrescribir" }), null);
  assert.equal(entorno.datos.get("electricpro_proyectos"), original);
});


test("materiales: no descarta listas o materiales con estructura inválida", () => {
  const original = JSON.stringify({
    listas: [{ id: "lista-con-datos", nombre: "Lista", materiales: "dato-inválido" }]
  });
  const entorno = cargarModulo("materiales.js", "electricpro_materiales", {
    storageData: { electricpro_materiales: original }
  });

  assert.equal(entorno.api.crearLista("No debe sobrescribir"), false);
  assert.equal(entorno.datos.get("electricpro_materiales"), original);
});

test("proyectos: no elimina asociaciones con estructura inválida al cargar", () => {
  const original = JSON.stringify({
    proyectos: [{
      id: "proyecto-con-asociacion",
      nombre: "Proyecto",
      tablerosIds: "asociación-inválida",
      listasMaterialesIds: ["lista-existente"]
    }]
  });
  const entorno = cargarModulo("proyectos.js", "electricpro_proyectos", {
    storageData: { electricpro_proyectos: original }
  });

  assert.equal(entorno.api.crear({ nombre: "No debe sobrescribir" }), null);
  assert.equal(entorno.datos.get("electricpro_proyectos"), original);
});

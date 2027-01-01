"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("mantiene asociaciones de proyecto si falla el almacenamiento al desvincular", () => {
  const codigo = fs.readFileSync(
    path.join(__dirname, "..", "proyectos.js"),
    "utf8"
  );
  const proyecto = {
    id: "proyecto-1",
    nombre: "Instalación de prueba",
    cliente: "",
    ubicacion: "",
    tipo: "Residencial",
    descripcion: "",
    estado: "En desarrollo",
    fechaCreacion: "2026-12-31T00:00:00.000Z",
    fechaActualizacion: "2026-12-31T00:00:00.000Z",
    tablerosIds: ["tablero-1"],
    listasMaterialesIds: ["lista-1"]
  };
  const almacen = new Map([
    ["electricpro_proyectos", JSON.stringify({
      version: "5.1.0",
      proyectoActivo: "proyecto-1",
      proyectos: [proyecto]
    })]
  ]);
  let bloquearEscritura = false;
  const localStorage = {
    getItem(key) {
      return almacen.has(key) ? almacen.get(key) : null;
    },
    setItem(key, value) {
      if (bloquearEscritura) throw new Error("Almacenamiento lleno");
      almacen.set(key, String(value));
    }
  };
  const document = {
    readyState: "loading",
    addEventListener() {},
    getElementById() { return null; }
  };
  const window = {};
  const sandbox = {
    window,
    document,
    localStorage,
    console,
    alert() {},
    confirm() { return true; },
    Date
  };

  vm.runInNewContext(codigo, sandbox, {
    filename: "proyectos.js"
  });

  const modulo = window.ProyectosElectricPro;
  const registro = modulo.obtenerProyecto("proyecto-1");
  const fechaAnterior = registro.fechaActualizacion;
  const estadoPersistido = almacen.get("electricpro_proyectos");
  bloquearEscritura = true;

  assert.equal(
    modulo.desvincularTablero("proyecto-1", "tablero-1"),
    false
  );
  assert.deepEqual(
    Array.from(registro.tablerosIds),
    ["tablero-1"]
  );
  assert.equal(registro.fechaActualizacion, fechaAnterior);

  assert.equal(
    modulo.desvincularListaMateriales("proyecto-1", "lista-1"),
    false
  );
  assert.deepEqual(
    Array.from(registro.listasMaterialesIds),
    ["lista-1"]
  );
  assert.equal(registro.fechaActualizacion, fechaAnterior);

  assert.equal(
    modulo.desvincularTablero("proyecto-1", "inexistente"),
    false
  );
  assert.equal(
    modulo.desvincularListaMateriales("proyecto-1", "inexistente"),
    false
  );
  assert.equal(
    almacen.get("electricpro_proyectos"),
    estadoPersistido
  );
});

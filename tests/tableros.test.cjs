"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function crearEntorno(valorInicial) {
  let valor = valorInicial;
  let bloquearEscritura = false;
  const alertas = [];
  const localStorage = {
    getItem() { return valor; },
    setItem(clave, nuevo) {
      if (bloquearEscritura) throw new Error("Escritura bloqueada en prueba");
      valor = String(nuevo);
    }
  };
  const sandbox = {
    window: {},
    document: {
      readyState: "loading",
      addEventListener() {},
      getElementById() { return null; }
    },
    localStorage,
    alert(mensaje) { alertas.push(mensaje); },
    console: { error() {}, warn() {}, log() {} },
    setTimeout() {}
  };
  const source = fs.readFileSync(path.join(__dirname, "..", "tableros.js"), "utf8");
  vm.runInNewContext(source, sandbox, { filename: "tableros.js" });
  return {
    api: sandbox.window.TablerosElectricPro,
    alertas,
    leer() { return valor; },
    bloquear(valor) { bloquearEscritura = valor; }
  };
}

test("tableros: conserva JSON dañado y bloquea nuevas escrituras", () => {
  const original = "{tableros-incompletos";
  const entorno = crearEntorno(original);

  assert.equal(entorno.api.listar().length, 0);
  assert.equal(entorno.api.crear({ nombre: "No debe sobrescribir" }), null);
  assert.equal(entorno.leer(), original);
  assert.ok(entorno.alertas.length > 0);
});

test("tableros: rechaza registros con componentes o circuitos inválidos", () => {
  const original = JSON.stringify([{
    id: "tablero-1",
    nombre: "Tablero dañado",
    componentes: "no-es-array",
    circuitos: []
  }]);
  const entorno = crearEntorno(original);

  assert.equal(entorno.api.listar().length, 0);
  assert.equal(entorno.api.crear({ nombre: "No debe sobrescribir" }), null);
  assert.equal(entorno.leer(), original);
});


test("tableros: revierte creación y edición si falla la persistencia", () => {
  const entorno = crearEntorno(null);
  const tablero = entorno.api.crear({ nombre: "Tablero inicial" });
  assert.ok(tablero);
  const original = JSON.stringify(tablero);
  entorno.bloquear(true);

  assert.equal(entorno.api.crear({ nombre: "No guardado" }), null);
  assert.equal(entorno.api.actualizar(tablero.id, { nombre: "Nombre no guardado" }), false);
  assert.equal(JSON.stringify(entorno.api.buscar(tablero.id)), original);
  assert.equal(entorno.api.agregarComponente(tablero.id, { nombre: "Protección" }), false);
  assert.equal(entorno.api.agregarCircuito(tablero.id, { nombre: "Circuito" }), false);
  assert.equal(entorno.api.definirDimensiones(tablero.id, 30, 40, 20), false);
  assert.equal(JSON.stringify(entorno.api.buscar(tablero.id)), original);
});

test("tableros: revierte eliminación y duplicación si falla la persistencia", () => {
  const entorno = crearEntorno(null);
  const tablero = entorno.api.crear({ nombre: "Tablero original" });
  assert.ok(tablero);
  entorno.bloquear(true);

  assert.equal(entorno.api.duplicar(tablero.id), false);
  assert.equal(entorno.api.eliminar(tablero.id), false);
  assert.equal(entorno.api.listar().length, 1);
  assert.equal(entorno.api.buscar(tablero.id).nombre, "Tablero original");
});


test("tableros: rechaza tensión inválida sin aplicar otros cambios", () => {
  const entorno = crearEntorno(null);
  const tablero = entorno.api.crear({ nombre: "Tablero sin cambios" });
  const original = JSON.stringify(tablero);

  assert.throws(
    () => entorno.api.actualizar(tablero.id, {
      nombre: "Cambio parcial",
      tension: 0
    }),
    /tensión debe ser positiva/
  );
  assert.equal(JSON.stringify(entorno.api.buscar(tablero.id)), original);
});

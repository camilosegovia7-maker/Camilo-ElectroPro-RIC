"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function crearEntorno(valorInicial) {
  let valor = valorInicial;
  const alertas = [];
  const localStorage = {
    getItem() { return valor; },
    setItem(clave, nuevo) { valor = String(nuevo); }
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
    leer() { return valor; }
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

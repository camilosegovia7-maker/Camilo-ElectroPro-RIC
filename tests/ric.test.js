"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function cargarModulo() {
  const codigo = fs.readFileSync(path.join(__dirname, "..", "modulos.js"), "utf8");
  const window = {};
  const document = {
    readyState: "loading",
    addEventListener() {},
    getElementById() { return null; }
  };
  vm.runInNewContext(codigo, { window, document, console, Date, Number, String, Array }, {
    filename: "modulos.js"
  });
  return window.ModulosElectricPro;
}

test("catálogo RIC contiene los 19 pliegos identificados", () => {
  const modulo = cargarModulo();
  assert.equal(modulo.pliegosRIC.length, 19);
  assert.deepEqual(
    Array.from(modulo.pliegosRIC, item => item.numero),
    Array.from({ length: 19 }, (_, index) => index + 1)
  );
});

test("cada pliego apunta a un documento HTTPS del dominio oficial SEC", () => {
  const modulo = cargarModulo();
  for (const pliego of modulo.pliegosRIC) {
    assert.ok(pliego.nombre.length > 5, "Nombre descriptivo para " + pliego.codigo);
    assert.ok(pliego.url.startsWith("https://www.sec.cl/"), "URL oficial para " + pliego.codigo);
    assert.ok(pliego.url.toLowerCase().endsWith(".pdf") || pliego.url.includes(".pdf?"), "PDF para " + pliego.codigo);
  }
});

test("RIC 15 identifica explícitamente la versión 2024 publicada por SEC", () => {
  const modulo = cargarModulo();
  const ric15 = modulo.pliegosRIC.find(item => item.numero === 15);
  assert.match(ric15.nombre, /versión 2024/i);
  assert.match(ric15.url, /2024\/03\/RIC-N15-Version-2024\.pdf$/);
});

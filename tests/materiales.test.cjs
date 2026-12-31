"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const raiz = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(raiz, "materiales.js"), "utf8");
const html = fs.readFileSync(path.join(raiz, "index.html"), "utf8");

const almacenamiento = new Map();
const sandbox = {
  window: { crypto: { randomUUID: () => "test-id-" + Math.random() } },
  document: {
    readyState: "loading",
    addEventListener() {},
    getElementById() { return null; }
  },
  localStorage: {
    getItem(clave) { return almacenamiento.has(clave) ? almacenamiento.get(clave) : null; },
    setItem(clave, valor) { almacenamiento.set(clave, valor); }
  },
  console,
  alert() {},
  Intl,
  Date,
  Math,
  JSON,
  Number,
  String,
  Array
};

vm.runInNewContext(source, sandbox, { filename: "materiales.js" });
const materiales = sandbox.window.MaterialesElectricPro;

test("permite registrar el precio unitario y calcula el subtotal", () => {
  const item = materiales.agregar({
    nombre: "Cable cobre",
    cantidad: 3,
    unidad: "Metro",
    precio: 1250
  });

  assert.ok(item);
  assert.equal(item.precio, 1250);
  assert.equal(materiales.subtotal(item), 3750);
  assert.equal(materiales.total(), 3750);
});

test("rechaza precios unitarios negativos", () => {
  const item = materiales.agregar({
    nombre: "Material inválido",
    cantidad: 1,
    precio: -1
  });

  assert.equal(item, false);
});

test("el formulario inicial incluye el campo de precio unitario", () => {
  assert.match(html, /id="materialPrecio"/);
  assert.match(source, /const precio = document\.getElementById\("materialPrecio"\)/);
  assert.match(source, /precio: precio\.value/);
});

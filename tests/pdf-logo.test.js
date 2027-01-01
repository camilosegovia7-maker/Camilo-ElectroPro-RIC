"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function cargarExportador() {
  const source = fs.readFileSync(path.join(__dirname, "..", "exportar.js"), "utf8");
  const values = new Map();
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const window = {};
  vm.runInNewContext(source, { window, localStorage, console });
  return window.ExportarElectricPro;
}

test("el informe parte sin logotipo y en formato neutral", () => {
  const api = cargarExportador();
  assert.deepEqual(JSON.parse(JSON.stringify(api.obtenerConfiguracionLogo())), { logo: "", posicion: "arriba" });
});

test("acepta únicamente imágenes PNG y JPEG en data URL base64", () => {
  const api = cargarExportador();
  assert.equal(api.esDataUrlLogoValida("data:image/png;base64,aGVsbG8="), true);
  assert.equal(api.esDataUrlLogoValida("data:image/jpeg;base64,aGVsbG8="), true);
  assert.equal(api.esDataUrlLogoValida("data:image/svg+xml;base64,PHN2Zz4="), false);
  assert.equal(api.esDataUrlLogoValida("javascript:alert(1)"), false);
  assert.equal(api.esDataUrlLogoValida("https://example.com/logo.png"), false);
});

test("normaliza ubicaciones no permitidas sin descartar un PNG válido", () => {
  const api = cargarExportador();
  const config = api.normalizarConfiguracionLogo({ logo: "data:image/png;base64,aGVsbG8=", posicion: "centro" });
  assert.equal(config.logo, "data:image/png;base64,aGVsbG8=");
  assert.equal(config.posicion, "arriba");
});

test("guarda y recupera la configuración privada del logotipo", () => {
  const api = cargarExportador();
  const config = { logo: "data:image/jpeg;base64,aGVsbG8=", posicion: "marca-agua" };
  assert.equal(api.guardarConfiguracionLogo(config), true);
  assert.deepEqual(JSON.parse(JSON.stringify(api.obtenerConfiguracionLogo())), config);
});

test("rechaza configuraciones de logotipo malformadas al guardar", () => {
  const api = cargarExportador();
  assert.equal(api.guardarConfiguracionLogo({ logo: "data:image/svg+xml;base64,PHN2Zz4=", posicion: "derecha" }), true);
  assert.deepEqual(JSON.parse(JSON.stringify(api.obtenerConfiguracionLogo())), { logo: "", posicion: "derecha" });
});

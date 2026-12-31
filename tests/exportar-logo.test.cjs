"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "exportar.js"), "utf8");
const almacenamiento = new Map();
const sandbox = {
  window: {},
  document: {},
  localStorage: {
    getItem(clave) { return almacenamiento.has(clave) ? almacenamiento.get(clave) : null; },
    setItem(clave, valor) { almacenamiento.set(clave, valor); }
  },
  console,
  Intl,
  Date,
  JSON,
  Number,
  String,
  Array,
  Object,
  Promise,
  RegExp
};

vm.runInNewContext(source, sandbox, { filename: "exportar.js" });
const exportador = sandbox.window.ExportarElectricPro;

test("el informe mantiene diseño neutral cuando no hay logotipo", () => {
  const html = exportador.construirInforme();
  assert.doesNotMatch(html, /<img class="logo-informe/);
  assert.match(html, /Informe técnico de instalación eléctrica/);
});

test("el informe incorpora un logotipo PNG y la ubicación elegida", () => {
  almacenamiento.set(
    "electricpro_informe_identidad_v1",
    JSON.stringify({
      logo: "data:image/png;base64,iVBORw0KGgo=",
      posicion: "marca-agua"
    })
  );

  const html = exportador.construirInforme();
  assert.match(html, /class="logo-informe marca-agua"/);
  assert.match(html, /data:image\/png;base64,iVBORw0KGgo=/);
});

test("solo permite las cinco ubicaciones admitidas", () => {
  assert.equal(exportador.actualizarPosicionLogo("derecha"), true);
  assert.equal(exportador.actualizarPosicionLogo("centro"), false);
  const guardado = JSON.parse(almacenamiento.get("electricpro_informe_identidad_v1"));
  assert.equal(guardado.posicion, "derecha");
});

test("los márgenes laterales del logotipo se conservan al imprimir", () => {
  const html = exportador.construirInforme();
  assert.match(html, /@media print[\\s\\S]*body:has\\(\\.logo-informe\\.izquierda\\)[\\s\\S]*margin-left: 38mm/);
  assert.match(html, /@media print[\\s\\S]*body:has\\(\\.logo-informe\\.derecha\\)[\\s\\S]*margin-right: 38mm/);
});

test("el logotipo puede quitarse sin alterar los datos del proyecto", () => {
  almacenamiento.set("electricpro_proyectos", JSON.stringify([{ id: 1, nombre: "Proyecto de prueba" }]));
  assert.equal(exportador.eliminarLogo(), true);
  const html = exportador.construirInforme();
  assert.doesNotMatch(html, /<img class="logo-informe/);
  assert.match(html, /Proyecto de prueba/);
});

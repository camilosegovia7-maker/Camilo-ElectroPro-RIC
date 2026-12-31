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
  assert.match(html, /@media print[\s\S]*body:has\(\.logo-informe\.izquierda\)[\s\S]*margin-left: 38mm/);
  assert.match(html, /@media print[\s\S]*body:has\(\.logo-informe\.derecha\)[\s\S]*margin-right: 38mm/);
});

test("el logotipo puede quitarse sin alterar los datos del proyecto", () => {
  almacenamiento.set("electricpro_proyectos", JSON.stringify([{ id: 1, nombre: "Proyecto de prueba" }]));
  assert.equal(exportador.eliminarLogo(), true);
  const html = exportador.construirInforme();
  assert.doesNotMatch(html, /<img class="logo-informe/);
  assert.match(html, /Proyecto de prueba/);
});

test("el informe muestra subtotales por lista y total general del proyecto", () => {
  almacenamiento.set("electricpro_proyectos", JSON.stringify({
    proyectos: [{
      id: "p1",
      nombre: "Proyecto con varias listas",
      listasMaterialesIds: ["l1", "l2"]
    }],
    proyectoActivoId: "p1"
  }));
  almacenamiento.set("electricpro_materiales", JSON.stringify({
    listas: [
      {
        id: "l1",
        nombre: "Canalizaciones",
        materiales: [{ nombre: "Tubería", cantidad: 2, precio: 1500, unidad: "m" }]
      },
      {
        id: "l2",
        nombre: "Conductores",
        materiales: [{ nombre: "Cable", cantidad: 3, precio: 2000, unidad: "m" }]
      }
    ],
    listaActiva: "l1"
  }));

  const html = exportador.construirInforme();
  assert.match(html, /Subtotal — Canalizaciones/);
  assert.match(html, /Subtotal — Conductores/);
  assert.match(html, /Total de materiales:[\s\S]*\$9\.000/);
  assert.doesNotMatch(html, /<\\/tr>,/);
});

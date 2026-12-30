"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "..", "circuitos.js"),
  "utf8"
);

function crearEntorno(valorInicial) {
  const datos = new Map();
  if (valorInicial !== undefined) {
    datos.set("electricpro_circuitos", valorInicial);
  }
  let bloquearEscritura = false;

  const localStorage = {
    getItem(clave) {
      return datos.has(clave) ? datos.get(clave) : null;
    },
    setItem(clave, valor) {
      if (bloquearEscritura) {
        throw new Error("Almacenamiento bloqueado para la prueba");
      }
      datos.set(clave, String(valor));
    }
  };

  const sandbox = {
    window: {},
    localStorage,
    console: {
      error() {},
      warn() {},
      log() {}
    }
  };

  vm.runInNewContext(source, sandbox, {
    filename: "circuitos.js"
  });

  return {
    circuitos: sandbox.window.CircuitosElectricPro,
    bloquearEscritura(valor) {
      bloquearEscritura = valor;
    },
    datos
  };
}

test("crea circuitos y persiste puntos y potencia", () => {
  const entorno = crearEntorno();
  const circuito = entorno.circuitos.crear({
    nombre: "Circuito de prueba",
    puntos: [{ tipo: "Iluminación", potencia: 100, cantidad: 2 }]
  });

  assert.equal(circuito.potencia, 200);
  assert.ok(Math.abs(circuito.corriente - (200 / 220)) < 1e-12);

  const guardado = JSON.parse(
    entorno.datos.get("electricpro_circuitos")
  );
  assert.equal(guardado.length, 1);
  assert.equal(guardado[0].puntos.length, 1);
});

test("revierte la adición de un punto si falla el guardado", () => {
  const entorno = crearEntorno();
  const circuito = entorno.circuitos.crear({ nombre: "Circuito" });
  const anterior = JSON.stringify(entorno.circuitos.buscar(circuito.id));

  entorno.bloquearEscritura(true);

  assert.equal(
    entorno.circuitos.agregarPunto(circuito.id, { potencia: 100 }),
    false
  );
  assert.equal(
    JSON.stringify(entorno.circuitos.buscar(circuito.id)),
    anterior
  );
});

test("revierte la actualización si falla el guardado", () => {
  const entorno = crearEntorno();
  const circuito = entorno.circuitos.crear({ nombre: "Original" });
  const anterior = JSON.stringify(entorno.circuitos.buscar(circuito.id));

  entorno.bloquearEscritura(true);

  assert.equal(
    entorno.circuitos.actualizar(circuito.id, { nombre: "Modificado" }),
    false
  );
  assert.equal(
    JSON.stringify(entorno.circuitos.buscar(circuito.id)),
    anterior
  );
});

test("restaura el circuito si falla su eliminación", () => {
  const entorno = crearEntorno();
  const circuito = entorno.circuitos.crear({ nombre: "Conservar" });

  entorno.bloquearEscritura(true);

  assert.equal(entorno.circuitos.eliminar(circuito.id), false);
  assert.equal(entorno.circuitos.listar().length, 1);
  assert.equal(entorno.circuitos.buscar(circuito.id).nombre, "Conservar");
});

test("no conserva un circuito nuevo cuando falla su primer guardado", () => {
  const entorno = crearEntorno();
  entorno.bloquearEscritura(true);

  assert.throws(
    () => entorno.circuitos.crear({ nombre: "No persistir" }),
    /No se pudo guardar el circuito/
  );
  assert.equal(entorno.circuitos.listar().length, 0);
});

test("restaura los datos anteriores si falla la importación", () => {
  const entorno = crearEntorno();
  const original = entorno.circuitos.crear({ nombre: "Original" });

  entorno.bloquearEscritura(true);

  assert.throws(
    () => entorno.circuitos.importar([
      { nombre: "Importado", puntos: [] }
    ]),
    /No se pudieron guardar los circuitos importados/
  );

  assert.equal(entorno.circuitos.listar().length, 1);
  assert.equal(entorno.circuitos.listar()[0].id, original.id);
  assert.equal(entorno.circuitos.listar()[0].nombre, "Original");
});


test("protege circuitos si el almacenamiento contiene JSON dañado", () => {
  const original = "{circuitos-incompletos";
  const entorno = crearEntorno(original);

  assert.equal(entorno.circuitos.listar().length, 0);
  assert.throws(
    () => entorno.circuitos.crear({ nombre: "No sobrescribir" }),
    /No se pudo guardar el circuito/
  );
  assert.equal(entorno.datos.get("electricpro_circuitos"), original);
});

test("rechaza circuitos con puntos de estructura inválida", () => {
  const original = JSON.stringify([{
    id: "circuito-1",
    nombre: "Circuito dañado",
    puntos: "no-es-array"
  }]);
  const entorno = crearEntorno(original);

  assert.equal(entorno.circuitos.listar().length, 0);
  assert.throws(
    () => entorno.circuitos.crear({ nombre: "No sobrescribir" }),
    /No se pudo guardar el circuito/
  );
  assert.equal(entorno.datos.get("electricpro_circuitos"), original);
});

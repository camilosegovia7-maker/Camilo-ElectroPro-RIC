"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { URL } = require("node:url");

const source = fs.readFileSync(
  path.join(__dirname, "..", "motores.js"),
  "utf8"
);

function crearEntorno(datosIniciales = [], valorCrudo) {
  const datos = new Map([
    ["electricpro_motores", valorCrudo === undefined
      ? JSON.stringify(datosIniciales)
      : valorCrudo]
  ]);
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
    document: {
      readyState: "loading",
      addEventListener() {},
      getElementById() { return null; }
    },
    localStorage,
    URL,
    console: { error() {}, warn() {}, log() {} },
    alert() {},
    confirm() { return true; }
  };

  vm.runInNewContext(source, sandbox, {
    filename: "motores.js"
  });

  return {
    motores: sandbox.window.MotoresPortones,
    datos,
    bloquearEscritura(valor) {
      bloquearEscritura = valor;
    }
  };
}

test("expone la biblioteca de motores y rechaza datos obligatorios vacíos", () => {
  const entorno = crearEntorno();

  assert.ok(entorno.motores);
  assert.equal(typeof entorno.motores.registrarMotor, "function");
  assert.equal(
    entorno.motores.registrarMotor({ fabricante: "FAAC", modelo: " " }).correcto,
    false
  );
  assert.equal(
    entorno.motores.registrarMotor({ fabricante: "", modelo: "C720" }).correcto,
    false
  );
  assert.equal(entorno.motores.listarMotores().length, 0);
});

test("registra y recupera un motor desde el almacenamiento", () => {
  const entorno = crearEntorno();
  const resultado = entorno.motores.registrarMotor({
    fabricante: "FAAC",
    modelo: "C720",
    tension: "230 V AC"
  });

  assert.equal(resultado.correcto, true);
  assert.equal(resultado.motor.fabricante, "FAAC");

  const guardados = JSON.parse(
    entorno.datos.get("electricpro_motores")
  );
  assert.equal(guardados.length, 1);
  assert.equal(guardados[0].modelo, "C720");
  assert.equal(
    entorno.motores.consultarMotor(resultado.motor.id).modelo,
    "C720"
  );
});

test("rechaza enlaces de manual que no usan HTTP o HTTPS", () => {
  const entorno = crearEntorno();

  const resultado = entorno.motores.registrarMotor({
    fabricante: "FAAC",
    modelo: "C720",
    manual: "javascript:alert(1)"
  });

  assert.equal(resultado.correcto, false);
  assert.equal(entorno.motores.listarMotores().length, 0);
});

test("no confirma un registro si falla la escritura", () => {
  const entorno = crearEntorno();
  entorno.bloquearEscritura(true);

  const resultado = entorno.motores.registrarMotor({
    fabricante: "BFT",
    modelo: "Deimos"
  });

  assert.equal(resultado.correcto, false);
  assert.equal(entorno.motores.listarMotores().length, 0);
  assert.equal(
    JSON.parse(entorno.datos.get("electricpro_motores")).length,
    0
  );
});

test("conserva los datos originales si falla la actualización", () => {
  const entorno = crearEntorno();
  const creado = entorno.motores.registrarMotor({
    fabricante: "Nice",
    modelo: "Robus 600"
  });
  const antes = JSON.stringify(
    entorno.motores.consultarMotor(creado.motor.id)
  );

  entorno.bloquearEscritura(true);

  assert.equal(
    entorno.motores.actualizarMotor(creado.motor.id, {
      modelo: "Modelo modificado"
    }),
    false
  );

  assert.equal(
    JSON.stringify(entorno.motores.consultarMotor(creado.motor.id)),
    antes
  );
});

test("no elimina un motor cuando falla el guardado", () => {
  const entorno = crearEntorno();
  const creado = entorno.motores.registrarMotor({
    fabricante: "CAME",
    modelo: "BX"
  });

  entorno.bloquearEscritura(true);

  assert.equal(
    entorno.motores.eliminarMotor(creado.motor.id),
    false
  );
  assert.equal(entorno.motores.listarMotores().length, 1);
  assert.equal(
    entorno.motores.consultarMotor(creado.motor.id).modelo,
    "BX"
  );
});


test("no sobrescribe una biblioteca de motores con JSON dañado", () => {
  const original = "{motores-incompletos";
  const entorno = crearEntorno([], original);

  assert.equal(entorno.motores.listarMotores().length, 0);
  const resultado = entorno.motores.registrarMotor({
    fabricante: "FAAC",
    modelo: "C720"
  });
  assert.equal(resultado.correcto, false);
  assert.equal(entorno.datos.get("electricpro_motores"), original);
});

test("no descarta registros con estructura inválida en la biblioteca de motores", () => {
  const original = JSON.stringify([
    { fabricante: "FAAC", modelo: "C720" },
    null
  ]);
  const entorno = crearEntorno([], original);

  assert.equal(entorno.motores.listarMotores().length, 0);
  assert.equal(entorno.motores.eliminarMotor("no-existe"), false);
  assert.equal(entorno.datos.get("electricpro_motores"), original);
});

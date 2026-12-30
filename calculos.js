
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO DE CALCULOS ELECTRICOS
   VERSION 5.1.0
   ========================================================= */

(function () {

  const VERSION = "5.1.0";

  /* =========================================================
     VALIDACIONES GENERALES
     ========================================================= */

  function esNumeroValido(valor) {
    return typeof valor === "number" &&
      Number.isFinite(valor);
  }

  function validarFactor(valor) {
    return esNumeroValido(valor) &&
      valor > 0 && valor <= 1;
  }

  /* =========================================================
     BIBLIOTECA DE CALCULOS ELECTRICOS
     ========================================================= */

  const CalculosElectricos = {

    version: VERSION,

    /* POTENCIA ACTIVA */

    potenciaMonofasica(V, I, FP = 1) {

      if (
        !esNumeroValido(V) ||
        !esNumeroValido(I) ||
        !validarFactor(FP) ||
        V < 0 || I < 0
      ) return null;

      return V * I * FP;
    },

    potenciaTrifasica(V, I, FP = 1) {

      if (
        !esNumeroValido(V) ||
        !esNumeroValido(I) ||
        !validarFactor(FP) ||
        V < 0 || I < 0
      ) return null;

      return Math.sqrt(3) * V * I * FP;
    },

    /* CORRIENTE */

    corrienteMonofasica(P, V, FP = 1, rendimiento = 1) {

      if (
        !esNumeroValido(P) ||
        !esNumeroValido(V) ||
        P < 0 || V <= 0 ||
        !validarFactor(FP) ||
        !validarFactor(rendimiento)
      ) return null;

      return P / (V * FP * rendimiento);
    },

    corrienteTrifasica(P, V, FP = 1, rendimiento = 1) {

      if (
        !esNumeroValido(P) ||
        !esNumeroValido(V) ||
        P < 0 || V <= 0 ||
        !validarFactor(FP) ||
        !validarFactor(rendimiento)
      ) return null;

      return P / (
        Math.sqrt(3) * V * FP * rendimiento
      );
    },

    /* LEY DE OHM */

    resistencia(V, I) {

      if (
        !esNumeroValido(V) ||
        !esNumeroValido(I) ||
        I === 0
      ) return null;

      return V / I;
    },

    leyDeOhm(V, R) {

      if (
        !esNumeroValido(V) ||
        !esNumeroValido(R) ||
        R === 0
      ) return null;

      return V / R;
    },

    potenciaResistiva(V, R) {

      if (
        !esNumeroValido(V) ||
        !esNumeroValido(R) ||
        R <= 0
      ) return null;

      return (V * V) / R;
    },

    /* CAIDA DE TENSION */

    caidaTensionMonofasica(I, L, R) {

      if (
        !esNumeroValido(I) ||
        !esNumeroValido(L) ||
        !esNumeroValido(R) ||
        I < 0 || L < 0 || R < 0
      ) return null;

      return 2 * L * I * R;
    },

    caidaTensionTrifasica(I, L, R) {

      if (
        !esNumeroValido(I) ||
        !esNumeroValido(L) ||
        !esNumeroValido(R) ||
        I < 0 || L < 0 || R < 0
      ) return null;

      return Math.sqrt(3) * L * I * R;
    },

    porcentajeCaidaTension(caida, tension) {

      if (
        !esNumeroValido(caida) ||
        !esNumeroValido(tension) ||
        tension <= 0
      ) return null;

      return (caida / tension) * 100;
    },

    /* CONVERSIONES */

    convertirWattsAKilowatts(W) {
      return esNumeroValido(W) ? W / 1000 : null;
    },

    convertirKilowattsAWatts(kW) {
      return esNumeroValido(kW) ? kW * 1000 : null;
    },

    convertirAmperesAMiliamperes(A) {
      return esNumeroValido(A) ? A * 1000 : null;
    },

    convertirMiliamperesAAmperes(mA) {
      return esNumeroValido(mA) ? mA / 1000 : null;
    },

    convertirVoltsAKilovolts(V) {
      return esNumeroValido(V) ? V / 1000 : null;
    },

    convertirKilovoltsAVolts(kV) {
      return esNumeroValido(kV) ? kV * 1000 : null;
    },

    /* POTENCIA APARENTE Y REACTIVA */

    potenciaAparente(P, FP) {

      if (
        !esNumeroValido(P) ||
        P < 0 ||
        !validarFactor(FP)
      ) return null;

      return P / FP;
    },

    potenciaReactiva(P, FP) {

      if (
        !esNumeroValido(P) ||
        P < 0 ||
        !validarFactor(FP)
      ) return null;

      return P * Math.tan(Math.acos(FP));
    }

  };

  /* =========================================================
     VALIDACION DE CAMPOS HTML
     ========================================================= */

  function obtenerNumero(id) {

    const campo = document.getElementById(id);

    if (!campo) return null;

    const valorTexto = String(campo.value ?? "").trim();

    if (valorTexto === "") return null;

    const valor = Number(valorTexto);

    return Number.isFinite(valor) ? valor : null;
  }

  /* =========================================================
     MOSTRAR RESULTADOS
     ========================================================= */

  function mostrarResultado(mensaje) {

    const salida = document.getElementById("resultadoCalculo");

    if (!salida) {
      console.warn("No existe el contenedor resultadoCalculo.");
      return;
    }

    salida.textContent = mensaje;
    salida.style.whiteSpace = "pre-line";
  }

  /* =========================================================
     FORMATO NUMERICO CHILENO
     ========================================================= */

  function formatoNumero(numero) {

    return numero.toLocaleString("es-CL", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  /* =========================================================
     CAMBIAR TENSION SEGUN SISTEMA
     ========================================================= */

  function cambiarTension() {

    const sistema = document.getElementById("sistemaCalculo");
    const tension = document.getElementById("tension");

    if (!sistema || !tension) return;

    if (sistema.value === "tri") {
      tension.value = "380";
    } else if (sistema.value === "mono") {
      tension.value = "220";
    }
  }

  /* =========================================================
     CALCULO ELECTRICO PRINCIPAL
     ========================================================= */

  function calcular() {

    const sistema = document.getElementById("sistemaCalculo");

    if (!sistema) {
      mostrarResultado("Error: no se encontró el sistema eléctrico.");
      return null;
    }

    const P = obtenerNumero("potencia");
    const V = obtenerNumero("tension");
    const FP = obtenerNumero("fp");
    const rendimiento = obtenerNumero("rendimiento");

    if (
      P === null ||
      V === null ||
      FP === null ||
      rendimiento === null
    ) {

      mostrarResultado(
        "Error: completa todos los campos con valores numéricos."
      );

      return null;
    }

    if (
      P <= 0 ||
      V <= 0 ||
      !validarFactor(FP) ||
      !validarFactor(rendimiento)
    ) {

      mostrarResultado(
        "Error: revisa los valores ingresados.\n\n" +
        "La potencia y tensión deben ser mayores que cero.\n" +
        "El factor de potencia y rendimiento deben estar entre 0 y 1."
      );

      return null;
    }

    if (
      sistema.value !== "mono" &&
      sistema.value !== "tri"
    ) {

      mostrarResultado(
        "Error: selecciona un sistema monofásico o trifásico."
      );

      return null;
    }

    let corriente;

    if (sistema.value === "tri") {

      corriente = CalculosElectricos.corrienteTrifasica(
        P, V, FP, rendimiento
      );

    } else {

      corriente = CalculosElectricos.corrienteMonofasica(
        P, V, FP, rendimiento
      );

    }

    if (
      corriente === null ||
      !Number.isFinite(corriente)
    ) {

      mostrarResultado(
        "No fue posible realizar el cálculo eléctrico."
      );

      return null;
    }

    /* POTENCIAS */

    const potenciaActiva = P;

    const potenciaAparente = sistema.value === "tri"
      ? Math.sqrt(3) * V * corriente
      : V * corriente;

    const potenciaReactiva = Math.sqrt(
      Math.max(
        0,
        potenciaAparente ** 2 - potenciaActiva ** 2
      )
    );

    /* RESULTADO */

    const resultado = [
      "CAMILO ELECTRICPRO RIC",
      "RESULTADO DEL CALCULO ELECTRICO",
      "================================",
      "",
      "Sistema: " +
        (sistema.value === "tri"
          ? "Trifásico"
          : "Monofásico"),

      "Potencia ingresada: " + formatoNumero(P) + " W",
      "Tensión: " + formatoNumero(V) + " V",
      "Factor de potencia: " + formatoNumero(FP),
      "Rendimiento: " + formatoNumero(rendimiento),
      "",
      "RESULTADOS",
      "--------------------------------",
      "Corriente calculada: " +
        formatoNumero(corriente) + " A",

      "Potencia activa: " +
        formatoNumero(potenciaActiva) + " W",

      "Potencia aparente: " +
        formatoNumero(potenciaAparente) + " VA",

      "Potencia reactiva estimada: " +
        formatoNumero(potenciaReactiva) + " var",

      "",
      "NOTA TECNICA",
      "--------------------------------",
      "Cálculo preliminar. Verificar las condiciones reales",
      "de funcionamiento, conductores, protecciones,",
      "caída de tensión, cortocircuito y normativa RIC vigente."
    ].join("\n");

    mostrarResultado(resultado);

    const datosResultado = {
      sistema: sistema.value,
      potencia: P,
      tension: V,
      factorPotencia: FP,
      rendimiento,
      corriente,
      potenciaActiva,
      potenciaAparente,
      potenciaReactiva,
      fecha: new Date().toISOString()
    };

    console.info(
      "Camilo ElectricPro RIC - Cálculo realizado:",
      datosResultado
    );

    return datosResultado;
  }

  /* =========================================================
     FUNCIONES GLOBALES PARA INDEX.HTML
     ========================================================= */

  window.CalculosElectricos = CalculosElectricos;

  window.calcular = calcular;

  window.cambiarTension = cambiarTension;

  /* =========================================================
     INICIALIZACION SEGURA
     ========================================================= */

  function iniciarCalculos() {

    const sistema = document.getElementById("sistemaCalculo");

    if (
      sistema &&
      !sistema.dataset.electricproCalculosListener
    ) {

      sistema.dataset.electricproCalculosListener = "true";

      sistema.addEventListener(
        "change",
        cambiarTension
      );
    }
  }

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      iniciarCalculos,
      { once: true }
    );

  } else {

    iniciarCalculos();
  }

})();

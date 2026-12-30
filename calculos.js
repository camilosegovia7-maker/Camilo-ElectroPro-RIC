
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO DE CALCULOS ELECTRICOS
   VERSION 5.0.0
   ========================================================= */

(function () {

  const VERSION = "5.0.0";

  const CalculosElectricos = {

    version: VERSION,

    /* POTENCIA */

    potenciaMonofasica(V, I, FP = 1) {
      return V * I * FP;
    },

    potenciaTrifasica(V, I, FP = 1) {
      return Math.sqrt(3) * V * I * FP;
    },

    /* CORRIENTE */

    corrienteMonofasica(P, V, FP = 1, rendimiento = 1) {
      if (P < 0 || V <= 0 || FP <= 0 ||
          FP > 1 || rendimiento <= 0 || rendimiento > 1) {
        return null;
      }

      return P / (V * FP * rendimiento);
    },

    corrienteTrifasica(P, V, FP = 1, rendimiento = 1) {
      if (P < 0 || V <= 0 || FP <= 0 ||
          FP > 1 || rendimiento <= 0 || rendimiento > 1) {
        return null;
      }

      return P / (
        Math.sqrt(3) * V * FP * rendimiento
      );
    },

    /* LEY DE OHM */

    resistencia(V, I) {
      if (I === 0) return null;
      return V / I;
    },

    leyDeOhm(V, R) {
      if (R === 0) return null;
      return V / R;
    },

    potenciaResistiva(V, R) {
      if (R <= 0) return null;
      return (V * V) / R;
    },

    /* CAIDA DE TENSION */

    caidaTensionMonofasica(I, L, R) {
      if (I < 0 || L < 0 || R < 0) return null;
      return 2 * L * I * R;
    },

    caidaTensionTrifasica(I, L, R) {
      if (I < 0 || L < 0 || R < 0) return null;
      return Math.sqrt(3) * L * I * R;
    },

    porcentajeCaidaTension(caida, tension) {
      if (tension <= 0) return null;
      return (caida / tension) * 100;
    },

    /* CONVERSIONES */

    convertirWattsAKilowatts(W) {
      return W / 1000;
    },

    convertirKilowattsAWatts(kW) {
      return kW * 1000;
    },

    convertirAmperesAMiliamperes(A) {
      return A * 1000;
    },

    convertirMiliamperesAAmperes(mA) {
      return mA / 1000;
    },

    convertirVoltsAKilovolts(V) {
      return V / 1000;
    },

    convertirKilovoltsAVolts(kV) {
      return kV * 1000;
    }

  };

  /* =========================================================
     VALIDACION DE DATOS
     ========================================================= */

  function obtenerNumero(id) {
    const elemento = document.getElementById(id);

    if (!elemento) return null;

    const valor = Number(elemento.value);

    return Number.isFinite(valor) ? valor : null;
  }

  function mostrarResultado(mensaje) {
    const salida = document.getElementById("resultadoCalculo");

    if (salida) {
      salida.textContent = mensaje;
    }
  }

  /* =========================================================
     CAMBIAR TENSION SEGUN SISTEMA
     ========================================================= */

  function cambiarTension() {
    const sistema = document.getElementById("sistemaCalculo");
    const tension = document.getElementById("tension");

    if (!sistema || !tension) return;

    tension.value = sistema.value === "tri" ? 380 : 220;
  }

  /* =========================================================
     CALCULO PRINCIPAL
     ========================================================= */

  function calcular() {

    const sistema = document.getElementById("sistemaCalculo");

    if (!sistema) return;

    const P = obtenerNumero("potencia");
    const V = obtenerNumero("tension");
    const FP = obtenerNumero("fp");
    const rendimiento = obtenerNumero("rendimiento");

    if (
      P === null || V === null ||
      FP === null || rendimiento === null
    ) {
      mostrarResultado("Error: completa todos los campos.");
      return;
    }

    if (
      P <= 0 || V <= 0 ||
      FP <= 0 || FP > 1 ||
      rendimiento <= 0 || rendimiento > 1
    ) {
      mostrarResultado(
        "Error: revisa los valores ingresados. " +
        "La potencia y tensión deben ser positivas. " +
        "El factor de potencia y rendimiento deben estar entre 0 y 1."
      );
      return;
    }

    let corriente;
    let potenciaAparente;

    if (sistema.value === "tri") {

      corriente = CalculosElectricos.corrienteTrifasica(
        P, V, FP, rendimiento
      );

      potenciaAparente = (
        Math.sqrt(3) * V * corriente
      );

    } else {

      corriente = CalculosElectricos.corrienteMonofasica(
        P, V, FP, rendimiento
      );

      potenciaAparente = V * corriente;
    }

    if (corriente === null || !Number.isFinite(corriente)) {
      mostrarResultado("No fue posible realizar el cálculo.");
      return;
    }

    const potenciaActiva = P;
    const potenciaReactiva = Math.sqrt(
      Math.max(0, potenciaAparente ** 2 - potenciaActiva ** 2)
    );

    const formato = numero =>
      numero.toLocaleString("es-CL", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

    const resultado = [
      "RESULTADO DEL CALCULO ELECTRICO",
      "",
      "Sistema: " +
        (sistema.value === "tri" ? "Trifásico" : "Monofásico"),
      "Potencia ingresada: " + formato(P) + " W",
      "Tensión: " + formato(V) + " V",
      "Factor de potencia: " + formato(FP),
      "Rendimiento: " + formato(rendimiento),
      "",
      "CORRIENTE CALCULADA: " + formato(corriente) + " A",
      "Potencia aparente: " + formato(potenciaAparente) + " VA",
      "Potencia reactiva estimada: " + formato(potenciaReactiva) + " var",
      "",
      "Cálculo preliminar. Verificar condiciones reales, " +
      "conductores, protecciones y normativa RIC vigente."
    ].join("\n");

    const salida = document.getElementById("resultadoCalculo");

    if (salida) {
      salida.textContent = resultado;
      salida.style.whiteSpace = "pre-line";
    }

    console.info("Cálculo eléctrico realizado:", {
      sistema: sistema.value,
      potencia: P,
      tension: V,
      factorPotencia: FP,
      rendimiento,
      corriente
    });
  }

  /* =========================================================
     FUNCIONES GLOBALES PARA INDEX.HTML
     ========================================================= */

  window.CalculosElectricos = CalculosElectricos;
  window.calcular = calcular;
  window.cambiarTension = cambiarTension;

})();


"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO DE DISEÑO DE CIRCUITOS ELECTRICOS
   VERSION 5.0.0
   ========================================================= */

(function () {

  const VERSION = "5.0.0";
  const STORAGE_KEY = "electricpro_circuitos";

  function generarId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }

    return "circuito_" + Date.now() + "_" +
      Math.random().toString(36).slice(2, 10);
  }

  function numeroValido(valor, defecto = 0) {
    const n = Number(valor);
    return Number.isFinite(n) ? n : defecto;
  }

  function cargarDatos() {
    try {
      const datos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(datos) ? datos : [];
    } catch (error) {
      console.error("Error al cargar circuitos:", error);
      return [];
    }
  }

  const CircuitosElectricPro = {

    version: VERSION,
    proyectos: cargarDatos(),

    guardar() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(this.proyectos)
        );
        return true;
      } catch (error) {
        console.error("Error al guardar circuitos:", error);
        return false;
      }
    },

    crear(datos = {}) {
      const circuito = {
        id: generarId(),
        nombre: datos.nombre || "Nuevo circuito",
        tipo: datos.tipo || "Iluminación",
        sistema: datos.sistema || "Monofásico",
        tension: numeroValido(datos.tension, 220),
        factorPotencia: numeroValido(datos.factorPotencia, 1),
        potencia: numeroValido(datos.potencia, 0),
        corriente: 0,
        conductores: datos.conductores || "Pendiente de cálculo y verificación",
        proteccion: datos.proteccion || "Pendiente de dimensionamiento",
        puntos: [],
        observaciones: datos.observaciones || "",
        fechaCreacion: new Date().toISOString(),
        fechaActualizacion: new Date().toISOString()
      };

      this.actualizarPotencia(circuito);
      this.proyectos.push(circuito);
      this.guardar();

      return circuito;
    },

    agregarPunto(id, punto = {}) {
      const circuito = this.buscar(id);
      if (!circuito) return false;

      const potencia = numeroValido(punto.potencia, 0);

      if (potencia < 0) {
        throw new Error("La potencia no puede ser negativa.");
      }

      circuito.puntos.push({
        id: generarId(),
        tipo: punto.tipo || "Punto eléctrico",
        ubicacion: punto.ubicacion || "",
        potencia,
        cantidad: Math.max(1, numeroValido(punto.cantidad, 1))
      });

      this.actualizarPotencia(circuito);
      circuito.fechaActualizacion = new Date().toISOString();
      this.guardar();

      return true;
    },

    eliminarPunto(idCircuito, idPunto) {
      const circuito = this.buscar(idCircuito);
      if (!circuito) return false;

      const cantidadAnterior = circuito.puntos.length;

      circuito.puntos = circuito.puntos.filter(
        punto => punto.id !== idPunto
      );

      if (cantidadAnterior === circuito.puntos.length) return false;

      this.actualizarPotencia(circuito);
      circuito.fechaActualizacion = new Date().toISOString();
      this.guardar();

      return true;
    },

    actualizarPotencia(circuito) {
      circuito.potencia = circuito.puntos.reduce(
        (total, punto) =>
          total + numeroValido(punto.potencia) *
            Math.max(1, numeroValido(punto.cantidad, 1)),
        0
      );

      const tension = numeroValido(circuito.tension);
      const fp = numeroValido(circuito.factorPotencia, 1);

      if (tension <= 0 || fp <= 0 || fp > 1) {
        circuito.corriente = null;
        return circuito;
      }

      if (circuito.sistema === "Trifásico") {
        circuito.corriente =
          circuito.potencia / (Math.sqrt(3) * tension * fp);
      } else {
        circuito.corriente =
          circuito.potencia / (tension * fp);
      }

      return circuito;
    },

    actualizar(id, cambios = {}) {
      const circuito = this.buscar(id);
      if (!circuito) return false;

      const camposPermitidos = [
        "nombre",
        "tipo",
        "sistema",
        "tension",
        "factorPotencia",
        "conductores",
        "proteccion",
        "observaciones"
      ];

      camposPermitidos.forEach(campo => {
        if (Object.prototype.hasOwnProperty.call(cambios, campo)) {
          circuito[campo] = cambios[campo];
        }
      });

      circuito.tension = numeroValido(circuito.tension, 220);
      circuito.factorPotencia =
        numeroValido(circuito.factorPotencia, 1);

      this.actualizarPotencia(circuito);
      circuito.fechaActualizacion = new Date().toISOString();

      this.guardar();
      return circuito;
    },

    buscar(id) {
      return this.proyectos.find(circuito => circuito.id === id) || null;
    },

    listar() {
      return this.proyectos;
    },

    eliminar(id) {
      const anterior = this.proyectos.length;

      this.proyectos = this.proyectos.filter(
        circuito => circuito.id !== id
      );

      if (anterior === this.proyectos.length) return false;

      this.guardar();
      return true;
    },

    exportar() {
      return JSON.stringify(this.proyectos, null, 2);
    },

    importar(datos) {
      if (!Array.isArray(datos)) {
        throw new Error("El archivo debe contener una lista de circuitos.");
      }

      const validos = datos.filter(circuito =>
        circuito &&
        typeof circuito === "object" &&
        typeof circuito.nombre === "string" &&
        Array.isArray(circuito.puntos)
      );

      if (validos.length !== datos.length) {
        throw new Error("Hay registros de circuitos con formato inválido.");
      }

      this.proyectos = validos.map(circuito => ({
        ...circuito,
        id: circuito.id || generarId(),
        puntos: circuito.puntos.map(punto => ({
          ...punto,
          id: punto.id || generarId()
        }))
      }));

      this.guardar();
      return this.proyectos;
    },

    resumen(id) {
      const circuito = this.buscar(id);
      if (!circuito) return null;

      return {
        nombre: circuito.nombre,
        sistema: circuito.sistema,
        tension: circuito.tension,
        potencia: circuito.potencia,
        corriente: circuito.corriente,
        cantidadPuntos: circuito.puntos.length
      };
    }

  };

  window.CircuitosElectricPro = CircuitosElectricPro;

})();

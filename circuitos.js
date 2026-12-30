
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO DE DISEÑO DE CIRCUITOS ELECTRICOS
   VERSION 5.1.0
   ========================================================= */

(function () {

  const VERSION = "5.1.0";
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

  function textoValido(valor, defecto = "") {
    return typeof valor === "string" && valor.trim()
      ? valor.trim()
      : defecto;
  }

  let almacenamientoListo = false;

  function cargarDatos() {
    let valor;

    try {
      valor = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      console.error("Error leyendo circuitos:", error);
      alert(
        "No se pudieron leer los circuitos guardados. " +
        "Por seguridad, los guardados quedarán bloqueados para " +
        "evitar sobrescribir información existente."
      );
      return [];
    }

    if (valor === null) {
      almacenamientoListo = true;
      return [];
    }

    let datos;

    try {
      datos = JSON.parse(valor);
    } catch (error) {
      console.error("Datos de circuitos dañados:", error);
      alert(
        "Los datos guardados de circuitos están dañados o no se " +
        "pueden interpretar. No se modificaron y los guardados " +
        "quedarán bloqueados para proteger la información."
      );
      return [];
    }

    if (!Array.isArray(datos)) {
      console.error("El almacenamiento de circuitos no contiene una lista.");
      alert(
        "El formato de los circuitos guardados no es válido. " +
        "No se modificaron los datos y se bloquearon los guardados."
      );
      return [];
    }

    const registrosValidos = datos.every(circuito =>
      circuito &&
      typeof circuito === "object" &&
      !Array.isArray(circuito) &&
      (circuito.puntos === undefined || Array.isArray(circuito.puntos)) &&
      (!Array.isArray(circuito.puntos) || circuito.puntos.every(punto =>
        punto && typeof punto === "object" && !Array.isArray(punto)
      ))
    );

    if (!registrosValidos) {
      console.error("Hay circuitos o puntos con formato no válido.");
      alert(
        "Uno o más circuitos guardados tienen un formato no válido. " +
        "No se modificaron los datos y se bloquearon los guardados."
      );
      return [];
    }

    almacenamientoListo = true;

    return datos.map(circuito => ({
      ...circuito,
      id: circuito.id || generarId(),
      proyectoId: circuito.proyectoId || null,
      tableroId: circuito.tableroId || null,
      puntos: Array.isArray(circuito.puntos)
        ? circuito.puntos.map(punto => ({
            ...punto,
            id: punto.id || generarId()
          }))
        : []
    }));
  }

  function copiarProfundo(datos) {
    return JSON.parse(JSON.stringify(datos));
  }

  const CircuitosElectricPro = {

    version: VERSION,
    proyectos: cargarDatos(),

    guardar() {
      if (!almacenamientoListo) {
        console.error(
          "Guardado bloqueado: el almacenamiento de circuitos " +
          "no se pudo validar al iniciar."
        );
        return false;
      }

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

      const ahora = new Date().toISOString();

      const circuito = {
        id: generarId(),

        nombre: textoValido(datos.nombre, "Nuevo circuito"),
        tipo: textoValido(datos.tipo, "Iluminación"),
        sistema: datos.sistema || "Monofásico",

        tension: numeroValido(datos.tension, 220),
        factorPotencia: numeroValido(datos.factorPotencia, 1),

        potencia: 0,
        corriente: 0,

        conductores: textoValido(
          datos.conductores,
          "Pendiente de cálculo y verificación"
        ),

        proteccion: textoValido(
          datos.proteccion,
          "Pendiente de dimensionamiento"
        ),

        proyectoId: datos.proyectoId || null,
        tableroId: datos.tableroId || null,

        puntos: [],

        observaciones: textoValido(datos.observaciones, ""),

        fechaCreacion: ahora,
        fechaActualizacion: ahora
      };

      if (datos.puntos !== undefined) {
        if (!Array.isArray(datos.puntos)) {
          throw new Error("Los puntos deben ser una lista.");
        }

        circuito.puntos = datos.puntos.map(punto => ({
          id: generarId(),
          tipo: textoValido(punto.tipo, "Punto eléctrico"),
          ubicacion: textoValido(punto.ubicacion, ""),
          potencia: Math.max(0, numeroValido(punto.potencia, 0)),
          cantidad: Math.max(
            1,
            Math.floor(numeroValido(punto.cantidad, 1))
          )
        }));
      }

      this.actualizarPotencia(circuito);

      this.proyectos.push(circuito);

      if (!this.guardar()) {
        this.proyectos.pop();
        throw new Error("No se pudo guardar el circuito.");
      }

      return circuito;
    },

    agregarPunto(id, punto = {}) {

      const circuito = this.buscar(id);
      if (!circuito) return false;

      const anterior = copiarProfundo(circuito);
      const potencia = numeroValido(punto.potencia, 0);

      if (potencia < 0) {
        throw new Error("La potencia no puede ser negativa.");
      }

      circuito.puntos.push({
        id: generarId(),
        tipo: textoValido(punto.tipo, "Punto eléctrico"),
        ubicacion: textoValido(punto.ubicacion, ""),
        potencia,
        cantidad: Math.max(
          1,
          Math.floor(numeroValido(punto.cantidad, 1))
        )
      });

      this.actualizarPotencia(circuito);

      circuito.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        Object.assign(circuito, anterior);
        return false;
      }

      return true;
    },

    eliminarPunto(idCircuito, idPunto) {

      const circuito = this.buscar(idCircuito);
      if (!circuito) return false;

      const anterior = copiarProfundo(circuito);
      const cantidadAnterior = circuito.puntos.length;

      circuito.puntos = circuito.puntos.filter(
        punto => punto.id !== idPunto
      );

      if (cantidadAnterior === circuito.puntos.length) {
        return false;
      }

      this.actualizarPotencia(circuito);

      circuito.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        Object.assign(circuito, anterior);
        return false;
      }

      return true;
    },

    actualizarPotencia(circuito) {

      if (!Array.isArray(circuito.puntos)) {
        circuito.puntos = [];
      }

      circuito.potencia = circuito.puntos.reduce(
        (total, punto) => {
          const potencia = Math.max(
            0,
            numeroValido(punto.potencia, 0)
          );

          const cantidad = Math.max(
            1,
            Math.floor(numeroValido(punto.cantidad, 1))
          );

          return total + potencia * cantidad;
        },
        0
      );

      const tension = numeroValido(circuito.tension, 0);
      const fp = numeroValido(circuito.factorPotencia, 1);

      if (
        tension <= 0 ||
        fp <= 0 ||
        fp > 1 ||
        !Number.isFinite(circuito.potencia)
      ) {
        circuito.corriente = null;
        return circuito;
      }

      if (circuito.sistema === "Trifásico") {

        circuito.corriente =
          circuito.potencia /
          (Math.sqrt(3) * tension * fp);

      } else {

        circuito.corriente =
          circuito.potencia / (tension * fp);

      }

      return circuito;
    },

    actualizar(id, cambios = {}) {

      const circuito = this.buscar(id);
      if (!circuito) return false;

      const anterior = copiarProfundo(circuito);
      const camposPermitidos = [
        "nombre",
        "tipo",
        "sistema",
        "tension",
        "factorPotencia",
        "conductores",
        "proteccion",
        "observaciones",
        "proyectoId",
        "tableroId"
      ];

      camposPermitidos.forEach(campo => {

        if (
          Object.prototype.hasOwnProperty.call(cambios, campo)
        ) {
          circuito[campo] = cambios[campo];
        }

      });

      circuito.nombre = textoValido(
        circuito.nombre,
        "Nuevo circuito"
      );

      circuito.tension = numeroValido(
        circuito.tension,
        220
      );

      circuito.factorPotencia = numeroValido(
        circuito.factorPotencia,
        1
      );

      if (
        circuito.sistema !== "Monofásico" &&
        circuito.sistema !== "Trifásico"
      ) {
        circuito.sistema = "Monofásico";
      }

      this.actualizarPotencia(circuito);

      circuito.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        Object.assign(circuito, anterior);
        return false;
      }

      return circuito;
    },

    buscar(id) {
      return this.proyectos.find(
        circuito => circuito.id === id
      ) || null;
    },

    listar() {
      return this.proyectos;
    },

    obtenerPorProyecto(proyectoId) {

      if (!proyectoId) return [];

      return this.proyectos.filter(
        circuito => circuito.proyectoId === proyectoId
      );
    },

    obtenerPorTablero(tableroId) {

      if (!tableroId) return [];

      return this.proyectos.filter(
        circuito => circuito.tableroId === tableroId
      );
    },

    asociarProyecto(id, proyectoId) {

      const circuito = this.buscar(id);
      if (!circuito || !proyectoId) return false;

      const anterior = circuito.proyectoId;
      circuito.proyectoId = proyectoId;

      circuito.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        circuito.proyectoId = anterior;
        return false;
      }
      return true;
    },

    asociarTablero(id, tableroId) {

      const circuito = this.buscar(id);
      if (!circuito || !tableroId) return false;

      const anterior = circuito.tableroId;
      circuito.tableroId = tableroId;

      circuito.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        circuito.tableroId = anterior;
        return false;
      }
      return true;
    },

    desvincularTablero(id) {

      const circuito = this.buscar(id);
      if (!circuito) return false;

      const anterior = circuito.tableroId;
      circuito.tableroId = null;

      circuito.fechaActualizacion = new Date().toISOString();

      if (!this.guardar()) {
        circuito.tableroId = anterior;
        return false;
      }
      return true;
    },

    duplicar(id, opciones = {}) {

      const original = this.buscar(id);
      if (!original) return null;

      const copia = copiarProfundo(original);

      const ahora = new Date().toISOString();

      copia.id = generarId();

      copia.nombre = textoValido(
        opciones.nombre,
        original.nombre + " - Copia"
      );

      copia.proyectoId =
        opciones.proyectoId !== undefined
          ? opciones.proyectoId
          : original.proyectoId;

      copia.tableroId =
        opciones.tableroId !== undefined
          ? opciones.tableroId
          : null;

      copia.puntos = copia.puntos.map(punto => ({
        ...punto,
        id: generarId()
      }));

      copia.fechaCreacion = ahora;
      copia.fechaActualizacion = ahora;

      this.proyectos.push(copia);

      if (!this.guardar()) {
        this.proyectos.pop();
        throw new Error("No se pudo guardar la copia.");
      }

      return copia;
    },

    eliminar(id) {

      const indice = this.proyectos.findIndex(
        circuito => circuito.id === id
      );

      if (indice === -1) return false;

      const eliminado = this.proyectos.splice(indice, 1)[0];

      if (!this.guardar()) {
        this.proyectos.splice(indice, 0, eliminado);
        return false;
      }

      return true;
    },

    exportar() {
      return JSON.stringify(this.proyectos, null, 2);
    },

    importar(datos) {

      if (!Array.isArray(datos)) {
        throw new Error(
          "El archivo debe contener una lista de circuitos."
        );
      }

      const validos = datos.filter(circuito =>
        circuito &&
        typeof circuito === "object" &&
        typeof circuito.nombre === "string" &&
        Array.isArray(circuito.puntos)
      );

      if (validos.length !== datos.length) {
        throw new Error(
          "Hay registros de circuitos con formato inválido."
        );
      }

      const ids = new Set();

      const importados = validos.map(circuito => {

        let id = circuito.id || generarId();

        if (ids.has(id)) {
          id = generarId();
        }

        ids.add(id);

        const puntosIds = new Set();

        const puntos = circuito.puntos.map(punto => {

          let idPunto = punto.id || generarId();

          if (puntosIds.has(idPunto)) {
            idPunto = generarId();
          }

          puntosIds.add(idPunto);

          return {
            ...punto,
            id: idPunto,
            potencia: Math.max(
              0,
              numeroValido(punto.potencia, 0)
            ),
            cantidad: Math.max(
              1,
              Math.floor(numeroValido(punto.cantidad, 1))
            )
          };

        });

        const nuevo = {
          ...circuito,
          id,
          proyectoId: circuito.proyectoId || null,
          tableroId: circuito.tableroId || null,
          puntos
        };

        this.actualizarPotencia(nuevo);

        return nuevo;
      });

      const anteriores = this.proyectos;

      this.proyectos = importados;

      if (!this.guardar()) {
        this.proyectos = anteriores;
        throw new Error("No se pudieron guardar los circuitos importados.");
      }

      return this.proyectos;
    },

    resumen(id) {

      const circuito = this.buscar(id);
      if (!circuito) return null;

      return {
        id: circuito.id,
        nombre: circuito.nombre,
        tipo: circuito.tipo,
        sistema: circuito.sistema,
        tension: circuito.tension,
        potencia: circuito.potencia,
        corriente: circuito.corriente,
        cantidadPuntos: circuito.puntos.length,
        proyectoId: circuito.proyectoId,
        tableroId: circuito.tableroId
      };
    }

  };

  window.CircuitosElectricPro = CircuitosElectricPro;

})();

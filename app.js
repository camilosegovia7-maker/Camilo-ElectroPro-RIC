
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   APLICACION PRINCIPAL E INTEGRACION
   VERSION 5.2.0
   ========================================================= */

(function () {

  const VERSION = "5.2.0";
  const NOMBRE = "Camilo ElectricPro RIC";
  const STORAGE_KEY = "electricpro_seccion_activa";

  let inicializada = false;
  let navegacionInstalada = false;

  const SECCIONES = [
    "inicio",
    "proyectos",
    "instalaciones",
    "tableros",
    "calculos",
    "planos",
    "foto",
    "materiales",
    "ric",
    "motores"
  ];

  function obtenerElemento(id) {
    return document.getElementById(id);
  }

  /* =========================================
     NAVEGACION
  ========================================= */

  function mostrarSeccion(id) {

    id = String(id || "").trim();

    if (!SECCIONES.includes(id)) {
      console.warn("Sección no reconocida:", id);
      return false;
    }

    const destino = obtenerElemento(id);

    if (!destino) {
      console.error("No existe la sección:", id);
      return false;
    }

    SECCIONES.forEach(seccion => {

      const elemento = obtenerElemento(seccion);
      if (!elemento) return;

      const activa = seccion === id;

      elemento.hidden = !activa;
      elemento.classList.toggle("active", activa);
      elemento.style.display = activa ? "block" : "none";

      elemento.setAttribute(
        "aria-hidden",
        activa ? "false" : "true"
      );

    });

    document.querySelectorAll("[data-seccion]").forEach(boton => {

      const activo = boton.dataset.seccion === id;

      boton.classList.toggle("activo", activo);
      boton.classList.toggle("active", activo);

      boton.setAttribute(
        "aria-current",
        activo ? "page" : "false"
      );

    });

    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch (error) {
      console.warn("No se pudo guardar la sección activa:", error);
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    return true;
  }

  function instalarNavegacion() {

    if (navegacionInstalada) return;

    navegacionInstalada = true;

    document.addEventListener("click", function (evento) {

      const objetivo = evento.target;

      if (!objetivo || typeof objetivo.closest !== "function") {
        return;
      }

      const boton = objetivo.closest("[data-seccion]");

      if (!boton) return;

      const seccion = boton.dataset.seccion;

      if (mostrarSeccion(seccion)) {
        evento.preventDefault();
      }

    });

  }

  function restaurarSeccion() {

    let seccion = "inicio";

    try {
      seccion = localStorage.getItem(STORAGE_KEY) || "inicio";
    } catch (_) {}

    if (!mostrarSeccion(seccion)) {
      mostrarSeccion("inicio");
    }
  }

  /* =========================================
     INICIO DE MODULOS
  ========================================= */

  function iniciarModulo(nombre) {

    const modulo = window[nombre];

    if (!modulo) {
      console.warn("Módulo no disponible:", nombre);
      return false;
    }

    try {

      // Las versiones actuales utilizan iniciar().
      if (typeof modulo.iniciar === "function") {

        modulo.iniciar();

        console.info("Módulo iniciado:", nombre);
        return true;
      }

      // Compatibilidad con versiones que utilizan renderizar().
      if (typeof modulo.renderizar === "function") {

        modulo.renderizar();

        console.info("Módulo iniciado mediante renderizar:", nombre);
        return true;
      }

      console.info(
        "Módulo disponible sin inicializador visual:",
        nombre
      );

      return true;

    } catch (error) {

      console.error(
        "Error iniciando módulo " + nombre + ":",
        error
      );

      return false;
    }
  }

  function iniciarModulos() {

    iniciarModulo("ProyectosElectricPro");

    iniciarModulo("TablerosElectricPro");

    iniciarModulo("MaterialesElectricPro");

    iniciarModulo("AutomatismosElectricPro");

    iniciarModulo("ModulosElectricPro");

    iniciarModulo("MotoresPortones");

    // CircuitosElectricPro administra datos y almacenamiento.
    // No requiere inicializador visual en su versión actual.

  }

  /* =========================================
     INFORMACION DE APLICACION
  ========================================= */

  function mostrarEstadoAplicacion() {

    const version = obtenerElemento("versionAplicacion");

    if (version) {
      version.textContent = VERSION;
    }

    const nombre = obtenerElemento("nombreAplicacion");

    if (nombre) {
      nombre.textContent = NOMBRE;
    }

  }

  /* =========================================
     CONTROL DE ERRORES
  ========================================= */

  function controlarErrores() {

    window.addEventListener("error", function (evento) {

      console.error(
        "Error en Camilo ElectricPro RIC:",
        evento.message,
        evento.filename,
        evento.lineno
      );

    });

    window.addEventListener(
      "unhandledrejection",
      function (evento) {

        console.error(
          "Error de operación:",
          evento.reason
        );

      }
    );

  }

  /* =========================================
     ALMACENAMIENTO
  ========================================= */

  function comprobarAlmacenamiento() {

    try {

      const prueba = "__electricpro_test__";

      localStorage.setItem(prueba, "ok");
      localStorage.removeItem(prueba);

      return true;

    } catch (error) {

      console.error(
        "Almacenamiento no disponible:",
        error
      );

      return false;
    }
  }

  /* =========================================
     ESTADO DE MODULOS
  ========================================= */

  function obtenerEstado() {

    return {

      nombre: NOMBRE,
      version: VERSION,
      inicializada,

      almacenamientoDisponible:
        comprobarAlmacenamiento(),

      navegacionInstalada,

      modulos: {

        calculos: !!window.CalculosElectricos,

        modulos: !!window.ModulosElectricPro,

        circuitos: !!window.CircuitosElectricPro,

        tableros: !!window.TablerosElectricPro,

        materiales: !!window.MaterialesElectricPro,

        proyectos: !!window.ProyectosElectricPro,

        automatismos: !!window.AutomatismosElectricPro,

        motores: !!window.MotoresPortones,

        exportacion: !!window.ExportarElectricPro

      }

    };
  }

  /* =========================================
     INICIALIZACION PRINCIPAL
  ========================================= */

  function inicializar() {

    if (inicializada) return;

    controlarErrores();

    instalarNavegacion();

    mostrarEstadoAplicacion();

    iniciarModulos();

    restaurarSeccion();

    const almacenamiento = comprobarAlmacenamiento();

    if (!almacenamiento) {
      console.warn(
        "El almacenamiento local no está disponible."
      );
    }

    inicializada = true;

    console.info(
      NOMBRE + " versión " + VERSION +
      " inicializada correctamente."
    );

    console.info(
      "Estado de módulos:",
      obtenerEstado().modulos
    );

  }

  /* =========================================
     API PUBLICA
  ========================================= */

  window.show = mostrarSeccion;

  window.CamiloElectricProRIC = {

    nombre: NOMBRE,

    version: VERSION,

    inicializar,

    mostrarSeccion,

    obtenerEstado

  };

  /* =========================================
     ARRANQUE
  ========================================= */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      inicializar,
      { once: true }
    );

  } else {

    inicializar();

  }

})();

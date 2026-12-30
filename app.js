
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   APLICACION PRINCIPAL E INTEGRACION
   VERSION 5.0.0
   ========================================================= */

(function () {

  const VERSION = "5.0.0";
  const NOMBRE = "Camilo ElectricPro RIC";

  let inicializada = false;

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

  function mostrarSeccion(id) {
    if (!SECCIONES.includes(id)) return false;

    const destino = obtenerElemento(id);
    if (!destino) return false;

    SECCIONES.forEach(seccion => {
      const elemento = obtenerElemento(seccion);

      if (elemento) {
        elemento.hidden = seccion !== id;
        elemento.style.display = seccion === id ? "" : "none";
      }
    });

    document.querySelectorAll("[data-seccion]").forEach(boton => {
      const activo = boton.dataset.seccion === id;
      boton.classList.toggle("activo", activo);
      boton.setAttribute("aria-current", activo ? "page" : "false");
    });

    try {
      localStorage.setItem("electricpro_seccion_activa", id);
    } catch (_) {}

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    return true;
  }

  function instalarNavegacion() {
    document.addEventListener("click", function (evento) {
      const boton = evento.target.closest("[data-seccion]");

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
      seccion = localStorage.getItem(
        "electricpro_seccion_activa"
      ) || "inicio";
    } catch (_) {}

    if (!mostrarSeccion(seccion)) {
      mostrarSeccion("inicio");
    }
  }

  function iniciarModulo(nombre, metodo) {
    try {
      const modulo = window[nombre];

      if (modulo && typeof modulo[metodo] === "function") {
        modulo[metodo]();
        return true;
      }
    } catch (error) {
      console.error(
        "Error iniciando módulo " + nombre + ":",
        error
      );
    }

    return false;
  }

  function iniciarModulos() {
    iniciarModulo("ProyectosElectricPro", "renderizar");
    iniciarModulo("TablerosElectricPro", "renderizar");
    iniciarModulo("MaterialesElectricPro", "renderizar");
    iniciarModulo("AutomatismosElectricPro", "renderizar");

    iniciarModulo("ModulosElectricPro", "renderizar");
    iniciarModulo("MotoresPortones", "renderizar");
  }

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

  function comprobarAlmacenamiento() {
    try {
      const prueba = "__electricpro_test__";

      localStorage.setItem(prueba, "ok");
      localStorage.removeItem(prueba);

      return true;
    } catch (error) {
      console.error("Almacenamiento no disponible:", error);
      return false;
    }
  }

  function obtenerEstado() {
    return {
      nombre: NOMBRE,
      version: VERSION,
      inicializada,
      almacenamientoDisponible: comprobarAlmacenamiento(),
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

  function inicializar() {
    if (inicializada) return;

    inicializada = true;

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

    console.info(
      NOMBRE + " versión " + VERSION +
      " inicializada."
    );

    console.info(
      "Estado de módulos:",
      obtenerEstado().modulos
    );
  }

  // Navegación compatible con los botones existentes.
  window.show = mostrarSeccion;

  // API principal de la aplicación.
  window.CamiloElectricProRIC = {
    nombre: NOMBRE,
    version: VERSION,
    inicializar,
    mostrarSeccion,
    obtenerEstado
  };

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

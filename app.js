
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   APLICACION PRINCIPAL E INTEGRACION
   VERSION 5.2.3
   ========================================================= */

(function () {

  const VERSION = "5.2.3";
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
     TRANSICIONES DEL GUARDIAN AMARU
     Criatura original inspirada en la tradicion andina.
     La animacion acompana cada cambio de seccion y el regreso.
  ========================================= */

  let temporizadorAmaru = null;

  function prepararAmaru() {

    if (obtenerElemento("amaruTransition")) return;

    const estilos = document.createElement("style");
    estilos.id = "amaruTransitionStyles";
    estilos.textContent = `
      .amaru-transition {
        --amaru-duration: 820ms;
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: grid;
        place-items: center;
        overflow: hidden;
        padding: 22px;
        background:
          radial-gradient(ellipse at 50% 48%, rgba(21, 75, 112, .30), transparent 57%),
          rgba(4, 9, 16, .94);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
      }

      .amaru-transition.is-active {
        visibility: visible;
        animation: amaru-screen var(--amaru-duration) ease both;
      }

      .amaru-stage {
        width: min(780px, 96vw);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }

      .amaru-art {
        width: 100%;
        overflow: visible;
        filter: drop-shadow(0 0 17px rgba(38, 151, 226, .24));
        transform-origin: center;
      }

      .amaru-return .amaru-art {
        transform: scaleX(-1);
      }

      .amaru-body {
        fill: none;
        stroke: url(#amaruSilver);
        stroke-width: 27;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1180;
        stroke-dashoffset: 1180;
      }

      .amaru-current {
        fill: none;
        stroke: url(#amaruBlue);
        stroke-width: 3;
        stroke-linecap: round;
        stroke-dasharray: 18 19;
        stroke-dashoffset: 360;
        opacity: 0;
      }

      .amaru-head,
      .amaru-spark {
        opacity: 0;
      }

      .amaru-transition.is-active .amaru-body {
        animation: amaru-trace var(--amaru-duration) cubic-bezier(.2,.72,.22,1) both;
      }

      .amaru-transition.is-active .amaru-current {
        animation: amaru-current var(--amaru-duration) ease-out both;
      }

      .amaru-transition.is-active .amaru-head {
        animation: amaru-head var(--amaru-duration) cubic-bezier(.18,.72,.24,1) both;
      }

      .amaru-transition.is-active .amaru-spark {
        animation: amaru-spark var(--amaru-duration) ease-out both;
      }

      .amaru-wordmark {
        margin-top: -3px;
        color: #dce7f0;
        font: 700 13px/1.2 Arial, sans-serif;
        letter-spacing: .34em;
        text-align: center;
        text-shadow: 0 0 14px rgba(65, 166, 236, .48);
        opacity: 0;
      }

      .amaru-wordmark span {
        display: block;
        margin-top: 8px;
        color: #7e9db7;
        font-size: 8px;
        font-weight: 500;
        letter-spacing: .28em;
      }

      .amaru-transition.is-active .amaru-wordmark {
        animation: amaru-title var(--amaru-duration) ease both;
      }

      @keyframes amaru-screen {
        0% { opacity: 0; }
        13% { opacity: 1; }
        76% { opacity: 1; }
        100% { opacity: 0; }
      }

      @keyframes amaru-trace {
        0% { stroke-dashoffset: 1180; opacity: .15; }
        18% { opacity: 1; }
        78% { stroke-dashoffset: 0; opacity: 1; }
        100% { stroke-dashoffset: 0; opacity: .7; }
      }

      @keyframes amaru-current {
        0% { stroke-dashoffset: 360; opacity: 0; }
        28% { opacity: .95; }
        78% { stroke-dashoffset: 0; opacity: .9; }
        100% { opacity: 0; }
      }

      @keyframes amaru-head {
        0%, 24% { opacity: 0; transform: translate(-20px, 7px) scale(.82); }
        48% { opacity: 1; transform: translate(0, 0) scale(1); }
        82% { opacity: 1; transform: translate(3px, -2px) scale(1.02); }
        100% { opacity: 0; transform: translate(18px, -5px) scale(1.05); }
      }

      @keyframes amaru-spark {
        0%, 28% { opacity: 0; transform: scale(.4); }
        48% { opacity: .95; transform: scale(1); }
        76% { opacity: .65; transform: scale(.8); }
        100% { opacity: 0; transform: scale(.2); }
      }

      @keyframes amaru-title {
        0%, 28% { opacity: 0; transform: translateY(7px); }
        48%, 76% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-3px); }
      }

      @media (prefers-reduced-motion: reduce) {
        .amaru-transition { --amaru-duration: 480ms; }
      }
    `;

    document.head.appendChild(estilos);

    const capa = document.createElement("div");
    capa.id = "amaruTransition";
    capa.className = "amaru-transition";
    capa.setAttribute("aria-hidden", "true");
    capa.innerHTML = `
      <div class="amaru-stage">
        <svg class="amaru-art" viewBox="0 0 760 260" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="amaruSilver" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#526477"/>
              <stop offset=".28" stop-color="#e4edf4"/>
              <stop offset=".52" stop-color="#8297a9"/>
              <stop offset=".78" stop-color="#d7e1e9"/>
              <stop offset="1" stop-color="#526b80"/>
            </linearGradient>
            <linearGradient id="amaruBlue" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#5cbcff" stop-opacity=".05"/>
              <stop offset=".48" stop-color="#b5e7ff"/>
              <stop offset="1" stop-color="#248fe2" stop-opacity=".08"/>
            </linearGradient>
            <radialGradient id="amaruEye">
              <stop offset="0" stop-color="#e8fbff"/>
              <stop offset=".35" stop-color="#62caff"/>
              <stop offset="1" stop-color="#1689d4" stop-opacity="0"/>
            </radialGradient>
          </defs>

          <path d="M64 196 L116 153 L96 137 L157 126 L139 108 L202 100"
                fill="none" stroke="#258bd0" stroke-width="2" opacity=".5"/>
          <path class="amaru-body"
                d="M82 178 C139 62 255 43 331 103 S463 228 557 145 C593 113 607 94 633 91"/>
          <path class="amaru-current"
                d="M82 178 C139 62 255 43 331 103 S463 228 557 145 C593 113 607 94 633 91"/>

          <g class="amaru-head">
            <path d="M612 102 C625 80 652 72 680 83 L711 103 L683 119
                     C660 129 636 123 619 139 L602 127 Z"
                  fill="url(#amaruSilver)" stroke="#dce9f2" stroke-width="2"/>
            <path d="M630 86 C619 62 602 55 587 61 C602 70 606 83 608 99"
                  fill="#899dad" stroke="#dce9f2" stroke-width="2" stroke-linejoin="round"/>
            <path d="M655 82 C665 60 684 55 700 64 C685 72 679 85 678 98"
                  fill="#899dad" stroke="#dce9f2" stroke-width="2" stroke-linejoin="round"/>
            <path d="M680 105 L716 103 L690 116" fill="#526b80"/>
            <circle cx="672" cy="98" r="11" fill="url(#amaruEye)"/>
            <circle cx="672" cy="98" r="2.6" fill="#e9fbff"/>
            <path d="M620 119 Q643 132 666 122" fill="none" stroke="#526b80" stroke-width="2"/>
          </g>

          <g class="amaru-spark" fill="#9bdfff">
            <circle cx="202" cy="66" r="3"/>
            <circle cx="405" cy="202" r="3.5"/>
            <circle cx="520" cy="95" r="2.5"/>
            <path d="M471 42 l-8 19 h9 l-5 15 16-23 h-10 l6-11z"/>
            <path d="M292 188 l-6 14 h7 l-4 12 13-17 h-8 l5-9z"/>
          </g>
        </svg>
        <div class="amaru-wordmark">AMARU<span>GUARDIÁN ELÉCTRICO</span></div>
      </div>
    `;

    document.body.appendChild(capa);
  }

  function animarAmaruTransicion(destino) {

    const seccionActual = document.querySelector("main section.active");
    if (!seccionActual || seccionActual.id === destino) return;

    prepararAmaru();

    const capa = obtenerElemento("amaruTransition");
    if (!capa) return;

    const regreso = destino === "inicio";
    capa.classList.toggle("amaru-return", regreso);
    capa.classList.remove("is-active");

    // Reinicia las animaciones sin bloquear la navegación ni los módulos.
    void capa.offsetWidth;
    capa.classList.add("is-active");

    if (temporizadorAmaru) {
      window.clearTimeout(temporizadorAmaru);
    }

    const duracion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 480 : 820;

    capa.style.setProperty("--amaru-duration", duracion + "ms");

    temporizadorAmaru = window.setTimeout(function () {
      capa.classList.remove("is-active", "amaru-return");
      temporizadorAmaru = null;
    }, duracion + 40);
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

    animarAmaruTransicion(id);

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

  function instalarBotonesRegreso() {

    SECCIONES.filter(seccion => seccion !== "inicio").forEach(id => {
      const contenedor = obtenerElemento(id);

      if (
        !contenedor ||
        contenedor.querySelector("[data-volver-menu-principal]")
      ) {
        return;
      }

      const boton = document.createElement("button");

      boton.type = "button";
      boton.className = "volver-menu-principal";
      boton.dataset.volverMenuPrincipal = "true";
      boton.setAttribute("aria-label", "Volver al menú principal");
      boton.textContent = "← Menú principal";
      boton.style.cssText =
        "display:inline-flex;align-items:center;gap:8px;" +
        "margin:0 0 16px;padding:10px 14px;" +
        "border:1px solid #64748b;border-radius:8px;" +
        "background:#1e293b;color:#ffffff;" +
        "font-weight:600;cursor:pointer;";

      // Acción directa: el regreso no depende del manejador
      // general de navegación ni de los eventos de otros módulos.
      boton.addEventListener("click", function (evento) {
        evento.preventDefault();
        mostrarSeccion("inicio");
      });

      const encabezado = contenedor.querySelector("h2");

      if (encabezado && encabezado.parentNode === contenedor) {
        encabezado.insertAdjacentElement("afterend", boton);
      } else {
        contenedor.insertBefore(boton, contenedor.firstChild);
      }
    });
  }

  function instalarNavegacion() {

    if (navegacionInstalada) return;

    navegacionInstalada = true;

    instalarBotonesRegreso();

    // La navegación del menú principal conserva su comportamiento.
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

  /* =========================================
     VERIFICACION DE MODULOS
  ========================================= */

  function iniciarModulos() {

    // Los módulos se inicializan al cargarse sus propios archivos.
    // La aplicación principal solo verifica su disponibilidad para
    // evitar ejecutar dos veces sus inicializadores y renderizadores.
    const modulos = {
      proyectos: window.ProyectosElectricPro,
      tableros: window.TablerosElectricPro,
      materiales: window.MaterialesElectricPro,
      automatismos: window.AutomatismosElectricPro,
      instalaciones: window.ModulosElectricPro,
      motores: window.MotoresPortones,
      calculos: window.CalculosElectricos,
      circuitos: window.CircuitosElectricPro,
      exportacion: window.ExportarElectricPro
    };

    const faltantes = Object.entries(modulos)
      .filter(([, modulo]) => !modulo)
      .map(([nombre]) => nombre);

    if (faltantes.length) {
      console.warn(
        "Módulos no disponibles:",
        faltantes.join(", ")
      );
      return false;
    }

    console.info("Todos los módulos están disponibles.");
    return true;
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

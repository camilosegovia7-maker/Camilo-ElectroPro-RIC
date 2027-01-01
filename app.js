
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   APLICACION PRINCIPAL E INTEGRACION
   VERSION 5.2.4
   ========================================================= */

(function () {

  const VERSION = "5.2.4";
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
        max-height: min(68vh, 560px);
        overflow: visible;
        filter: drop-shadow(0 18px 28px rgba(0,0,0,.55)) drop-shadow(0 0 24px rgba(38,151,226,.34));
        transform-origin: center;
        animation: amaru-float 4.2s ease-in-out infinite;
      }
      .amaru-transition.is-active .amaru-art {
        animation: amaru-arrive var(--amaru-duration) cubic-bezier(.16,.75,.22,1) both, amaru-float 4.2s ease-in-out 1s infinite;
      }
      .amaru-scales { fill: url(#amaruScale); opacity:.58; }
      .amaru-ridge { fill:none; stroke:#d9e7ed; stroke-width:2; opacity:.48; }
      .amaru-whisker { fill:none; stroke:#d4e5ed; stroke-width:2.4; stroke-linecap:round; }
      .amaru-fin { fill:url(#amaruFin); stroke:#a9c2d1; stroke-width:1.5; }
      .amaru-head-detail { fill:none; stroke:#273d50; stroke-width:2; stroke-linecap:round; }
      .amaru-glow { filter:url(#amaruGlow); }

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

      @keyframes amaru-arrive {
        0% { opacity:0; transform:translate3d(-7vw,34px,.0) scale(.72) rotate(-7deg); }
        38% { opacity:1; transform:translate3d(0,0,0) scale(1.04) rotate(1deg); }
        72% { opacity:1; transform:translate3d(0,-3px,0) scale(1) rotate(0); }
        100% { opacity:0; transform:translate3d(5vw,-12px,0) scale(1.06); }
      }
      @keyframes amaru-float {
        0%,100% { translate:0 0; }
        50% { translate:0 -8px; }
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
        <svg class="amaru-art" viewBox="0 0 900 590" role="img" aria-label="Amaru, guardián serpentino andino de escamas metálicas azul profundo y doradas" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="amaruSilver" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#152a3d"/><stop offset=".22" stop-color="#496b82"/>
              <stop offset=".42" stop-color="#c4d2d8"/><stop offset=".58" stop-color="#54758a"/>
              <stop offset=".78" stop-color="#172f45"/><stop offset="1" stop-color="#a9bdc8"/>
            </linearGradient>
            <linearGradient id="amaruBlue" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#5cbcff" stop-opacity=".05"/><stop offset=".48" stop-color="#b5e7ff"/>
              <stop offset="1" stop-color="#248fe2" stop-opacity=".08"/>
            </linearGradient>
            <linearGradient id="amaruScale" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#e3c477"/><stop offset=".45" stop-color="#63879a"/><stop offset="1" stop-color="#10283d"/>
            </linearGradient>
            <linearGradient id="amaruFin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#e8c879"/><stop offset=".45" stop-color="#537b91"/><stop offset="1" stop-color="#142b40"/>
            </linearGradient>
            <radialGradient id="amaruEye"><stop offset="0" stop-color="#fff4c1"/><stop offset=".28" stop-color="#ffca55"/><stop offset="1" stop-color="#e58b18" stop-opacity="0"/></radialGradient>
            <filter id="amaruGlow"><feGaussianBlur stdDeviation="7"/></filter>
            <pattern id="amaruScalePattern" width="24" height="18" patternUnits="userSpaceOnUse">
              <path d="M1 2 Q12 17 23 2" fill="none" stroke="#d6e0df" stroke-opacity=".28" stroke-width="1.3"/>
            </pattern>
          </defs>
          <ellipse cx="458" cy="515" rx="300" ry="28" fill="#07111d" opacity=".72" filter="url(#amaruGlow)"/>
          <g class="amaru-glow" opacity=".22" fill="none" stroke="#36a9e9" stroke-width="44">
            <path d="M170 420 C40 305 170 112 350 150 C520 185 650 350 505 430 C385 495 215 400 285 290 C350 190 565 210 690 330"/>
          </g>
          <path class="amaru-body" d="M170 420 C40 305 170 112 350 150 C520 185 650 350 505 430 C385 495 215 400 285 290 C350 190 565 210 690 330"/>
          <path d="M170 420 C40 305 170 112 350 150 C520 185 650 350 505 430 C385 495 215 400 285 290 C350 190 565 210 690 330" fill="none" stroke="url(#amaruScalePattern)" stroke-width="25" opacity=".8"/>
          <path class="amaru-ridge" d="M154 402 C63 304 182 139 346 170 C498 199 616 344 495 408 C390 464 247 388 305 297 C366 203 552 232 675 333"/>
          <path class="amaru-current" d="M170 420 C40 305 170 112 350 150 C520 185 650 350 505 430 C385 495 215 400 285 290 C350 190 565 210 690 330"/>
          <g class="amaru-head">
            <path class="amaru-fin" d="M640 315 Q650 248 620 205 Q676 218 694 276 Q719 220 773 210 Q742 271 738 315 Q790 295 824 319 Q774 351 731 358Z"/>
            <path d="M653 320 C676 269 733 251 795 280 Q835 300 847 332 Q817 354 769 352 L721 385 Q677 379 646 354Z" fill="url(#amaruSilver)" stroke="#d8e4e9" stroke-width="3"/>
            <path d="M710 346 Q764 369 825 337 Q812 382 754 395 L704 376Z" fill="#263f52" stroke="#9eb4c1" stroke-width="2"/>
            <path d="M738 365 Q777 378 813 354" fill="none" stroke="#e2c477" stroke-width="3"/>
            <path d="M671 303 Q684 268 714 253 Q699 291 705 313" class="amaru-fin"/>
            <path d="M716 288 Q741 270 770 286" fill="none" stroke="#172c40" stroke-width="8" stroke-linecap="round"/>
            <ellipse cx="755" cy="302" rx="16" ry="13" fill="url(#amaruEye)"/>
            <ellipse cx="757" cy="302" rx="3.7" ry="7" fill="#fff0b2"/>
            <circle cx="758" cy="301" r="1.8" fill="#182333"/>
            <path class="amaru-head-detail" d="M780 320 Q808 315 827 329 M740 338 Q770 350 799 339 M693 322 Q708 309 725 311"/>
            <path class="amaru-whisker" d="M812 346 Q855 360 873 344 M811 353 Q850 378 868 371 M697 361 Q663 380 644 371"/>
            <path class="amaru-fin" d="M691 375 Q677 419 646 439 Q707 430 725 390Z"/>
            <path class="amaru-fin" d="M739 383 Q747 423 723 447 Q773 423 775 383Z"/>
            <path d="M698 292 Q687 278 682 264" fill="none" stroke="#e1c477" stroke-width="4" stroke-linecap="round"/>
          </g>
          <g class="amaru-spark" fill="#f2d58c">
            <circle cx="205" cy="128" r="4"/><circle cx="465" cy="474" r="4"/><circle cx="571" cy="173" r="3"/>
            <path d="M490 78 l-9 22 h10 l-6 18 19-27 h-12 l7-13z"/>
            <path d="M310 485 l-7 17 h8 l-5 15 15-21 h-9 l6-11z"/>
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

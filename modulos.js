
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO GENERAL Y CONSULTA NORMATIVA
   VERSION 5.1.0
   ========================================================= */

(function () {

  const VERSION = "5.1.0";
  const STORAGE_KEY = "electricpro_instalacion_actual";

  let iniciado = false;

  /* =========================================================
     BIBLIOTECA DE PLIEGOS RIC
     ========================================================= */

  const RIC = Array.from({ length: 19 }, (_, i) => {
    const numero = i + 1;
    const codigo = "RIC " + String(numero).padStart(2, "0");

    return {
      codigo,
      numero,
      nombre: "Pliego Técnico Normativo " + codigo
    };
  });

  /* =========================================================
     FUNCIONES GENERALES
     ========================================================= */

  function elemento(id) {
    return document.getElementById(id);
  }

  function textoSeguro(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[caracter]);
  }

  function notificar(mensaje) {
    if (typeof window.alert === "function") {
      window.alert(mensaje);
    }
  }

  /* =========================================================
     GUARDAR INSTALACION
     ========================================================= */

  function mostrarInstalacion() {

    const tipo = elemento("tipoInstalacion");
    const alimentacion = elemento("alimentacion");
    const tension = elemento("tensionInst");
    const descripcion = elemento("descripcionInstalacion");

    if (!tipo || !alimentacion || !tension || !descripcion) {
      notificar(
        "No se encontraron todos los campos de instalación."
      );
      return null;
    }

    const datos = {
      tipo: tipo.value.trim(),
      alimentacion: alimentacion.value.trim(),
      tension: tension.value.trim(),
      descripcion: descripcion.value.trim()
    };

    if (!datos.tipo || !datos.alimentacion || !datos.tension) {
      notificar(
        "Completa el tipo de instalación, alimentación y tensión."
      );
      return null;
    }

    const resultado = {
      ...datos,
      fecha: new Date().toISOString()
    };

    try {

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(resultado)
      );

      notificar(
        "Datos de instalación guardados correctamente."
      );

      return resultado;

    } catch (error) {

      console.error(
        "Error al guardar instalación:",
        error
      );

      notificar(
        "No fue posible guardar los datos en este dispositivo."
      );

      return null;
    }
  }

  /* =========================================================
     CARGAR INSTALACION
     ========================================================= */

  function cargarInstalacion() {

    try {

      const guardado = localStorage.getItem(STORAGE_KEY);

      if (!guardado) return null;

      const datos = JSON.parse(guardado);

      if (!datos || typeof datos !== "object") {
        return null;
      }

      const tipo = elemento("tipoInstalacion");
      const alimentacion = elemento("alimentacion");
      const tension = elemento("tensionInst");
      const descripcion = elemento("descripcionInstalacion");

      if (tipo) tipo.value = datos.tipo || "";

      if (alimentacion) {
        alimentacion.value = datos.alimentacion || "";
      }

      if (tension) {
        tension.value = datos.tension || "";
      }

      if (descripcion) {
        descripcion.value = datos.descripcion || "";
      }

      return datos;

    } catch (error) {

      console.error(
        "Error al cargar instalación:",
        error
      );

      return null;
    }
  }

  /* =========================================================
     BIBLIOTECA NORMATIVA RIC
     ========================================================= */

  function renderizarRIC() {

    const contenedor = elemento("contenidoRIC");

    if (!contenedor) return;

    contenedor.innerHTML = `
      <section class="modulo-ric">

        <h3>Biblioteca normativa RIC Chile</h3>

        <p>
          Consulta los 19 pliegos técnicos normativos
          del Reglamento de Seguridad de las Instalaciones
          de Consumo de Energía Eléctrica.
        </p>

        <label for="selectorRIC">
          Seleccionar pliego normativo:
        </label>

        <select id="selectorRIC">

          ${RIC.map(item => `
            <option value="${item.numero}">
              ${textoSeguro(item.codigo)}
              - ${textoSeguro(item.nombre)}
            </option>
          `).join("")}

        </select>

        <button
          type="button"
          id="buscarRIC"
        >
          Buscar documentación RIC
        </button>

        <p
          id="estadoRIC"
          aria-live="polite"
          role="status"
        >
          Selecciona un pliego para consultar
          su documentación.
        </p>

        <div class="enlaces-ric">

          <a
            href="https://www.sec.cl/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Consultar sitio oficial de la SEC
          </a>

        </div>

        <p class="nota-ric">
          IMPORTANTE: Esta biblioteca facilita el acceso
          a documentación normativa. No certifica
          automáticamente la vigencia de los documentos.
          Verifica siempre las publicaciones oficiales,
          modificaciones y disposiciones vigentes de la SEC.
        </p>

      </section>
    `;

    const boton = elemento("buscarRIC");

    if (boton) {
      boton.addEventListener("click", buscarRIC);
    }
  }

  /* =========================================================
     BUSQUEDA DE DOCUMENTACION RIC
     ========================================================= */

  function buscarRIC() {

    const selector = elemento("selectorRIC");

    if (!selector) return;

    const numero = Number(selector.value);

    if (!Number.isInteger(numero) || numero < 1 || numero > 19) {
      notificar("Selecciona un pliego RIC válido.");
      return;
    }

    const codigo = String(numero).padStart(2, "0");

    const consulta = encodeURIComponent(
      `"Pliego Técnico Normativo RIC ${codigo}" SEC Chile PDF`
    );

    const estado = elemento("estadoRIC");

    if (estado) {
      estado.textContent =
        "Buscando documentación del RIC " + codigo +
        ". Verifica que los resultados correspondan a fuentes oficiales.";
    }

    const url =
      "https://www.google.com/search?q=" + consulta;

    const ventana = window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );

    if (!ventana && estado) {
      estado.textContent =
        "El navegador bloqueó la ventana emergente. " +
        "Permite las ventanas emergentes para continuar.";
    }
  }

  /* =========================================================
     DETECCION DE TENSION SEGUN INSTALACION
     ========================================================= */

  function actualizarTension() {

    const tipo = elemento("tipoInstalacion");
    const tension = elemento("tensionInst");

    if (!tipo || !tension) return;

    const valor = tipo.value.toLowerCase();

    if (valor.includes("trif")) {
      tension.value = "380";
    } else if (valor.includes("mono")) {
      tension.value = "220";
    }
  }

  /* =========================================================
     INICIALIZACION
     ========================================================= */

  function iniciar() {

    if (iniciado) return true;

    cargarInstalacion();

    renderizarRIC();

    const tipo = elemento("tipoInstalacion");

    if (tipo && !tipo.dataset.electricproListener) {

      tipo.dataset.electricproListener = "true";

      tipo.addEventListener(
        "change",
        actualizarTension
      );
    }

    iniciado = true;
    return true;
  }

  /* =========================================================
     API PUBLICA DEL MODULO
     ========================================================= */

  window.ModulosElectricPro = {

    version: VERSION,

    pliegosRIC: RIC,

    guardarInstalacion: mostrarInstalacion,

    cargarInstalacion,

    renderizarRIC,

    buscarRIC,

    actualizarTension,

    iniciar
  };

  /* COMPATIBILIDAD CON CODIGO ANTERIOR */

  window.guardarInstalacion = mostrarInstalacion;

  /* =========================================================
     ARRANQUE AUTOMATICO
     ========================================================= */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      iniciar,
      { once: true }
    );

  } else {

    iniciar();
  }

})();

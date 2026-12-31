
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO GENERAL Y CONSULTA NORMATIVA
   VERSION 5.2.1
   ========================================================= */

(function () {

  const VERSION = "5.2.1";
  const STORAGE_KEY = "electricpro_instalacion_actual";

  /* =========================================================
     BIBLIOTECA DE PLIEGOS RIC
     ========================================================= */

  // Catálogo enlazado a los documentos publicados por la SEC.
  // RIC 15 corresponde a la versión 2024 publicada por la SEC.
  const RIC = [
    { numero: 1, codigo: "RIC 01", nombre: "Empalmes", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N01-Empalmes.pdf" },
    { numero: 2, codigo: "RIC 02", nombre: "Tableros eléctricos", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/06/RIC-N02-Tableros-Electricos-170621-2.pdf" },
    { numero: 3, codigo: "RIC 03", nombre: "Alimentadores y demanda de una instalación", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/03/RIC-N03-Alimentadores-y-demanda-de-una-instalacion-V1.1-1.pdf" },
    { numero: 4, codigo: "RIC 04", nombre: "Conductores, materiales y sistemas de canalización", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N04-Conductores-y-Canalizaciones.pdf" },
    { numero: 5, codigo: "RIC 05", nombre: "Medidas de protección contra tensiones peligrosas y descargas eléctricas", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N05-Medidas-de-Proteccion-Contra-Tensiones-Peligrosas.pdf" },
    { numero: 6, codigo: "RIC 06", nombre: "Puesta a tierra y enlace equipotencial", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N06-Puesta-a-Tierra.pdf" },
    { numero: 7, codigo: "RIC 07", nombre: "Instalaciones de equipos", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/03/RIC-N07-Instalaciones-de-Equipos-V1.1-1.pdf" },
    { numero: 8, codigo: "RIC 08", nombre: "Sistemas de emergencia", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N08-Sistemas-de-Emergencia.pdf" },
    { numero: 9, codigo: "RIC 09", nombre: "Sistemas de autogeneración", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N09-Sistemas-de-autogeneracion.pdf" },
    { numero: 10, codigo: "RIC 10", nombre: "Instalaciones de uso general", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N10-Instalaciones-de-uso-general.pdf" },
    { numero: 11, codigo: "RIC 11", nombre: "Instalaciones especiales", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N11-Instalaciones-Especiales.pdf" },
    { numero: 12, codigo: "RIC 12", nombre: "Instalaciones en ambientes explosivos", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N12-Instalaciones-en-Ambientes-Explosivos.pdf" },
    { numero: 13, codigo: "RIC 13", nombre: "Subestaciones y salas eléctricas", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N13-Subestaciones-y-Salas-Electricas.pdf" },
    { numero: 14, codigo: "RIC 14", nombre: "Exigencias de eficiencia energética para edificios", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N14-Exigencias-de-eficiencia-energetica-para-edificios.pdf" },
    { numero: 15, codigo: "RIC 15", nombre: "Infraestructura para la recarga de vehículos eléctricos (versión 2024)", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2024/03/RIC-N15-Version-2024.pdf" },
    { numero: 16, codigo: "RIC 16", nombre: "Subsistemas de distribución", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N16-Subsistemas-de-Distribucio%CC%81n.pdf" },
    { numero: 17, codigo: "RIC 17", nombre: "Operación y mantenimiento", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N17-Operacion-y-Mantenimiento.pdf" },
    { numero: 18, codigo: "RIC 18", nombre: "Presentación de proyectos", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/01/RIC-N18-Presentacion-de-Proyectos.pdf" },
    { numero: 19, codigo: "RIC 19", nombre: "Puesta en servicio", url: "https://www.sec.cl/sitio-web/wp-content/uploads/2021/06/RIC-N19-Puesta-en-Servicio-080621.pdf" }
  ];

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
          Catálogo de pliegos técnicos con acceso directo a los
          documentos publicados por la Superintendencia de
          Electricidad y Combustibles (SEC).
        </p>

        <label for="selectorRIC">
          Seleccionar pliego normativo:
        </label>

        <select id="selectorRIC">
          ${RIC.map(item => `
            <option value="${item.numero}">
              ${textoSeguro(item.codigo)} - ${textoSeguro(item.nombre)}
            </option>
          `).join("")}
        </select>

        <button type="button" id="buscarRIC">
          Abrir documento oficial SEC (PDF)
        </button>

        <p>
          <a href="https://www.sec.cl/reglamento-de-seguridad-de-las-instalaciones-de-consumo-de-energia-electrica-decreto-08/"
             target="_blank" rel="noopener noreferrer">
            Ver catálogo oficial y modificaciones en el sitio SEC
          </a>
        </p>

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
    const estado = elemento("estadoRIC");

    if (!selector) return false;

    const numero = Number(selector.value);
    const pliego = RIC.find(item => item.numero === numero);

    if (!pliego || !/^https:\/\/www\\.sec\\.cl\//.test(pliego.url)) {
      if (estado) estado.textContent = "No se encontró un documento oficial válido para el pliego seleccionado.";
      return false;
    }

    const enlace = document.createElement("a");
    enlace.href = pliego.url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.hidden = true;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    if (estado) {
      estado.textContent =
        "Documento oficial SEC solicitado: " + pliego.codigo +
        " — " + pliego.nombre +
        ". Comprueba en el portal SEC si existen modificaciones posteriores.";
    }

    return true;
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

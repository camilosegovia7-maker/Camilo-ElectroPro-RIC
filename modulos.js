
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO GENERAL Y CONSULTA NORMATIVA
   VERSION 5.0.0
   ========================================================= */

(function () {
  const VERSION = "5.0.0";

  const RIC = Array.from({ length: 19 }, (_, i) => {
    const numero = String(i + 1).padStart(2, "0");
    return {
      codigo: "RIC " + numero,
      numero: i + 1,
      nombre: "Pliego Técnico Normativo RIC " + numero
    };
  });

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

  function mostrarInstalacion() {
    const tipo = elemento("tipoInstalacion");
    const alimentacion = elemento("alimentacion");
    const tension = elemento("tensionInst");
    const descripcion = elemento("descripcionInstalacion");

    if (!tipo || !alimentacion || !tension || !descripcion) {
      alert("No se encontraron todos los campos de instalación.");
      return;
    }

    const datos = {
      tipo: tipo.value,
      alimentacion: alimentacion.value,
      tension: tension.value,
      descripcion: descripcion.value.trim()
    };

    if (!datos.tipo || !datos.alimentacion || !datos.tension) {
      alert("Completa el tipo de instalación, alimentación y tensión.");
      return;
    }

    const resultado = {
      ...datos,
      fecha: new Date().toISOString()
    };

    try {
      localStorage.setItem(
        "electricpro_instalacion_actual",
        JSON.stringify(resultado)
      );
    } catch (error) {
      console.error("No se pudo guardar la instalación:", error);
      alert("No fue posible guardar los datos en este dispositivo.");
      return;
    }

    alert("Datos de instalación guardados correctamente.");
    return resultado;
  }

  function cargarInstalacion() {
    try {
      const guardado = localStorage.getItem(
        "electricpro_instalacion_actual"
      );

      if (!guardado) return null;

      const datos = JSON.parse(guardado);

      if (elemento("tipoInstalacion")) {
        elemento("tipoInstalacion").value = datos.tipo || "";
      }
      if (elemento("alimentacion")) {
        elemento("alimentacion").value = datos.alimentacion || "";
      }
      if (elemento("tensionInst")) {
        elemento("tensionInst").value = datos.tension || "";
      }
      if (elemento("descripcionInstalacion")) {
        elemento("descripcionInstalacion").value =
          datos.descripcion || "";
      }

      return datos;
    } catch (error) {
      console.error("Error al cargar instalación:", error);
      return null;
    }
  }

  function renderizarRIC() {
    const contenedor = elemento("contenidoRIC");
    if (!contenedor) return;

    contenedor.innerHTML = `
      <section class="modulo-ric">
        <h3>Biblioteca normativa RIC Chile</h3>
        <p>
          Consulta los pliegos técnicos normativos RIC 01 al RIC 19.
          Verifica siempre la versión vigente y sus modificaciones
          en las publicaciones oficiales de la SEC.
        </p>

        <label for="selectorRIC">Seleccionar pliego:</label>
        <select id="selectorRIC">
          ${RIC.map(item => `
            <option value="${item.numero}">
              ${item.codigo}
            </option>
          `).join("")}
        </select>

        <button type="button" id="buscarRIC">
          Buscar documento y referencias
        </button>

        <p id="estadoRIC" aria-live="polite">
          Selecciona un pliego para consultar su documentación.
        </p>

        <a
          href="https://www.sec.cl/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Consultar sitio oficial de la SEC
        </a>

        <p class="nota-ric">
          Esta biblioteca es un acceso de consulta. La aplicación
          no certifica por sí sola la vigencia de los documentos.
          Confirma siempre el texto oficial antes de diseñar,
          ejecutar o certificar una instalación.
        </p>
      </section>
    `;

    const boton = elemento("buscarRIC");
    if (boton) {
      boton.addEventListener("click", buscarRIC);
    }
  }

  function buscarRIC() {
    const selector = elemento("selectorRIC");
    if (!selector) return;

    const numero = String(selector.value).padStart(2, "0");
    const consulta = encodeURIComponent(
      `"Pliego Técnico Normativo RIC ${numero}" SEC Chile PDF`
    );

    const estado = elemento("estadoRIC");
    if (estado) {
      estado.textContent =
        "Abriendo búsqueda documental del RIC " + numero +
        ". Comprueba que el resultado corresponda a una publicación oficial.";
    }

    window.open(
      "https://www.google.com/search?q=" + consulta,
      "_blank",
      "noopener"
    );
  }

  function iniciar() {
    cargarInstalacion();
    renderizarRIC();

    const tipo = elemento("tipoInstalacion");
    if (tipo && !tipo.dataset.electricproListener) {
      tipo.dataset.electricproListener = "true";
      tipo.addEventListener("change", () => {
        const valor = tipo.value.toLowerCase();
        const tension = elemento("tensionInst");

        if (!tension) return;

        if (valor.includes("trif")) {
          tension.value = "380";
        } else if (valor.includes("mono")) {
          tension.value = "220";
        }
      });
    }
  }

  window.ModulosElectricPro = {
    version: VERSION,
    pliegosRIC: RIC,
    guardarInstalacion: mostrarInstalacion,
    cargarInstalacion,
    renderizarRIC,
    buscarRIC,
    iniciar
  };

  window.guardarInstalacion = mostrarInstalacion;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar, { once: true });
  } else {
    iniciar();
  }
})();

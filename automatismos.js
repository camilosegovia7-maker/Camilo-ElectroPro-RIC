
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   IDENTIFICACION Y GESTION DE AUTOMATISMOS
   VERSION 5.1.0
   ========================================================= */

(function () {

  const VERSION = "5.1.0";
  const STORAGE_KEY = "electricpro_automatismos";

  let equipos = [];
  let fotografiasSeleccionadas = [];
  let iniciado = false;

  const fabricantes = [
    "FAAC", "BFT", "NICE", "CAME", "GENIUS",
    "PPA", "ROSSI", "DITEC", "BENINCA",
    "LIFTMASTER", "CHAMBERLAIN", "MARANTEC",
    "SOMFY", "ROGER TECHNOLOGY", "OTRO"
  ];

  const tipos = [
    "Motor de corredera",
    "Motor batiente",
    "Motor basculante",
    "Motor seccional",
    "Barrera vehicular",
    "Puerta enrollable",
    "Control de acceso",
    "Tarjeta electrónica",
    "Central de mando",
    "Otro"
  ];

  function generarId() {
    return window.crypto && window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : "auto-" + Date.now() + "-" +
        Math.random().toString(16).slice(2);
  }

  function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[c];
    });
  }

  function guardar() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: VERSION,
        equipos
      }));
      return true;
    } catch (error) {
      console.error("Error guardando automatismos:", error);
      alert("No se pudo guardar. Comprueba el espacio disponible.");
      return false;
    }
  }

  function cargar() {
    try {
      const datos = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      equipos = datos && Array.isArray(datos.equipos)
        ? datos.equipos
        : [];

    } catch (error) {
      console.error("Error cargando automatismos:", error);
      equipos = [];
    }
  }

  function registrar(datos) {
    datos = datos || {};

    if (!String(datos.fabricante || "").trim()) {
      alert("Debes indicar el fabricante.");
      return null;
    }

    if (!String(datos.modelo || "").trim()) {
      alert("Debes indicar el modelo.");
      return null;
    }

    const equipo = {
      id: generarId(),

      fabricante: String(datos.fabricante).trim(),
      modelo: String(datos.modelo).trim(),
      tipo: String(datos.tipo || "Otro"),

      alimentacion: String(datos.alimentacion || ""),
      tarjeta: String(datos.tarjeta || ""),
      versionTarjeta: String(datos.versionTarjeta || ""),

      numeroSerie: String(datos.numeroSerie || ""),
      descripcion: String(datos.descripcion || ""),
      identificacion: String(datos.identificacion || ""),

      fotografias: Array.isArray(datos.fotografias)
        ? datos.fotografias.map(String)
        : [],

      manual: String(datos.manual || ""),
      fuente: String(datos.fuente || ""),

      estadoDocumentacion:
        datos.estadoDocumentacion ||
        "Pendiente de verificación",

      fechaDocumentacion: "",
      observaciones: String(datos.observaciones || ""),

      fechaRegistro: new Date().toISOString(),
      fechaActualizacion: new Date().toISOString()
    };

    equipos.push(equipo);

    if (!guardar()) {
      equipos = equipos.filter(item => item.id !== equipo.id);
      return null;
    }

    renderizarLista(
      document.getElementById("autoBuscar")?.value || ""
    );

    return equipo;
  }

  function actualizar(id, cambios) {
    const equipo = obtener(id);
    if (!equipo || !cambios || typeof cambios !== "object") {
      return false;
    }

    const anterior = { ...equipo };

    const campos = [
      "fabricante",
      "modelo",
      "tipo",
      "alimentacion",
      "tarjeta",
      "versionTarjeta",
      "numeroSerie",
      "descripcion",
      "identificacion",
      "manual",
      "fuente",
      "estadoDocumentacion",
      "observaciones"
    ];

    campos.forEach(campo => {
      if (cambios[campo] !== undefined) {
        equipo[campo] = String(cambios[campo]);
      }
    });

    equipo.fechaActualizacion = new Date().toISOString();

    if (!guardar()) {
      Object.assign(equipo, anterior);
      return false;
    }

    renderizarLista(
      document.getElementById("autoBuscar")?.value || ""
    );

    return true;
  }

  function obtener(id) {
    return equipos.find(equipo => equipo.id === id) || null;
  }

  function listar() {
    return equipos.map(equipo => ({
      ...equipo,
      fotografias: [...(equipo.fotografias || [])]
    }));
  }

  function buscar(termino) {
    const texto = String(termino || "")
      .toLowerCase()
      .trim();

    if (!texto) return listar();

    return equipos
      .filter(equipo => [
        equipo.fabricante,
        equipo.modelo,
        equipo.tipo,
        equipo.tarjeta,
        equipo.versionTarjeta,
        equipo.numeroSerie,
        equipo.alimentacion,
        equipo.identificacion
      ].some(valor =>
        String(valor || "").toLowerCase().includes(texto)
      ))
      .map(equipo => ({
        ...equipo,
        fotografias: [...(equipo.fotografias || [])]
      }));
  }

  function eliminar(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    if (!confirm(
      "¿Eliminar el registro " +
      equipo.fabricante + " " + equipo.modelo + "?"
    )) return false;

    const anterior = equipos;

    equipos = equipos.filter(item => item.id !== id);

    if (!guardar()) {
      equipos = anterior;
      return false;
    }

    renderizarLista(
      document.getElementById("autoBuscar")?.value || ""
    );

    return true;
  }

  function validarUrl(url) {
    try {
      const direccion = new URL(url);

      return (
        direccion.protocol === "https:" ||
        direccion.protocol === "http:"
      );

    } catch (_) {
      return false;
    }
  }

  function abrirManual(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    if (equipo.manual && validarUrl(equipo.manual)) {
      window.open(
        equipo.manual,
        "_blank",
        "noopener,noreferrer"
      );
      return true;
    }

    buscarDocumentacion(id);
    return false;
  }

  function abrirBusqueda(consulta) {
    window.open(
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta),
      "_blank",
      "noopener,noreferrer"
    );
  }

  function buscarDocumentacion(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    const consulta = [
      equipo.fabricante,
      equipo.modelo,
      equipo.tarjeta,
      equipo.versionTarjeta,
      "site: fabricante manual instalación PDF"
    ].filter(Boolean).join(" ");

    abrirBusqueda(consulta);
    return true;
  }

  function buscarProgramacion(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    const consulta = [
      equipo.fabricante,
      equipo.modelo,
      equipo.tarjeta,
      equipo.versionTarjeta,
      "manual oficial programación controles"
    ].filter(Boolean).join(" ");

    abrirBusqueda(consulta);
    return true;
  }

  function registrarDocumentacion(id, datos) {
    const equipo = obtener(id);
    if (!equipo) return false;

    datos = datos || {};

    if (!datos.manual || !validarUrl(datos.manual)) {
      alert("Ingresa una dirección web válida del documento.");
      return false;
    }

    if (!String(datos.fuente || "").trim()) {
      alert("Indica la fuente o fabricante del documento.");
      return false;
    }

    const anterior = { ...equipo };

    equipo.manual = String(datos.manual).trim();
    equipo.fuente = String(datos.fuente).trim();

    equipo.estadoDocumentacion =
      "Documento registrado; pendiente de revisión";

    equipo.fechaDocumentacion = new Date().toISOString();
    equipo.fechaActualizacion = new Date().toISOString();

    if (!guardar()) {
      Object.assign(equipo, anterior);
      return false;
    }

    renderizarLista(
      document.getElementById("autoBuscar")?.value || ""
    );

    return true;
  }

  function solicitarDocumentacion(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    const manual = prompt(
      "Pega el enlace del manual del equipo:"
    );

    if (!manual) return false;

    const fuente = prompt(
      "Indica la fuente del documento o fabricante:"
    );

    if (!fuente) return false;

    return registrarDocumentacion(id, {
      manual,
      fuente
    });
  }

  function marcarRevisionUsuario(id) {
    const equipo = obtener(id);
    if (!equipo) return false;

    if (!equipo.manual || !validarUrl(equipo.manual)) {
      alert("Primero debes registrar un manual válido.");
      return false;
    }

    const confirmar = confirm(
      "¿Has revisado el documento y confirmado que " +
      "corresponde al fabricante, modelo y versión del equipo?\n\n" +
      "Esta acción registra tu revisión, pero no constituye " +
      "una certificación técnica independiente."
    );

    if (!confirmar) return false;

    return actualizar(id, {
      estadoDocumentacion:
        "Revisado por usuario; confirmar versión en terreno"
    });
  }

  function obtenerGuiaSegura(id) {
    const equipo = obtener(id);
    if (!equipo) return null;

    return {
      equipo: equipo.fabricante + " " + equipo.modelo,

      tarjeta: equipo.tarjeta || "No identificada",

      versionTarjeta:
        equipo.versionTarjeta || "No identificada",

      estado: equipo.estadoDocumentacion,

      pasos: [
        "Identificar el fabricante y modelo exactos.",
        "Fotografiar la placa de características del motor.",
        "Identificar la referencia y versión de la tarjeta.",
        "Comprobar que el manual corresponde al modelo y versión.",
        "Verificar la tensión de alimentación indicada por el fabricante.",
        "Consultar las instrucciones específicas del documento.",
        "No modificar conexiones eléctricas con el equipo energizado.",
        "Comprobar los dispositivos de seguridad y parada.",
        "Registrar los ajustes y resultados de las pruebas."
      ],

      advertencia:
        "Esta guía es general y no contiene secuencias de " +
        "programación específicas. No ejecutar combinaciones de " +
        "botones, puentes ni ajustes eléctricos sin documentación " +
        "confirmada del fabricante y personal competente."
    };
  }

  function mostrarGuia(id) {
    const guia = obtenerGuiaSegura(id);
    if (!guia) return false;

    alert(
      "EQUIPO: " + guia.equipo +
      "\nTARJETA: " + guia.tarjeta +
      "\nVERSIÓN: " + guia.versionTarjeta +
      "\nDOCUMENTACIÓN: " + guia.estado +
      "\n\nLISTA DE VERIFICACIÓN:\n" +
      guia.pasos.map((paso, i) =>
        (i + 1) + ". " + paso
      ).join("\n") +
      "\n\nADVERTENCIA:\n" + guia.advertencia
    );

    return true;
  }

  function exportarJSON() {
    const contenido = JSON.stringify({
      version: VERSION,
      fechaExportacion: new Date().toISOString(),
      equipos
    }, null, 2);

    descargar(
      contenido,
      "automatismos-electricpro.json",
      "application/json"
    );
  }

  function importarJSON(archivo) {
    if (!archivo) return false;

    const lector = new FileReader();

    lector.onload = function () {
      try {
        const datos = JSON.parse(lector.result);

        const registros = Array.isArray(datos)
          ? datos
          : datos.equipos;

        if (!Array.isArray(registros)) {
          throw new Error("Archivo no válido.");
        }

        const nuevos = [];

        registros.forEach(registro => {
          if (
            !registro ||
            !registro.fabricante ||
            !registro.modelo
          ) return;

          nuevos.push({
            ...registro,
            id: generarId(),

            fotografias: Array.isArray(registro.fotografias)
              ? registro.fotografias.map(String)
              : [],

            fechaActualizacion: new Date().toISOString()
          });
        });

        const anterior = equipos;
        equipos = equipos.concat(nuevos);

        if (!guardar()) {
          equipos = anterior;
          return;
        }

        renderizarLista();

        alert(
          "Importación finalizada. Registros incorporados: " +
          nuevos.length
        );

      } catch (error) {
        alert("No se pudo importar: " + error.message);
      }
    };

    lector.onerror = function () {
      alert("No se pudo leer el archivo.");
    };

    lector.readAsText(archivo);
    return true;
  }

  function descargar(contenido, nombre, tipo) {
    const blob = new Blob([contenido], { type });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderizar() {
    const contenedor = document.getElementById(
      "contenidoAutomatismos"
    );

    if (!contenedor) return;

    fotografiasSeleccionadas = [];

    contenedor.innerHTML = `
      <section class="automatismos-electricpro">

        <h2>Identificación de automatismos</h2>

        <p>
          Registro técnico de motores, tarjetas electrónicas,
          centrales de mando y automatismos.
        </p>

        <h3>Registrar equipo</h3>

        <label>Fabricante</label>
        <select id="autoFabricante">
          ${fabricantes.map(item =>
            `<option value="${escapar(item)}">${escapar(item)}</option>`
          ).join("")}
        </select>

        <label>Modelo</label>
        <input id="autoModelo" type="text"
          placeholder="Modelo exacto del equipo">

        <label>Tipo de equipo</label>
        <select id="autoTipo">
          ${tipos.map(item =>
            `<option value="${escapar(item)}">${escapar(item)}</option>`
          ).join("")}
        </select>

        <label>Alimentación</label>
        <input id="autoAlimentacion" type="text"
          placeholder="Ej.: 230 V AC">

        <label>Tarjeta electrónica</label>
        <input id="autoTarjeta" type="text"
          placeholder="Modelo o referencia de tarjeta">

        <label>Versión de tarjeta</label>
        <input id="autoVersionTarjeta" type="text"
          placeholder="Versión, revisión o código">

        <label>Número de serie</label>
        <input id="autoSerie" type="text">

        <label>Datos observados en placa o tarjeta</label>
        <textarea id="autoIdentificacion"
          placeholder="Anota los códigos y datos visibles"></textarea>

        <label>Descripción</label>
        <textarea id="autoDescripcion"
          placeholder="Características del automatismo"></textarea>

        <label>Fotografías del equipo</label>
        <input id="autoFotografias" type="file"
          accept="image/*" capture="environment" multiple>

        <p>
          Puedes seleccionar fotografías del motor, placa,
          tarjeta electrónica y controles.
        </p>

        <p id="autoFotosEstado">
          No hay fotografías seleccionadas.
        </p>

        <p>
          Las fotografías se utilizan aquí como referencia
          para el registro. Esta versión no realiza análisis
          automático de imágenes ni las guarda en la biblioteca.
        </p>

        <label>Observaciones</label>
        <textarea id="autoObservaciones"
          placeholder="Datos técnicos y observaciones"></textarea>

        <button type="button" id="autoRegistrar">
          Guardar equipo
        </button>

        <hr>

        <h3>Buscar equipos registrados</h3>

        <input id="autoBuscar" type="search"
          placeholder="Buscar fabricante, modelo o tarjeta">

        <div id="autoLista"></div>

        <button type="button" id="autoExportar">
          Exportar registros JSON
        </button>

        <label>Importar registros JSON</label>
        <input id="autoImportar" type="file"
          accept=".json,application/json">

      </section>
    `;

    document.getElementById("autoFotografias")
      .addEventListener("change", function () {
        fotografiasSeleccionadas = Array.from(this.files || []);

        document.getElementById("autoFotosEstado").textContent =
          fotografiasSeleccionadas.length
            ? fotografiasSeleccionadas.map(f => f.name).join(", ")
            : "No hay fotografías seleccionadas.";
      });

    document.getElementById("autoRegistrar")
      .addEventListener("click", function () {

        const equipo = registrar({
          fabricante: document.getElementById("autoFabricante").value,
          modelo: document.getElementById("autoModelo").value,
          tipo: document.getElementById("autoTipo").value,

          alimentacion:
            document.getElementById("autoAlimentacion").value,

          tarjeta:
            document.getElementById("autoTarjeta").value,

          versionTarjeta:
            document.getElementById("autoVersionTarjeta").value,

          numeroSerie:
            document.getElementById("autoSerie").value,

          identificacion:
            document.getElementById("autoIdentificacion").value,

          descripcion:
            document.getElementById("autoDescripcion").value,

          fotografias:
            fotografiasSeleccionadas.map(f => f.name),

          observaciones:
            document.getElementById("autoObservaciones").value
        });

        if (equipo) {
          [
            "autoModelo",
            "autoAlimentacion",
            "autoTarjeta",
            "autoVersionTarjeta",
            "autoSerie",
            "autoIdentificacion",
            "autoDescripcion",
            "autoObservaciones"
          ].forEach(id => {
            document.getElementById(id).value = "";
          });

          document.getElementById("autoFotografias").value = "";
          document.getElementById("autoFotosEstado").textContent =
            "No hay fotografías seleccionadas.";

          fotografiasSeleccionadas = [];

          alert("Equipo registrado correctamente.");
        }
      });

    document.getElementById("autoBuscar")
      .addEventListener("input", function () {
        renderizarLista(this.value);
      });

    document.getElementById("autoExportar")
      .addEventListener("click", exportarJSON);

    document.getElementById("autoImportar")
      .addEventListener("change", function () {
        if (this.files[0]) importarJSON(this.files[0]);
        this.value = "";
      });

    renderizarLista();
  }

  function renderizarLista(termino) {
    const contenedor = document.getElementById("autoLista");
    if (!contenedor) return;

    const resultados = buscar(termino);

    if (!resultados.length) {
      contenedor.innerHTML = "<p>No hay equipos registrados.</p>";
      return;
    }

    contenedor.innerHTML = resultados.map(equipo => `
      <article style="
        border:1px solid #888;
        padding:12px;
        margin:10px 0;
        border-radius:8px;
      ">

        <h3>
          ${escapar(equipo.fabricante)}
          ${escapar(equipo.modelo)}
        </h3>

        <p><strong>Tipo:</strong>
          ${escapar(equipo.tipo)}
        </p>

        <p><strong>Alimentación:</strong>
          ${escapar(equipo.alimentacion || "No indicada")}
        </p>

        <p><strong>Tarjeta:</strong>
          ${escapar(equipo.tarjeta || "No identificada")}
        </p>

        <p><strong>Versión:</strong>
          ${escapar(equipo.versionTarjeta || "No indicada")}
        </p>

        <p><strong>Serie:</strong>
          ${escapar(equipo.numeroSerie || "No indicada")}
        </p>

        <p><strong>Datos de identificación:</strong>
          ${escapar(equipo.identificacion || "No registrados")}
        </p>

        <p><strong>Fotografías registradas:</strong>
          ${(equipo.fotografias || []).length}
        </p>

        <p><strong>Documentación:</strong>
          ${escapar(equipo.estadoDocumentacion)}
        </p>

        <p><strong>Fuente:</strong>
          ${escapar(equipo.fuente || "No registrada")}
        </p>

        <button type="button" data-action="manual"
          data-id="${escapar(equipo.id)}">
          Abrir manual
        </button>

        <button type="button" data-action="buscar"
          data-id="${escapar(equipo.id)}">
          Buscar documentación
        </button>

        <button type="button" data-action="programacion"
          data-id="${escapar(equipo.id)}">
          Buscar programación
        </button>

        <button type="button" data-action="documento"
          data-id="${escapar(equipo.id)}">
          Registrar manual
        </button>

        <button type="button" data-action="revision"
          data-id="${escapar(equipo.id)}">
          Confirmar revisión
        </button>

        <button type="button" data-action="guia"
          data-id="${escapar(equipo.id)}">
          Guía de verificación
        </button>

        <button type="button" data-action="eliminar"
          data-id="${escapar(equipo.id)}">
          Eliminar
        </button>

      </article>
    `).join("");

    contenedor.querySelectorAll("button[data-action]")
      .forEach(boton => {

        boton.addEventListener("click", function () {
          const id = this.dataset.id;

          switch (this.dataset.action) {
            case "manual":
              abrirManual(id);
              break;

            case "buscar":
              buscarDocumentacion(id);
              break;

            case "programacion":
              buscarProgramacion(id);
              break;

            case "documento":
              solicitarDocumentacion(id);
              break;

            case "revision":
              marcarRevisionUsuario(id);
              break;

            case "guia":
              mostrarGuia(id);
              break;

            case "eliminar":
              eliminar(id);
              break;
          }
        });

      });
  }

  function iniciar() {
    if (iniciado) return true;

    cargar();
    renderizar();
    iniciado = true;
    return true;
  }

  cargar();

  window.AutomatismosElectricPro = {
    version: VERSION,
    fabricantes,
    tipos,

    registrar,
    actualizar,
    obtener,
    listar,
    buscar,
    eliminar,

    buscarDocumentacion,
    buscarProgramacion,
    abrirManual,

    registrarDocumentacion,
    marcarRevisionUsuario,

    obtenerGuiaSegura,
    mostrarGuia,

    exportarJSON,
    importarJSON,

    renderizar,
    iniciar
  };

  window.AutomatismosElectroPro =
    window.AutomatismosElectricPro;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }

})();

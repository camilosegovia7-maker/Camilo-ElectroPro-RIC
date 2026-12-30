
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   AUTOMATIZACIÓN DE MOTORES Y PORTONES
   VERSIÓN 5.0.0
   ========================================================= */

(function () {

  const VERSION = "5.0.0";
  const ULTIMA_ACTUALIZACION = "30-12-2026";
  const STORAGE_KEY = "electricpro_motores";

  const fabricantes = [
    "FAAC", "BFT", "Nice", "CAME", "GENIUS",
    "PPA", "ROSSI", "Ditec", "BENINCA",
    "LiftMaster", "Chamberlain", "Marantec",
    "Somfy", "Roger Technology", "Otro"
  ];

  const tipos = [
    "Corredera", "Batiente", "Basculante",
    "Seccional", "Enrollable",
    "Barrera vehicular", "Puerta peatonal", "Otro"
  ];

  let fotoTemporal = "";

  function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function fechaActual() {
    return new Date().toLocaleDateString("es-CL");
  }

  function generarId() {
    return "MOTOR-" + Date.now() + "-" +
      Math.random().toString(36).slice(2, 7);
  }

  function cargarMotores() {
    try {
      const datos = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );
      return Array.isArray(datos) ? datos : [];
    } catch (error) {
      console.error("Error al cargar motores:", error);
      return [];
    }
  }

  function guardarMotores(motores) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(motores)
      );
      return true;
    } catch (error) {
      console.error("Error al guardar motores:", error);
      alert("No se pudieron guardar los datos. Revisa el espacio disponible.");
      return false;
    }
  }

  function buscarMotor(termino) {
    const q = String(termino || "").toLowerCase().trim();
    const motores = cargarMotores();

    if (!q) return motores;

    return motores.filter(m => [
      m.fabricante, m.modelo, m.tipo,
      m.tension, m.serie, m.central
    ].join(" ").toLowerCase().includes(q));
  }

  function consultarMotor(id) {
    return cargarMotores().find(m => m.id === id) || null;
  }

  function registrarMotor(datos) {
    if (!datos.fabricante || !datos.modelo) {
      return {
        correcto: false,
        mensaje: "Fabricante y modelo son obligatorios."
      };
    }

    const motores = cargarMotores();

    const motor = {
      id: generarId(),
      fabricante: datos.fabricante,
      modelo: datos.modelo,
      tipo: datos.tipo || "",
      tension: datos.tension || "",
      alimentacion: datos.alimentacion || "",
      potencia: datos.potencia || "",
      frecuencia: datos.frecuencia || "",
      serie: datos.serie || "",
      central: datos.central || "",
      controles: datos.controles || "",
      manual: datos.manual || "",
      programacion: datos.programacion || "",
      observaciones: datos.observaciones || "",
      foto: fotoTemporal,
      fechaRegistro: fechaActual(),
      ultimaModificacion: fechaActual()
    };

    motores.push(motor);

    if (!guardarMotores(motores)) {
      return {
        correcto: false,
        mensaje: "No se pudo guardar el motor."
      };
    }

    fotoTemporal = "";

    return {
      correcto: true,
      motor,
      mensaje: "Motor registrado correctamente."
    };
  }

  function eliminarMotor(id) {
    if (!confirm("¿Deseas eliminar este motor?")) return;

    const motores = cargarMotores().filter(m => m.id !== id);

    if (guardarMotores(motores)) {
      mostrarBibliotecaMotores();
    }
  }

  function previsualizarFotoMotor(evento) {
    const archivo = evento.target.files &&
      evento.target.files[0];

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      alert("Selecciona una imagen válida.");
      return;
    }

    const lector = new FileReader();

    lector.onload = function () {
      fotoTemporal = lector.result;

      const vista = document.getElementById("vistaFotoMotor");

      if (vista) {
        vista.innerHTML = `
          <img src="${fotoTemporal}"
               alt="Fotografía del motor"
               style="max-width:100%;border-radius:10px;">
        `;
      }
    };

    lector.readAsDataURL(archivo);
  }

  function guardarMotorDesdeFormulario() {
    const datos = {
      fabricante: document.getElementById("motorFabricante").value,
      modelo: document.getElementById("motorModelo").value.trim(),
      tipo: document.getElementById("motorTipo").value,
      tension: document.getElementById("motorTension").value.trim(),
      alimentacion: document.getElementById("motorAlimentacion").value,
      potencia: document.getElementById("motorPotencia").value.trim(),
      frecuencia: document.getElementById("motorFrecuencia").value.trim(),
      serie: document.getElementById("motorSerie").value.trim(),
      central: document.getElementById("motorCentral").value.trim(),
      controles: document.getElementById("motorControles").value.trim(),
      manual: document.getElementById("motorManual").value.trim(),
      programacion: document.getElementById("motorProgramacion").value.trim(),
      observaciones: document.getElementById("motorObservaciones").value.trim()
    };

    const resultado = registrarMotor(datos);

    if (!resultado.correcto) {
      alert(resultado.mensaje);
      return;
    }

    alert(resultado.mensaje);
    fotoTemporal = "";
    iniciarModuloMotores();
  }

  function mostrarBibliotecaMotores(termino = "") {
    const contenedor = document.getElementById("listaMotores");
    if (!contenedor) return;

    const motores = buscarMotor(termino);

    if (!motores.length) {
      contenedor.innerHTML = `
        <p class="muted">No hay motores registrados con esa búsqueda.</p>
      `;
      return;
    }

    contenedor.innerHTML = motores.map(m => `
      <div class="result" style="margin-bottom:12px;">
        <h3>${escapar(m.fabricante)} ${escapar(m.modelo)}</h3>
        <p>
          <b>Tipo:</b> ${escapar(m.tipo)}<br>
          <b>Tensión:</b> ${escapar(m.tension)}<br>
          <b>Alimentación:</b> ${escapar(m.alimentacion)}<br>
          <b>Potencia:</b> ${escapar(m.potencia)}<br>
          <b>Central:</b> ${escapar(m.central)}<br>
          <b>Número de serie:</b> ${escapar(m.serie)}<br>
          <b>Registrado:</b> ${escapar(m.fechaRegistro)}
        </p>

        ${m.foto ? `
          <img src="${m.foto}" alt="Fotografía del motor"
               style="max-width:100%;border-radius:8px;">
        ` : ""}

        ${m.manual ? `
          <p><a href="${escapar(m.manual)}"
               target="_blank" rel="noopener">Consultar manual</a></p>
        ` : ""}

        <button class="secondary"
          onclick="consultarProgramacionMotor('${m.id}')">
          Ver asistencia
        </button>

        <button class="gold"
          onclick="eliminarMotor('${m.id}')">
          Eliminar
        </button>
      </div>
    `).join("");
  }

  function filtrarBibliotecaMotores() {
    const campo = document.getElementById("buscarMotor");
    mostrarBibliotecaMotores(campo ? campo.value : "");
  }

  function actualizarSelectorAsistencia() {
    const selector = document.getElementById("motorAsistencia");
    if (!selector) return;

    selector.innerHTML = `
      <option value="">Seleccionar motor registrado</option>
      ${cargarMotores().map(m => `
        <option value="${escapar(m.id)}">
          ${escapar(m.fabricante)} ${escapar(m.modelo)}
        </option>
      `).join("")}
    `;
  }

  function consultarProgramacionMotor(id) {
    const motor = consultarMotor(id);

    if (!motor) {
      alert("No se encontró el motor.");
      return;
    }

    const detalle = [
      "Fabricante: " + motor.fabricante,
      "Modelo: " + motor.modelo,
      "Tipo: " + motor.tipo,
      "Central: " + motor.central,
      "Programación registrada: " + (motor.programacion || "Sin información"),
      "Observaciones: " + (motor.observaciones || "Sin observaciones"),
      "Manual: " + (motor.manual || "No registrado")
    ].join("\n");

    alert(detalle);
  }

  function buscarManualMotor() {
    const fabricante = document.getElementById("motorFabricante").value;
    const modelo = document.getElementById("motorModelo").value.trim();

    if (!fabricante || !modelo) {
      alert("Selecciona el fabricante e ingresa el modelo.");
      return;
    }

    const consulta = encodeURIComponent(
      fabricante + " " + modelo + " manual oficial PDF"
    );

    window.open(
      "https://www.google.com/search?q=" + consulta,
      "_blank",
      "noopener"
    );
  }

  function identificarPlaca() {
    alert(
      "La fotografía queda guardada como referencia del equipo. " +
      "La identificación automática de marca y modelo todavía " +
      "requiere un sistema de reconocimiento y verificación."
    );
  }

  function asistenciaProgramacion() {
    const id = document.getElementById("motorAsistencia").value;

    if (!id) {
      alert("Selecciona un motor registrado.");
      return;
    }

    const motor = consultarMotor(id);
    if (!motor) return;

    const consulta = encodeURIComponent(
      motor.fabricante + " " + motor.modelo +
      " manual programación central controles fabricante"
    );

    window.open(
      "https://www.google.com/search?q=" + consulta,
      "_blank",
      "noopener"
    );
  }

  function exportarBibliotecaMotores() {
    const motores = cargarMotores();

    const archivo = new Blob(
      [JSON.stringify({
        aplicacion: "Camilo ElectricPro RIC",
        version: VERSION,
        fechaExportacion: fechaActual(),
        motores
      }, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = "biblioteca-motores-electricpro.json";
    enlace.click();

    URL.revokeObjectURL(url);
  }

  function iniciarModuloMotores() {
    const contenedor = document.getElementById("contenidoMotores");

    if (!contenedor) {
      console.warn("No se encontró contenidoMotores.");
      return;
    }

    contenedor.innerHTML = `
      <div class="card">
        <h3>Registrar motor de portón</h3>

        <label>Fabricante</label>
        <select id="motorFabricante">
          <option value="">Seleccionar fabricante</option>
          ${fabricantes.map(f =>
            `<option value="${escapar(f)}">${escapar(f)}</option>`
          ).join("")}
        </select>

        <label>Modelo</label>
        <input id="motorModelo" placeholder="Modelo del motor">

        <label>Tipo de automatismo</label>
        <select id="motorTipo">
          <option value="">Seleccionar tipo</option>
          ${tipos.map(t =>
            `<option value="${escapar(t)}">${escapar(t)}</option>`
          ).join("")}
        </select>

        <label>Tensión nominal</label>
        <input id="motorTension" placeholder="Ej. 220 V">

        <label>Alimentación</label>
        <select id="motorAlimentacion">
          <option value="">Seleccionar</option>
          <option>Monofásica</option>
          <option>Trifásica</option>
          <option>Corriente continua</option>
          <option>Solar</option>
        </select>

        <label>Potencia</label>
        <input id="motorPotencia" placeholder="Ej. 500 W">

        <label>Frecuencia</label>
        <input id="motorFrecuencia" placeholder="Ej. 50 Hz">

        <label>Número de serie</label>
        <input id="motorSerie" placeholder="Número de serie">

        <label>Modelo de tarjeta electrónica</label>
        <input id="motorCentral" placeholder="Modelo de central">

        <label>Controles remotos compatibles</label>
        <input id="motorControles" placeholder="Modelo o frecuencia">

        <label>Enlace al manual del fabricante</label>
        <input id="motorManual" type="url"
               placeholder="https://...">

        <label>Fotografía del motor, placa o tarjeta</label>
        <input type="file" accept="image/*"
               capture="environment"
               onchange="previsualizarFotoMotor(event)">

        <div id="vistaFotoMotor"></div>

        <button onclick="identificarPlaca()">
          Analizar referencia fotográfica
        </button>

        <label>Procedimiento de programación verificado</label>
        <textarea id="motorProgramacion"
          placeholder="Registrar aquí el procedimiento confirmado en el manual."></textarea>

        <label>Observaciones técnicas</label>
        <textarea id="motorObservaciones"
          placeholder="Características, conexiones y observaciones."></textarea>

        <div class="actions">
          <button onclick="guardarMotorDesdeFormulario()">
            Guardar motor
          </button>

          <button class="secondary" onclick="buscarManualMotor()">
            Buscar manual
          </button>
        </div>
      </div>

      <div class="card">
        <h3>Biblioteca de motores</h3>

        <label>Buscar por marca, modelo o características</label>
        <input id="buscarMotor"
          placeholder="Escribe para buscar..."
          oninput="filtrarBibliotecaMotores()">

        <div id="listaMotores"></div>

        <button class="gold"
          onclick="exportarBibliotecaMotores()">
          Exportar biblioteca JSON
        </button>
      </div>

      <div class="card">
        <h3>Asistencia de programación</h3>

        <label>Seleccionar motor registrado</label>
        <select id="motorAsistencia">
          <option value="">Seleccionar motor</option>
        </select>

        <button onclick="asistenciaProgramacion()">
          Buscar documentación y programación
        </button>

        <p class="muted">
          Los procedimientos deben corresponder exactamente
          al fabricante, modelo y tarjeta electrónica.
          No ejecutar conexiones ni maniobras sin verificar
          el manual y las condiciones de seguridad.
        </p>
      </div>

      <div class="card">
        <h3>Información del módulo</h3>
        <p><b>Versión:</b> ${VERSION}</p>
        <p><b>Última actualización del módulo:</b>
          ${ULTIMA_ACTUALIZACION}</p>
        <p><b>Motores registrados:</b>
          ${cargarMotores().length}</p>
        <p class="muted">
          La biblioteca se almacena en este navegador.
          La exportación JSON permite crear una copia de respaldo.
          La fecha de versión no significa que la documentación
          de todos los fabricantes se haya actualizado.
        </p>
      </div>
    `;

    mostrarBibliotecaMotores();
    actualizarSelectorAsistencia();
  }

  /* =========================================================
     API PÚBLICA DEL MÓDULO
     ========================================================= */

  const MotoresPortones = {
    version: VERSION,
    ultimaActualizacion: ULTIMA_ACTUALIZACION,
    fabricantes,
    tipos,
    cargarMotores,
    guardarMotores,
    registrarMotor,
    buscarMotor,
    consultarMotor,
    eliminarMotor,
    identificarPlaca,
    asistenciaProgramacion,
    listarFabricantes: () => [...fabricantes],
    listarTipos: () => [...tipos],
    iniciar: iniciarModuloMotores
  };

  window.MotoresPortones = MotoresPortones;

  /* Funciones disponibles desde el HTML */

  window.guardarMotorDesdeFormulario = guardarMotorDesdeFormulario;
  window.mostrarBibliotecaMotores = mostrarBibliotecaMotores;
  window.eliminarMotor = eliminarMotor;
  window.actualizarSelectorAsistencia = actualizarSelectorAsistencia;
  window.previsualizarFotoMotor = previsualizarFotoMotor;
  window.buscarManualMotor = buscarManualMotor;
  window.consultarProgramacionMotor = consultarProgramacionMotor;
  window.filtrarBibliotecaMotores = filtrarBibliotecaMotores;
  window.exportarBibliotecaMotores = exportarBibliotecaMotores;

  /* Inicialización automática */

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      iniciarModuloMotores
    );
  } else {
    iniciarModuloMotores();
  }

})();

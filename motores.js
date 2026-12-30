
/* =========================================================
   CAMILO ELECTRICPRO RIC
   MODULO DE MOTORES DE PORTONES
   VERSION 4.0.0
   Biblioteca, documentación y asistencia técnica
   ========================================================= */

"use strict";

/* =========================================================
   CONFIGURACION PRINCIPAL
   ========================================================= */

const MotoresPortones = {

  version: "4.0.0",
  ultimaActualizacion: "30-12-2026",

  fabricantes: [
    "FAAC",
    "CAME",
    "BFT",
    "Nice",
    "PPA",
    "Centurion",
    "Motorline",
    "Otros"
  ],

  dominiosOficiales: {
    "FAAC": "faacgroup.com",
    "CAME": "came.com",
    "BFT": "bft-automation.com",
    "NICE": "niceforyou.com",
    "PPA": "ppa.com.br",
    "CENTURION": "centsys.co.za",
    "MOTORLINE": "motorline.pt"
  },

  equipos: [],

  buscarMotor(marca = "", modelo = "") {

    const m = String(marca).toLowerCase().trim();
    const mo = String(modelo).toLowerCase().trim();

    return this.equipos.filter(e =>
      String(e.marca || "").toLowerCase().includes(m) &&
      String(e.modelo || "").toLowerCase().includes(mo)
    );
  },

  registrarMotor(datos) {

    if (!datos.marca || !datos.modelo?.trim()) {
      throw new Error("Debes ingresar fabricante y modelo exacto.");
    }

    const motor = {
      id: Date.now(),

      marca: datos.marca.trim(),
      modelo: datos.modelo.trim(),

      tipo: datos.tipo || "No especificado",
      tension: datos.tension || "No especificada",
      potencia: datos.potencia || "No especificada",
      frecuencia: datos.frecuencia || "No especificada",

      tarjeta: datos.tarjeta || "No identificada",

      manual: datos.manual || "",
      observaciones: datos.observaciones || "",

      fecha: new Date().toLocaleDateString("es-CL"),
      fechaEdicion: ""
    };

    this.equipos.push(motor);
    guardarMotores();

    return motor;
  },

  actualizarMotor(id, datos) {

    const motor = this.consultarMotor(id);

    if (!motor) {
      throw new Error("No se encontró el motor.");
    }

    if (!datos.marca || !datos.modelo?.trim()) {
      throw new Error("Debes ingresar fabricante y modelo.");
    }

    Object.assign(motor, {
      marca: datos.marca.trim(),
      modelo: datos.modelo.trim(),
      tipo: datos.tipo || "No especificado",
      tension: datos.tension || "No especificada",
      potencia: datos.potencia || "No especificada",
      frecuencia: datos.frecuencia || "No especificada",
      tarjeta: datos.tarjeta || "No identificada",
      manual: datos.manual || "",
      observaciones: datos.observaciones || "",
      fechaEdicion: new Date().toLocaleDateString("es-CL")
    });

    guardarMotores();

    return motor;
  },

  consultarMotor(id) {

    return this.equipos.find(
      e => String(e.id) === String(id)
    ) || null;
  },

  eliminarMotor(id) {

    this.equipos = this.equipos.filter(
      e => String(e.id) !== String(id)
    );

    guardarMotores();
  },

  identificarPlaca(datos) {

    return {
      marca: datos.marca || "No identificada",
      modelo: datos.modelo || "No identificado",
      tension: datos.tension || "No identificada",
      potencia: datos.potencia || "No identificada",
      frecuencia: datos.frecuencia || "No identificada",
      tarjeta: datos.tarjeta || "No identificada",

      advertencia:
        "Los datos deben verificarse con la placa original y documentación del fabricante."
    };
  },

  asistenciaProgramacion(motor) {

    if (!motor) {
      return {
        disponible: false,
        mensaje: "Selecciona un motor registrado."
      };
    }

    if (
      !motor.modelo ||
      motor.modelo === "No identificado"
    ) {
      return {
        disponible: false,
        mensaje: "Falta confirmar el modelo exacto."
      };
    }

    if (
      !motor.tarjeta ||
      motor.tarjeta === "No identificada"
    ) {
      return {
        disponible: false,
        mensaje:
          "Falta identificar la tarjeta electrónica y su versión."
      };
    }

    if (!motor.manual) {
      return {
        disponible: false,
        mensaje:
          "No hay un manual registrado. Busca documentación oficial para este modelo y tarjeta."
      };
    }

    return {
      disponible: false,
      marca: motor.marca,
      modelo: motor.modelo,
      tarjeta: motor.tarjeta,
      manual: motor.manual,
      mensaje:
        "Existe un enlace a documentación, pero todavía debe comprobarse su contenido, procedencia y correspondencia exacta con el modelo y versión de tarjeta. La aplicación no ha verificado automáticamente el documento."
    };
  },

  listarFabricantes() {
    return [...this.fabricantes];
  }
};

window.MotoresPortones = MotoresPortones;


/* =========================================================
   FOTOGRAFIAS Y DOCUMENTACION
   ========================================================= */

const asistenciaMotores = {

  validarFotografia(archivo) {

    if (
      !archivo ||
      !archivo.type ||
      !archivo.type.startsWith("image/")
    ) {
      throw new Error("Selecciona una fotografía válida.");
    }

    if (archivo.size > 12 * 1024 * 1024) {
      throw new Error("La fotografía supera los 12 MB.");
    }

    return true;
  },

  prepararFotografia(archivo) {

    this.validarFotografia(archivo);

    return new Promise((resolve, reject) => {

      const lector = new FileReader();

      lector.onload = () => resolve(lector.result);

      lector.onerror = () => reject(
        new Error("No se pudo leer la fotografía.")
      );

      lector.readAsDataURL(archivo);
    });
  },

  buscarDocumentacion(marca, modelo, tarjeta = "") {

    if (!marca || !modelo) {
      alert("Ingresa fabricante y modelo exacto.");
      return null;
    }

    const fabricante = marca.trim();
    const nombre = fabricante.toUpperCase();
    const dominio = MotoresPortones.dominiosOficiales[nombre];

    const datos = [
      `"${modelo.trim()}"`,
      tarjeta.trim() ? `"${tarjeta.trim()}"` : "",
      "manual técnico instalación programación PDF"
    ].filter(Boolean).join(" ");

    let consulta;

    if (dominio) {
      consulta = `site:${dominio} ${datos}`;
    } else {
      consulta =
        `"${fabricante}" ${datos} sitio oficial fabricante`;
    }

    const url =
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta);

    const ventana = window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );

    return {
      url,
      dominio: dominio || "No definido",
      abierta: Boolean(ventana),
      mensaje:
        "Búsqueda priorizada en el sitio del fabricante. Los resultados todavía deben comprobarse."
    };
  },

  buscarEnTodaLaWeb(marca, modelo, tarjeta = "") {

    if (!marca || !modelo) {
      alert("Ingresa fabricante y modelo exacto.");
      return null;
    }

    const consulta = [
      `"${marca.trim()}"`,
      `"${modelo.trim()}"`,
      tarjeta.trim() ? `"${tarjeta.trim()}"` : "",
      "manual técnico programación tarjeta electrónica PDF"
    ].filter(Boolean).join(" ");

    const url =
      "https://www.google.com/search?q=" +
      encodeURIComponent(consulta);

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );

    return url;
  }
};


/* =========================================================
   ALMACENAMIENTO
   CONSERVA LA CLAVE DE VERSION 3.0.0
   ========================================================= */

function guardarMotores() {

  try {

    localStorage.setItem(
      "electricpro_motores",
      JSON.stringify(MotoresPortones.equipos)
    );

    return true;

  } catch (error) {

    console.error("Error al guardar motores:", error);

    alert(
      "No fue posible guardar los motores en este dispositivo."
    );

    return false;
  }
}


function cargarMotores() {

  try {

    const datos = JSON.parse(
      localStorage.getItem("electricpro_motores") || "[]"
    );

    MotoresPortones.equipos =
      Array.isArray(datos) ? datos : [];

    // Compatibilidad con registros anteriores.
    MotoresPortones.equipos =
      MotoresPortones.equipos.map(m => ({
        ...m,
        tarjeta: m.tarjeta || "No identificada",
        manual: m.manual || "",
        observaciones: m.observaciones || "",
        fecha: m.fecha || "No registrada"
      }));

  } catch (error) {

    console.error("Error al cargar motores:", error);

    MotoresPortones.equipos = [];

    alert(
      "No se pudo leer la biblioteca de motores. No se ha sobrescrito el almacenamiento."
    );
  }
}


/* =========================================================
   SEGURIDAD DE TEXTO Y ENLACES
   ========================================================= */

function escaparMotor(texto) {

  return String(texto ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}


function validarEnlaceManual(enlace) {

  try {

    const url = new URL(enlace);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) ? url.href : "";

  } catch (error) {

    return "";
  }
}


/* =========================================================
   INTERFAZ DEL MODULO
   ========================================================= */

function iniciarModuloMotores() {

  const contenedor =
    document.getElementById("contenidoMotores");

  if (!contenedor) {
    console.error("No se encontró contenidoMotores.");
    return;
  }

  cargarMotores();

  contenedor.innerHTML = `

    <div class="card">

      <h3 id="tituloFormularioMotor">
        Registrar motor de portón
      </h3>

      <input type="hidden" id="motorEditarId" value="">

      <label>Fabricante</label>

      <select id="motorMarca">
        ${MotoresPortones.fabricantes.map(m => `
          <option value="${escaparMotor(m)}">
            ${escaparMotor(m)}
          </option>
        `).join("")}
      </select>

      <label>Modelo exacto</label>

      <input id="motorModelo"
        placeholder="Ej. modelo del motor">

      <label>Tipo de motor</label>

      <select id="motorTipo">
        <option>Corredera</option>
        <option>Batiente</option>
        <option>Seccional</option>
        <option>Enrollable</option>
        <option>Barrera vehicular</option>
        <option>Otro</option>
      </select>

      <label>Tensión de alimentación</label>
      <input id="motorTension" placeholder="Ej. 220 V">

      <label>Potencia</label>
      <input id="motorPotencia" placeholder="Ej. 500 W">

      <label>Frecuencia</label>
      <input id="motorFrecuencia" placeholder="Ej. 50 Hz">

      <label>Tarjeta electrónica y versión</label>
      <input id="motorTarjeta"
        placeholder="Ej. modelo y versión de tarjeta">

      <label>Enlace al manual técnico</label>
      <input id="motorManual" type="url"
        placeholder="https://...">

      <label>Observaciones</label>
      <textarea id="motorObservaciones"
        placeholder="Características y datos adicionales"></textarea>

      <div class="actions">

        <button onclick="guardarMotorDesdeFormulario()">
          Guardar motor
        </button>

        <button class="secondary"
          onclick="cancelarEdicionMotor()">
          Limpiar formulario
        </button>

      </div>

    </div>


    <div class="card">

      <h3>Mi biblioteca de motores</h3>

      <label>Buscar fabricante</label>
      <input id="buscarMarca" placeholder="Buscar marca">

      <label>Buscar modelo</label>
      <input id="buscarModelo" placeholder="Buscar modelo">

      <button onclick="mostrarBibliotecaMotores()">
        Buscar motores
      </button>

      <div id="listaMotores"></div>

    </div>


    <div class="card">

      <h3>Identificación mediante fotografías</h3>

      <p>
        Fotografía el motor, placa de características,
        tarjeta electrónica o control remoto.
      </p>

      <label>Tipo de fotografía</label>

      <select id="tipoFotoMotor">
        <option>Motor completo</option>
        <option>Placa de características</option>
        <option>Tarjeta electrónica</option>
        <option>Control remoto</option>
      </select>

      <label>Seleccionar fotografía</label>

      <input type="file"
        id="fotoMotor"
        accept="image/*"
        capture="environment"
        onchange="previsualizarFotoMotor(event)">

      <div id="vistaFotoMotor"></div>

      <div id="estadoFotoMotor" class="result">
        Esperando fotografía.
      </div>

      <p class="muted">
        La fotografía se puede visualizar. El reconocimiento
        automático de marca, modelo y tarjeta todavía no está
        implementado. Los datos deben verificarse.
      </p>

    </div>


    <div class="card">

      <h3>Buscar documentación técnica</h3>

      <label>Fabricante</label>

      <select id="documentoMarca">
        ${MotoresPortones.fabricantes.map(m => `
          <option value="${escaparMotor(m)}">
            ${escaparMotor(m)}
          </option>
        `).join("")}
      </select>

      <label>Modelo exacto</label>

      <input id="documentoModelo"
        placeholder="Modelo del motor">

      <label>Tarjeta electrónica y versión</label>

      <input id="documentoTarjeta"
        placeholder="Ej. modelo de tarjeta y versión">

      <div class="actions">

        <button onclick="buscarManualMotor()">
          Buscar en fabricante oficial
        </button>

        <button class="secondary"
          onclick="buscarManualGeneralMotor()">
          Buscar en toda la web
        </button>

      </div>

      <div id="estadoBusquedaManual" class="result">
        Ingresa fabricante, modelo y tarjeta para buscar documentación.
      </div>

      <p class="muted">
        Los resultados de búsqueda no equivalen a documentos
        verificados. Comprueba modelo, versión y procedencia
        antes de utilizar un manual.
      </p>

    </div>


    <div class="card">

      <h3>Asistencia de programación</h3>

      <p>
        Selecciona un motor registrado para consultar
        la documentación disponible.
      </p>

      <label>Motor registrado</label>

      <select id="motorAsistencia">
        <option value="">Seleccionar motor</option>
      </select>

      <button onclick="consultarProgramacionMotor()">
        Consultar asistencia
      </button>

      <div id="resultadoAsistenciaMotor" class="result">
        Selecciona un motor para comenzar.
      </div>

    </div>


    <div class="card">

      <h3>Información del módulo</h3>

      <p>Versión: ${MotoresPortones.version}</p>

      <p>
        Actualización del código:
        ${MotoresPortones.ultimaActualizacion}
      </p>

      <p class="muted">
        Esta fecha identifica esta versión del código.
        No representa una actualización automática de
        fabricantes ni de manuales técnicos.
      </p>

    </div>

  `;

  mostrarBibliotecaMotores();
  actualizarSelectorAsistencia();
}


/* =========================================================
   DATOS DEL FORMULARIO
   ========================================================= */

function obtenerDatosFormularioMotor() {

  const manual = document
    .getElementById("motorManual").value.trim();

  if (manual && !validarEnlaceManual(manual)) {
    throw new Error(
      "El enlace debe comenzar con http:// o https://."
    );
  }

  return {

    marca: document.getElementById("motorMarca").value,

    modelo: document.getElementById("motorModelo").value.trim(),

    tipo: document.getElementById("motorTipo").value,

    tension: document.getElementById("motorTension").value.trim(),

    potencia: document.getElementById("motorPotencia").value.trim(),

    frecuencia: document.getElementById("motorFrecuencia").value.trim(),

    tarjeta: document.getElementById("motorTarjeta").value.trim(),

    manual,

    observaciones:
      document.getElementById("motorObservaciones").value.trim()
  };
}


/* =========================================================
   REGISTRAR O ACTUALIZAR MOTOR
   ========================================================= */

function guardarMotorDesdeFormulario() {

  try {

    const datos = obtenerDatosFormularioMotor();

    const id =
      document.getElementById("motorEditarId").value;

    if (id) {

      MotoresPortones.actualizarMotor(id, datos);

      alert("Motor actualizado correctamente.");

    } else {

      MotoresPortones.registrarMotor(datos);

      alert("Motor guardado correctamente.");
    }

    cancelarEdicionMotor();
    mostrarBibliotecaMotores();
    actualizarSelectorAsistencia();

  } catch (error) {

    alert(error.message);
  }
}


function editarMotor(id) {

  const motor = MotoresPortones.consultarMotor(id);

  if (!motor) {
    alert("No se encontró el motor.");
    return;
  }

  document.getElementById("motorEditarId").value = motor.id;
  document.getElementById("motorMarca").value = motor.marca;
  document.getElementById("motorModelo").value = motor.modelo;
  document.getElementById("motorTipo").value = motor.tipo;
  document.getElementById("motorTension").value = motor.tension;
  document.getElementById("motorPotencia").value = motor.potencia;
  document.getElementById("motorFrecuencia").value = motor.frecuencia;
  document.getElementById("motorTarjeta").value = motor.tarjeta;
  document.getElementById("motorManual").value = motor.manual || "";
  document.getElementById("motorObservaciones").value =
    motor.observaciones || "";

  document.getElementById("tituloFormularioMotor").textContent =
    "Editar motor registrado";

  document.getElementById("contenidoMotores").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


function cancelarEdicionMotor() {

  const formulario = document.getElementById("motorEditarId");

  if (!formulario) return;

  formulario.value = "";

  document.getElementById("motorMarca").selectedIndex = 0;
  document.getElementById("motorModelo").value = "";
  document.getElementById("motorTipo").selectedIndex = 0;
  document.getElementById("motorTension").value = "";
  document.getElementById("motorPotencia").value = "";
  document.getElementById("motorFrecuencia").value = "";
  document.getElementById("motorTarjeta").value = "";
  document.getElementById("motorManual").value = "";
  document.getElementById("motorObservaciones").value = "";

  document.getElementById("tituloFormularioMotor").textContent =
    "Registrar motor de portón";
}


/* =========================================================
   MOSTRAR BIBLIOTECA
   ========================================================= */

function mostrarBibliotecaMotores() {

  const lista = document.getElementById("listaMotores");

  if (!lista) return;

  const marca =
    document.getElementById("buscarMarca")?.value || "";

  const modelo =
    document.getElementById("buscarModelo")?.value || "";

  const equipos =
    MotoresPortones.buscarMotor(marca, modelo);

  if (!equipos.length) {

    lista.innerHTML = `
      <p class="muted">
        No hay motores coincidentes.
        Registra un equipo para comenzar tu biblioteca.
      </p>
    `;

    return;
  }

  lista.innerHTML = equipos.map(m => {

    const enlace = validarEnlaceManual(m.manual);

    return `

      <div class="result">

        <b>
          ${escaparMotor(m.marca)}
          ${escaparMotor(m.modelo)}
        </b>

        <br><br>

        Tipo: ${escaparMotor(m.tipo)}
        <br>

        Tensión: ${escaparMotor(m.tension)}
        <br>

        Potencia: ${escaparMotor(m.potencia)}
        <br>

        Frecuencia: ${escaparMotor(m.frecuencia)}
        <br>

        Tarjeta: ${escaparMotor(m.tarjeta)}
        <br>

        Fecha de registro: ${escaparMotor(m.fecha)}
        <br>

        ${m.fechaEdicion ? `
          Última edición: ${escaparMotor(m.fechaEdicion)}
          <br>
        ` : ""}

        ${enlace ? `
          <br>
          <a href="${escaparMotor(enlace)}"
             target="_blank"
             rel="noopener noreferrer">
            Consultar manual registrado
          </a>
          <br>
        ` : `
          <br>
          <span class="muted">Sin manual registrado.</span>
          <br>
        `}

        <div class="actions">

          <button class="secondary"
            onclick="editarMotor(${Number(m.id)})">
            Editar motor
          </button>

          <button class="secondary"
            onclick="eliminarMotor(${Number(m.id)})">
            Eliminar motor
          </button>

        </div>

      </div>

    `;

  }).join("");
}


/* =========================================================
   ELIMINAR MOTOR
   ========================================================= */

function eliminarMotor(id) {

  if (!confirm(
    "¿Estás seguro de eliminar este motor de la biblioteca?"
  )) {
    return;
  }

  MotoresPortones.eliminarMotor(id);

  mostrarBibliotecaMotores();
  actualizarSelectorAsistencia();
}


/* =========================================================
   SELECTOR DE ASISTENCIA
   ========================================================= */

function actualizarSelectorAsistencia() {

  const selector =
    document.getElementById("motorAsistencia");

  if (!selector) return;

  const anterior = selector.value;

  selector.innerHTML =
    '<option value="">Seleccionar motor</option>' +

    MotoresPortones.equipos.map(m => `

      <option value="${Number(m.id)}">
        ${escaparMotor(m.marca)}
        ${escaparMotor(m.modelo)}
      </option>

    `).join("");

  if (
    MotoresPortones.consultarMotor(anterior)
  ) {
    selector.value = anterior;
  }
}


/* =========================================================
   FOTOGRAFIAS
   ========================================================= */

async function previsualizarFotoMotor(evento) {

  const archivo = evento.target.files[0];

  const vista = document.getElementById("vistaFotoMotor");
  const estado = document.getElementById("estadoFotoMotor");

  if (!vista || !estado) return;

  vista.innerHTML = "";

  try {

    const imagen =
      await asistenciaMotores.prepararFotografia(archivo);

    const tipo =
      document.getElementById("tipoFotoMotor").value;

    const elemento = document.createElement("img");

    elemento.src = imagen;
    elemento.alt = "Fotografía del equipo";
    elemento.style.width = "100%";
    elemento.style.maxWidth = "500px";
    elemento.style.height = "auto";
    elemento.style.borderRadius = "8px";

    vista.appendChild(elemento);

    estado.textContent =
      tipo +
      ": fotografía cargada correctamente. La identificación automática todavía no está disponible.";

  } catch (error) {

    estado.textContent = error.message;
    evento.target.value = "";
  }
}


/* =========================================================
   BUSCAR DOCUMENTACION OFICIAL
   ========================================================= */

function buscarManualMotor() {

  const marca =
    document.getElementById("documentoMarca").value.trim();

  const modelo =
    document.getElementById("documentoModelo").value.trim();

  const tarjeta =
    document.getElementById("documentoTarjeta").value.trim();

  const estado =
    document.getElementById("estadoBusquedaManual");

  const resultado =
    asistenciaMotores.buscarDocumentacion(
      marca,
      modelo,
      tarjeta
    );

  if (!resultado) return;

  estado.textContent =
    "Búsqueda preparada. Dominio priorizado: " +
    resultado.dominio +
    ". Comprueba que cada documento corresponda al equipo y tarjeta exactos.";
}


/* =========================================================
   BUSQUEDA GENERAL
   ========================================================= */

function buscarManualGeneralMotor() {

  const marca =
    document.getElementById("documentoMarca").value.trim();

  const modelo =
    document.getElementById("documentoModelo").value.trim();

  const tarjeta =
    document.getElementById("documentoTarjeta").value.trim();

  const estado =
    document.getElementById("estadoBusquedaManual");

  if (!marca || !modelo) {

    alert("Ingresa fabricante y modelo exacto.");
    return;
  }

  asistenciaMotores.buscarEnTodaLaWeb(
    marca,
    modelo,
    tarjeta
  );

  estado.textContent =
    "Búsqueda general abierta. Los resultados deben verificarse antes de utilizarlos.";
}


/* =========================================================
   CONSULTAR ASISTENCIA
   ========================================================= */

function consultarProgramacionMotor() {

  const id =
    document.getElementById("motorAsistencia").value;

  const resultado =
    document.getElementById("resultadoAsistenciaMotor");

  if (!id) {

    resultado.textContent =
      "Selecciona primero un motor.";

    return;
  }

  const motor =
    MotoresPortones.consultarMotor(id);

  if (!motor) {

    resultado.textContent =
      "No se encontró el motor seleccionado.";

    return;
  }

  const consulta =
    MotoresPortones.asistenciaProgramacion(motor);

  const enlace =
    validarEnlaceManual(motor.manual);

  resultado.innerHTML = `

    <b>
      ${escaparMotor(motor.marca)}
      ${escaparMotor(motor.modelo)}
    </b>

    <br><br>

    Tarjeta electrónica:
    ${escaparMotor(motor.tarjeta)}

    <br><br>

    ${escaparMotor(consulta.mensaje)}

    ${enlace ? `
      <br><br>
      <a href="${escaparMotor(enlace)}"
         target="_blank"
         rel="noopener noreferrer">
        Abrir documentación registrada
      </a>
    ` : ""}

    <br><br>

    <small>
      No se mostrarán secuencias de programación hasta
      comprobar la documentación técnica del equipo,
      la tarjeta electrónica y su versión.
    </small>

  `;
}


/* =========================================================
   INICIALIZACION
   ========================================================= */

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    iniciarModuloMotores,
    { once: true }
  );

} else {

  iniciarModuloMotores();
}


"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   EXPORTACION DE INFORMES Y RESPALDOS
   VERSION 5.2.0
   ========================================================= */

(function () {

  const VERSION = "5.2.0";

  const CLAVES = [
    "electricpro_proyectos",
    "electricpro_instalacion_actual",
    "electricpro_tableros",
    "electricpro_circuitos",
    "electricpro_materiales",
    "electricpro_automatismos",
    "electricpro_motores"
  ];

  /* =====================================================
     UTILIDADES
     ===================================================== */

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

  function leerAlmacenamiento(clave) {
    try {
      const valor = localStorage.getItem(clave);
      return valor === null ? null : JSON.parse(valor);
    } catch (error) {
      console.warn("No se pudo leer " + clave, error);
      return null;
    }
  }

  function leerAlmacenamientoParaRespaldo(clave) {
    let valor;

    try {
      valor = localStorage.getItem(clave);
    } catch (error) {
      throw new Error(
        "No se pudo acceder a la sección " + clave +
        ". No se puede leer para evitar omitir datos."
      );
    }

    if (valor === null) return null;

    try {
      return JSON.parse(valor);
    } catch (error) {
      throw new Error(
        "Los datos de la sección " + clave +
        " no se pueden interpretar. " +
        "No modifiques ni borres esos datos antes de revisarlos."
      );
    }
  }

  function obtenerArray(datos, propiedades) {
    if (Array.isArray(datos)) return datos;

    if (!datos || typeof datos !== "object") return [];

    for (const propiedad of propiedades) {
      if (Array.isArray(datos[propiedad])) {
        return datos[propiedad];
      }
    }

    return [];
  }

  function tieneId(lista, id) {
    return Array.isArray(lista) &&
      lista.some(item => String(item) === String(id));
  }

  function moneda(valor) {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0
    }).format(Number(valor) || 0);
  }

  function fechaActual() {
    return new Date().toLocaleDateString("es-CL");
  }

  /* =====================================================
     IDENTIDAD DEL INFORME (CONFIGURACION LOCAL)
     ===================================================== */

  const CLAVE_IDENTIDAD = "electricpro_informe_identidad_v1";
  const MAX_LOGO_BYTES = 2 * 1024 * 1024;
  const TIPOS_LOGO = ["image/png", "image/jpeg"];
  const POSICIONES_LOGO = ["arriba", "abajo", "izquierda", "derecha", "marca-agua"];

  function leerIdentidad() {
    const valor = leerAlmacenamiento(CLAVE_IDENTIDAD);
    if (!valor || typeof valor !== "object") {
      return { logo: "", posicion: "arriba" };
    }
    return {
      logo: typeof valor.logo === "string" ? valor.logo : "",
      posicion: POSICIONES_LOGO.includes(valor.posicion) ? valor.posicion : "arriba"
    };
  }

  function guardarIdentidad(identidad) {
    const segura = {
      logo: typeof identidad.logo === "string" ? identidad.logo : "",
      posicion: POSICIONES_LOGO.includes(identidad.posicion) ? identidad.posicion : "arriba"
    };
    try {
      localStorage.setItem(CLAVE_IDENTIDAD, JSON.stringify(segura));
      return true;
    } catch (error) {
      console.error("No se pudo guardar la identidad del informe:", error);
      alert("No se pudo guardar el logotipo. Puede que el almacenamiento esté lleno.");
      return false;
    }
  }

  function actualizarPosicionLogo(posicion) {
    if (!POSICIONES_LOGO.includes(posicion)) return false;
    const identidad = leerIdentidad();
    identidad.posicion = posicion;
    return guardarIdentidad(identidad);
  }

  function cargarLogo(archivo) {
    if (!archivo) return Promise.resolve(false);
    if (!TIPOS_LOGO.includes(archivo.type)) {
      alert("Formato no admitido. Selecciona una imagen PNG o JPG/JPEG.");
      return Promise.resolve(false);
    }
    if (archivo.size > MAX_LOGO_BYTES) {
      alert("El logotipo supera el máximo permitido de 2 MB.");
      return Promise.resolve(false);
    }

    return new Promise(resolve => {
      const lector = new FileReader();
      lector.onerror = () => {
        alert("No se pudo leer el archivo del logotipo.");
        resolve(false);
      };
      lector.onload = () => {
        const imagen = new Image();
        imagen.onerror = () => {
          alert("El archivo no contiene una imagen válida.");
          resolve(false);
        };
        imagen.onload = () => {
          if (!imagen.naturalWidth || !imagen.naturalHeight ||
              imagen.naturalWidth > 4000 || imagen.naturalHeight > 4000) {
            alert("La imagen debe tener dimensiones válidas y no superar 4000 × 4000 píxeles.");
            resolve(false);
            return;
          }
          const identidad = leerIdentidad();
          identidad.logo = String(lector.result);
          resolve(guardarIdentidad(identidad));
        };
        imagen.src = String(lector.result);
      };
      lector.readAsDataURL(archivo);
    });
  }

  function eliminarLogo() {
    const identidad = leerIdentidad();
    identidad.logo = "";
    return guardarIdentidad(identidad);
  }

  function htmlLogoInforme() {
    const identidad = leerIdentidad();
    if (!identidad.logo || !/^data:image\/(png|jpeg);base64,[a-z0-9+/=]+$/i.test(identidad.logo)) {
      return "";
    }
    return '<img class="logo-informe ' + escapar(identidad.posicion) +
      '" src="' + escapar(identidad.logo) + '" alt="Logotipo del usuario">';
  }

  function inicializarConfiguracionInforme() {
    const selector = document.getElementById("posicionLogoInforme");
    const archivo = document.getElementById("archivoLogoInforme");
    const estado = document.getElementById("estadoLogoInforme");
    const quitar = document.getElementById("quitarLogoInforme");
    if (!selector || !archivo || !estado || !quitar) return;

    const identidad = leerIdentidad();
    selector.value = identidad.posicion;
    estado.textContent = identidad.logo ? "Logotipo guardado en este dispositivo." : "Sin logotipo; el informe se mantiene neutral.";
    selector.addEventListener("change", () => {
      if (actualizarPosicionLogo(selector.value)) {
        estado.textContent = "Ubicación guardada.";
      }
    });
    archivo.addEventListener("change", async () => {
      const ok = await cargarLogo(archivo.files && archivo.files[0]);
      if (ok) estado.textContent = "Logotipo cargado y guardado en este dispositivo.";
      archivo.value = "";
    });
    quitar.addEventListener("click", () => {
      if (eliminarLogo()) estado.textContent = "Logotipo eliminado. El informe vuelve al diseño neutral.";
    });
  }

  /* =====================================================
     RESPALDO GENERAL
     ===================================================== */

  function obtenerDatos() {
    const datos = {};

    CLAVES.forEach(clave => {
      datos[clave] = leerAlmacenamientoParaRespaldo(clave);
    });

    datos.aplicacion = "Camilo ElectricPro RIC";
    datos.fechaRespaldo = new Date().toISOString();
    datos.versionExportador = VERSION;

    return datos;
  }

  /* =====================================================
     PROYECTOS
     ===================================================== */

  function obtenerProyectos() {
    const datos = leerAlmacenamiento("electricpro_proyectos");

    return obtenerArray(datos, ["proyectos"]);
  }

  function obtenerProyecto() {
    const datos = leerAlmacenamiento("electricpro_proyectos");

    if (!datos) return null;

    if (Array.isArray(datos)) {
      return datos[0] || null;
    }

    if (typeof datos !== "object") return null;

    const proyectos = obtenerArray(datos, ["proyectos"]);

    if (!proyectos.length) return null;

    const activo =
      datos.proyectoActivo ??
      datos.proyectoActivoId ??
      datos.proyectoSeleccionado ??
      datos.activo;

    if (activo && typeof activo === "object") {
      return proyectos.find(p => p.id === activo.id) ||
        activo;
    }

    if (activo !== undefined && activo !== null) {
      const encontrado = proyectos.find(
        p => String(p.id) === String(activo)
      );

      if (encontrado) return encontrado;
    }

    return proyectos[0] || null;
  }

  /* =====================================================
     TABLEROS
     ===================================================== */

  function obtenerTodosTableros() {
    const datos = leerAlmacenamiento("electricpro_tableros");

    return obtenerArray(datos, ["tableros"]);
  }

  function obtenerTableros() {
    const tableros = obtenerTodosTableros();
    const proyecto = obtenerProyecto();

    if (!proyecto) return tableros;

    const ids = proyecto.tablerosIds;

    if (Array.isArray(ids)) {
      return tableros.filter(tablero =>
        tieneId(ids, tablero.id)
      );
    }

    const asociados = tableros.filter(tablero =>
      String(tablero.proyectoId || tablero.idProyecto || "") ===
      String(proyecto.id)
    );

    return asociados.length ? asociados : tableros;
  }

  /* =====================================================
     CIRCUITOS
     ===================================================== */

  function obtenerTodosCircuitos() {
    const datos = leerAlmacenamiento("electricpro_circuitos");

    return obtenerArray(datos, ["circuitos"]);
  }

  function obtenerCircuitos() {
    const circuitos = obtenerTodosCircuitos();
    const proyecto = obtenerProyecto();

    if (!proyecto) return circuitos;

    const tableros = obtenerTableros();
    const idsTableros = tableros.map(t => String(t.id));

    const asociados = circuitos.filter(circuito => {
      const proyectoId =
        circuito.proyectoId || circuito.idProyecto;

      const tableroId =
        circuito.tableroId || circuito.idTablero;

      if (proyectoId &&
          String(proyectoId) === String(proyecto.id)) {
        return true;
      }

      if (tableroId && idsTableros.length) {
        return idsTableros.includes(String(tableroId));
      }

      return false;
    });

    return asociados.length ? asociados : circuitos;
  }

  /* =====================================================
     MATERIALES
     ===================================================== */

  function obtenerListasMateriales() {
    const datos = leerAlmacenamiento("electricpro_materiales");

    return obtenerArray(datos, ["listas"]);
  }

  function obtenerMateriales() {
    const datos = leerAlmacenamiento("electricpro_materiales");

    if (!datos) return [];

    if (Array.isArray(datos)) return datos;

    const listas = obtenerArray(datos, ["listas"]);
    const proyecto = obtenerProyecto();

    if (!listas.length) return [];

    if (proyecto &&
        Array.isArray(proyecto.listasMaterialesIds)) {

      const vinculadas = listas.filter(lista =>
        tieneId(proyecto.listasMaterialesIds, lista.id)
      );

      return vinculadas.flatMap(lista =>
        (Array.isArray(lista.materiales)
          ? lista.materiales
          : []).map(material => ({
            ...material,
            nombreLista: lista.nombre || lista.nombreLista || ""
          }))
      );
    }

    const activa = listas.find(lista =>
      String(lista.id) === String(datos.listaActiva)
    );

    if (activa && Array.isArray(activa.materiales)) {
      return activa.materiales;
    }

    return [];
  }

  /* =====================================================
     INFORME: MATERIALES
     ===================================================== */

  function totalMateriales(materiales) {
    return materiales.reduce((total, material) => {
      return total +
        (Number(material.cantidad) || 0) *
        (Number(material.precio) || 0);
    }, 0);
  }

  function tablaMateriales(materiales) {
    if (!materiales.length) {
      return "<p>No hay materiales registrados o vinculados al proyecto.</p>";
    }

    const grupos = new Map();
    materiales.forEach(material => {
      const nombreLista = material.nombreLista || "Lista actual";
      if (!grupos.has(nombreLista)) grupos.set(nombreLista, []);
      grupos.get(nombreLista).push(material);
    });

    const filas = [];
    grupos.forEach((items, nombreLista) => {
      let subtotalLista = 0;
      items.forEach(material => {
        const cantidad = Number(material.cantidad) || 0;
        const precio = Number(material.precio) || 0;
        const subtotal = cantidad * precio;
        subtotalLista += subtotal;

        filas.push(`
          <tr>
            <td>${escapar(material.nombre || "")}</td>
            <td>${escapar(material.detalle || "")}</td>
            <td>${escapar(nombreLista)}</td>
            <td>${escapar(cantidad)}</td>
            <td>${escapar(material.unidad || "")}</td>
            <td>${moneda(precio)}</td>
            <td>${moneda(subtotal)}</td>
          </tr>
        `);
      });

      if (grupos.size > 1) {
        filas.push(`
          <tr class="subtotal-lista">
            <th colspan="6">Subtotal — ${escapar(nombreLista)}</th>
            <th>${moneda(subtotalLista)}</th>
          </tr>
        `);
      }
    });

    return `
      <table>
        <thead>
          <tr>
            <th>Material</th>
            <th>Detalle</th>
            <th>Lista</th>
            <th>Cantidad</th>
            <th>Unidad</th>
            <th>Precio unitario</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>${filas.join("")}</tbody>
      </table>

      <h3>Total de materiales:
        ${moneda(totalMateriales(materiales))}
      </h3>
    `;
  }

  /* =====================================================
     INFORME: TABLEROS
     ===================================================== */

  function tablaTableros(tableros) {
    if (!tableros.length) {
      return "<p>No hay tableros registrados.</p>";
    }

    return `
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Sistema</th>
            <th>Modo</th>
          </tr>
        </thead>
        <tbody>
          ${tableros.map(tablero => `
            <tr>
              <td>${escapar(tablero.nombre || tablero.tipo || "Tablero")}</td>
              <td>${escapar(tablero.tipo || "")}</td>
              <td>${escapar(tablero.sistema || "")}</td>
              <td>${escapar(tablero.modo || "")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  /* =====================================================
     INFORME: CIRCUITOS
     ===================================================== */

  function tablaCircuitos(circuitos) {
    if (!circuitos.length) {
      return "<p>No hay circuitos registrados.</p>";
    }

    return `
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Potencia (W)</th>
            <th>Corriente (A)</th>
          </tr>
        </thead>
        <tbody>
          ${circuitos.map(circuito => `
            <tr>
              <td>${escapar(circuito.nombre || circuito.descripcion || "Circuito")}</td>
              <td>${escapar(circuito.tipo || "")}</td>
              <td>${escapar(circuito.potencia || "")}</td>
              <td>${escapar(circuito.corriente || "")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  /* =====================================================
     CONSTRUCCION DEL INFORME
     ===================================================== */

  function construirInforme() {
    const proyecto = obtenerProyecto();
    const materiales = obtenerMateriales();
    const tableros = obtenerTableros();
    const circuitos = obtenerCircuitos();

    const fecha = fechaActual();

    const nombre = proyecto && proyecto.nombre
      ? proyecto.nombre
      : "Proyecto sin seleccionar";

    const informacionProyecto = proyecto ? `
      <p><strong>Cliente:</strong>
        ${escapar(proyecto.cliente || "No indicado")}
      </p>

      <p><strong>Ubicación:</strong>
        ${escapar(proyecto.ubicacion || "No indicada")}
      </p>

      <p><strong>Tipo:</strong>
        ${escapar(proyecto.tipo || "No indicado")}
      </p>

      <p><strong>Estado:</strong>
        ${escapar(proyecto.estado || "No indicado")}
      </p>

      <p><strong>Descripción:</strong>
        ${escapar(proyecto.descripcion || "Sin descripción")}
      </p>
    ` : `
      <p>No existe un proyecto registrado para este informe.</p>
    `;

    return `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<title>Informe - ${escapar(nombre)}</title>

<style>
  body {
    font-family: Arial, sans-serif;
    color: #222;
    margin: 28px;
    line-height: 1.5;
  }

  h1, h2, h3 {
    color: #17365d;
  }

  h1 {
    border-bottom: 3px solid #17365d;
    padding-bottom: 10px;
  }

  section {
    margin: 25px 0;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
    font-size: 11px;
  }

  th, td {
    border: 1px solid #aaa;
    padding: 7px;
    text-align: left;
    overflow-wrap: anywhere;
  }

  th {
    background: #e8edf4;
  }

  tr.subtotal-lista th {
    background: #f2f2f2;
  }

  .logo-informe {
    position: fixed;
    z-index: 0;
    object-fit: contain;
    max-width: 38mm;
    max-height: 24mm;
    pointer-events: none;
  }
  .logo-informe.arriba {
    position: relative;
    display: block;
    top: auto; left: auto;
    transform: none;
    margin: 0 auto 16px;
  }
  body:has(.logo-informe.izquierda) {
    margin-left: 38mm;
  }
  body:has(.logo-informe.derecha) {
    margin-right: 38mm;
  }
  .logo-informe.abajo {
    bottom: 8mm; left: 50%; transform: translateX(-50%);
  }
  .logo-informe.izquierda {
    left: 5mm; top: 50%; transform: translateY(-50%);
    max-width: 20mm; max-height: 35mm;
  }
  .logo-informe.derecha {
    right: 5mm; top: 50%; transform: translateY(-50%);
    max-width: 20mm; max-height: 35mm;
  }
  .logo-informe.marca-agua {
    top: 50%; left: 50%; transform: translate(-50%, -50%);
    width: 110mm; height: 110mm; max-width: 65vw; max-height: 65vh;
    opacity: .10;
  }
  .nota {
    background: #f2f2f2;
    padding: 12px;
    border-left: 4px solid #777;
  }

  .acciones {
    margin-bottom: 20px;
  }

  button {
    padding: 12px 18px;
    margin-right: 8px;
    cursor: pointer;
  }

  footer {
    margin-top: 35px;
    border-top: 1px solid #aaa;
    padding-top: 10px;
    font-size: 12px;
  }

  @media print {
    body {
      margin: 12mm;
    }

    /* Mantener espacio reservado para los logotipos laterales al imprimir.
       La regla general de body en impresión no debe anular estos márgenes. */
    body:has(.logo-informe.izquierda) {
      margin-left: 38mm;
    }
    body:has(.logo-informe.derecha) {
      margin-right: 38mm;
    }

    .acciones {
      display: none;
    }

    thead {
      display: table-header-group;
    }

    tr {
      page-break-inside: avoid;
    }
  }
</style>
</head>

<body>

${htmlLogoInforme()}

<div class="acciones">
  <button onclick="window.print()">
    Imprimir o guardar como PDF
  </button>

  <button onclick="window.close()">
    Cerrar informe
  </button>
</div>

<h1>Informe técnico de instalación eléctrica</h1>

<h2>Antecedentes del trabajo</h2>

<p><strong>Cliente:</strong> ${escapar(proyecto && proyecto.cliente ? proyecto.cliente : "No indicado")}</p>
<p><strong>Proyecto:</strong> ${escapar(nombre)}</p>
<p><strong>Trabajo realizado / alcance:</strong> ${escapar(proyecto && proyecto.descripcion ? proyecto.descripcion : "No especificado")}</p>
<p><strong>Fecha de emisión:</strong> ${escapar(fecha)}</p>

<section>
  <h2>1. Identificación del proyecto</h2>
  ${informacionProyecto}
</section>

<section>
  <h2>2. Tableros eléctricos</h2>
  ${tablaTableros(tableros)}
</section>

<section>
  <h2>3. Circuitos eléctricos</h2>
  ${tablaCircuitos(circuitos)}
</section>

<section>
  <h2>4. Lista de materiales</h2>
  ${tablaMateriales(materiales)}
</section>

<section>
  <h2>5. Alcance y verificaciones técnicas</h2>

  <div class="nota">
    Este informe recopila los datos disponibles en Camilo
    ElectricPro RIC.

    No constituye por sí solo una certificación SEC,
    memoria de cálculo validada ni declaración de
    cumplimiento normativo.

    Los datos faltantes deberán completarse y verificarse
    por el profesional responsable.

    Las protecciones, conductores, canalizaciones,
    puesta a tierra, caída de tensión y demás condiciones
    de diseño deben comprobarse conforme a la normativa
    aplicable y a las condiciones reales de la instalación.
  </div>
</section>

<footer>
  <p>Documento generado: ${escapar(fecha)}</p>
</footer>

</body>
</html>
    `;
  }

  /* =====================================================
     EXPORTAR INFORME PDF
     ===================================================== */

  function exportarPDF() {
    const ventana = window.open("", "_blank");

    if (!ventana) {
      alert(
        "El navegador bloqueó la ventana. " +
        "Permite las ventanas emergentes e inténtalo nuevamente."
      );
      return false;
    }

    ventana.document.open();
    ventana.document.write(construirInforme());
    ventana.document.close();

    return true;
  }

  /* =====================================================
     DESCARGAR ARCHIVOS
     ===================================================== */

  function descargarArchivo(contenido, nombre, tipo) {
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

  function exportarRespaldoJSON() {
    try {
      const datos = obtenerDatos();
      const contenido = JSON.stringify(datos, null, 2);

      if (!contenido || !JSON.parse(contenido)) {
        throw new Error("No fue posible verificar el contenido del respaldo.");
      }

      descargarArchivo(
        contenido,
        "respaldo-camilo-electricpro-ric.json",
        "application/json"
      );

      return true;

    } catch (error) {
      console.error("No se pudo generar el respaldo completo:", error);
      alert(
        "No se generó el respaldo. " +
        error.message +
        " Revisa la sección indicada y vuelve a intentarlo."
      );
      return false;
    }
  }

  /* =====================================================
     EXPORTAR MATERIALES CSV
     ===================================================== */

  function protegerCSV(valor) {
    let texto = String(valor ?? "");

    if (/^[=+\-@\t\r]/.test(texto)) {
      texto = "'" + texto;
    }

    return '"' + texto.replace(/"/g, '""') + '"';
  }

  function exportarMaterialesCSV() {
    const materiales = obtenerMateriales();

    if (!materiales.length) {
      alert("No hay materiales para exportar.");
      return false;
    }

    const encabezado = [
      "Material",
      "Detalle",
      "Lista",
      "Cantidad",
      "Unidad",
      "Precio unitario",
      "Subtotal"
    ];

    const filas = materiales.map(material => {
      const cantidad = Number(material.cantidad) || 0;
      const precio = Number(material.precio) || 0;

      return [
        material.nombre,
        material.detalle || "",
        material.nombreLista || "",
        cantidad,
        material.unidad || "",
        precio,
        cantidad * precio
      ];
    });

    const csv = [encabezado, ...filas]
      .map(fila =>
        fila.map(protegerCSV).join(";")
      )
      .join("\r\n");

    descargarArchivo(
      "\uFEFF" + csv,
      "materiales-camilo-electricpro.csv",
      "text/csv;charset=utf-8"
    );

    return true;
  }

  /* =====================================================
     VALIDAR Y RESTAURAR RESPALDO
     ===================================================== */

  function validarRespaldo(datos) {
    if (!datos || typeof datos !== "object" ||
        Array.isArray(datos)) {
      throw new Error("La estructura del respaldo no es válida.");
    }

    if (!datos.versionExportador) {
      throw new Error(
        "El archivo no corresponde a un respaldo de ElectricPro."
      );
    }

    const contieneClave = CLAVES.some(clave =>
      Object.prototype.hasOwnProperty.call(datos, clave)
    );

    if (!contieneClave) {
      throw new Error("El respaldo no contiene datos reconocibles.");
    }

    CLAVES.forEach(clave => {
      if (!Object.prototype.hasOwnProperty.call(datos, clave)) {
        return;
      }

      const valor = datos[clave];

      if (valor !== null &&
          typeof valor !== "object") {
        throw new Error(
          "La sección " + clave + " tiene un formato incorrecto."
        );
      }
    });

    return true;
  }

  function restaurarRespaldo(archivo) {
    if (!archivo) return false;

    const lector = new FileReader();

    lector.onload = function () {
      let datos;

      try {
        datos = JSON.parse(lector.result);
        validarRespaldo(datos);
      } catch (error) {
        alert("Respaldo no válido: " + error.message);
        return;
      }

      const confirmar = confirm(
        "ATENCIÓN: esta operación reemplazará los datos " +
        "locales de las secciones incluidas en el respaldo. " +
        "Se recomienda descargar un respaldo actual antes " +
        "de continuar. ¿Deseas restaurar?"
      );

      if (!confirmar) return;

      const estadoAnterior = {};
      const clavesAfectadas = CLAVES.filter(clave =>
        Object.prototype.hasOwnProperty.call(datos, clave)
      );

      // Solo se respaldan las secciones que se reemplazarán. La copia
      // debe completarse antes de modificar cualquiera de ellas.
      try {
        clavesAfectadas.forEach(clave => {
          estadoAnterior[clave] = localStorage.getItem(clave);
        });
      } catch (error) {
        alert(
          "No se inició la restauración porque no fue posible " +
          "leer de forma segura todas las secciones afectadas. " +
          "No se modificó ninguna sección. " + error.message
        );
        return;
      }

      try {
        clavesAfectadas.forEach(clave => {
          if (datos[clave] === null) {
            localStorage.removeItem(clave);
          } else {
            localStorage.setItem(
              clave,
              JSON.stringify(datos[clave])
            );
          }
        });

        alert(
          "Respaldo restaurado correctamente. " +
          "Recarga la aplicación para actualizar los módulos."
        );

      } catch (error) {
        const erroresRecuperacion = [];

        // Recuperar cada clave de forma independiente: un fallo puntual
        // no debe impedir intentar recuperar las demás secciones.
        clavesAfectadas.forEach(clave => {
          try {
            const anterior = estadoAnterior[clave];

            if (anterior === null) {
              localStorage.removeItem(clave);
            } else {
              localStorage.setItem(clave, anterior);
            }
          } catch (errorRestauracion) {
            erroresRecuperacion.push(clave);
            console.error(
              "Error al recuperar la sección " + clave + ":",
              errorRestauracion
            );
          }
        });

        alert(
          "No se pudo completar la restauración. " +
          (erroresRecuperacion.length
            ? "ATENCIÓN: no se pudieron recuperar estas secciones: " +
              erroresRecuperacion.join(", ") +
              ". No cierres ni recargues la aplicación y solicita asistencia. "
            : "Se recuperaron los datos anteriores. ") +
          error.message
        );
      }
    };

    lector.onerror = function () {
      alert("No se pudo leer el archivo de respaldo.");
    };

    lector.readAsText(archivo);

    return true;
  }

  /* =====================================================
     API PUBLICA
     ===================================================== */

  window.ExportarElectricPro = {
    version: VERSION,

    obtenerDatos,
    obtenerProyecto,
    obtenerMateriales,
    obtenerTableros,
    obtenerCircuitos,

    construirInforme,
    exportarPDF,
    cargarLogo,
    eliminarLogo,
    actualizarPosicionLogo,
    inicializarConfiguracionInforme,
    exportarRespaldoJSON,
    exportarMaterialesCSV,
    restaurarRespaldo
  };

  /* Compatibilidad con nombres anteriores */

  window.ExportarElectroPro =
    window.ExportarElectricPro;

  window.exportarInformePDF = exportarPDF;
  window.exportarRespaldoJSON = exportarRespaldoJSON;

})();

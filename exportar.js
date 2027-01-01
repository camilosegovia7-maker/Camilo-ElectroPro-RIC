
"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   EXPORTACION DE INFORMES Y RESPALDOS
   VERSION 5.3.0
   ========================================================= */

(function () {

  const VERSION = "5.3.0";
  const LOGO_STORAGE_KEY = "electricpro_identidad_pdf";
  const POSICIONES_LOGO = ["arriba", "abajo", "izquierda", "derecha", "marca-agua"];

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

  function esDataUrlLogoValida(valor) {
    return typeof valor === "string" && /^data:image\/(png|jpeg);base64,[a-z0-9+/]+=*$/i.test(valor);
  }

  function normalizarConfiguracionLogo(configuracion) {
    const origen = configuracion && typeof configuracion === "object" ? configuracion : {};
    return { logo: esDataUrlLogoValida(origen.logo) ? origen.logo : "", posicion: POSICIONES_LOGO.includes(origen.posicion) ? origen.posicion : "arriba" };
  }

  function obtenerConfiguracionLogo() {
    try { const valor = localStorage.getItem(LOGO_STORAGE_KEY); return normalizarConfiguracionLogo(valor ? JSON.parse(valor) : null); }
    catch (error) { console.warn("No se pudo leer la identidad del informe:", error); return { logo: "", posicion: "arriba" }; }
  }

  function guardarConfiguracionLogo(configuracion) {
    const normalizada = normalizarConfiguracionLogo(configuracion);
    try { localStorage.setItem(LOGO_STORAGE_KEY, JSON.stringify(normalizada)); return true; }
    catch (error) { console.error("No se pudo guardar la identidad del informe:", error); return false; }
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

    const filas = materiales.map(material => {
      const cantidad = Number(material.cantidad) || 0;
      const precio = Number(material.precio) || 0;

      return `
        <tr>
          <td>${escapar(material.nombre || "")}</td>
          <td>${escapar(material.detalle || "")}</td>
          <td>${escapar(material.nombreLista || "")}</td>
          <td>${escapar(cantidad)}</td>
          <td>${escapar(material.unidad || "")}</td>
          <td>${moneda(precio)}</td>
          <td>${moneda(cantidad * precio)}</td>
        </tr>
      `;
    }).join("");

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
        <tbody>${filas}</tbody>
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
    const configuracionLogo = obtenerConfiguracionLogo();
    const logoHTML = configuracionLogo.logo
      ? '<img id="logoInforme" class="logo logo-' + configuracionLogo.posicion + '" src="' + escapar(configuracionLogo.logo) + '" alt="Logotipo del usuario">'
      : "";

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
  body { font-family: Arial, sans-serif; color: #222; margin: 28px; line-height: 1.5; }
  .logo { object-fit: contain; max-width: 48mm; max-height: 28mm; }
  .logo-arriba { display: block; margin: 0 auto 18px; }
  .logo-abajo { position: fixed; bottom: 5mm; left: 50%; transform: translateX(-50%); }
  .logo-izquierda, .logo-derecha { position: fixed; top: 50%; width: 22mm; max-height: 48mm; transform: translateY(-50%); }
  .logo-izquierda { left: 2mm; } .logo-derecha { right: 2mm; }
  .logo-marca-agua { position: fixed; z-index: 0; left: 50%; top: 50%; width: 125mm; max-width: 72vw; max-height: 72vh; opacity: .10; transform: translate(-50%, -50%); }
  .contenido-informe { position: relative; z-index: 1; }
  .configuracion-logo { display: flex; flex-wrap: wrap; align-items: end; gap: 10px; padding: 12px; margin: 0 0 18px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; }
  .configuracion-logo label { display: block; color: #334155; font-size: 12px; font-weight: 600; }
  .configuracion-logo input, .configuracion-logo select { display: block; max-width: 260px; margin-top: 5px; padding: 7px; }
  .estado-logo { width: 100%; margin: 0; color: #475569; font-size: 12px; }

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

<div class="acciones configuracion-logo" id="configuracionLogo">
  <label for="logoArchivo">Logotipo (PNG o JPG/JPEG, máximo 2 MB)
    <input id="logoArchivo" type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg">
  </label>
  <label for="posicionLogo">Ubicación en el informe
    <select id="posicionLogo">
      <option value="arriba" ${configuracionLogo.posicion === "arriba" ? "selected" : ""}>Arriba</option>
      <option value="abajo" ${configuracionLogo.posicion === "abajo" ? "selected" : ""}>Abajo</option>
      <option value="izquierda" ${configuracionLogo.posicion === "izquierda" ? "selected" : ""}>Izquierda</option>
      <option value="derecha" ${configuracionLogo.posicion === "derecha" ? "selected" : ""}>Derecha</option>
      <option value="marca-agua" ${configuracionLogo.posicion === "marca-agua" ? "selected" : ""}>Marca de agua centrada</option>
    </select>
  </label>
  <button type="button" id="quitarLogo">Quitar logotipo</button>
  <p class="estado-logo" id="estadoLogo">La identidad se guarda localmente en este dispositivo y perfil de aplicación.</p>
  <button onclick="window.print()">
    Imprimir o guardar como PDF
  </button>

  <button onclick="window.close()">
    Cerrar informe
  </button>
</div>

${logoHTML}

<div class="contenido-informe">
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
</div>

<script>
(function () {
  const archivo = document.getElementById("logoArchivo");
  const posicion = document.getElementById("posicionLogo");
  const quitar = document.getElementById("quitarLogo");
  const estado = document.getElementById("estadoLogo");
  function cargar() {
    try { const c = JSON.parse(localStorage.getItem("electricpro_identidad_pdf") || "{}"); return { logo: typeof c.logo === "string" && /^data:image\/(png|jpeg);base64,[a-z0-9+/]+=*$/i.test(c.logo) ? c.logo : "", posicion: ["arriba","abajo","izquierda","derecha","marca-agua"].includes(c.posicion) ? c.posicion : "arriba" }; }
    catch (_) { return { logo: "", posicion: "arriba" }; }
  }
  function guardar(logo) {
    const c = { logo: logo || "", posicion: posicion.value };
    try {
      localStorage.setItem("electricpro_identidad_pdf", JSON.stringify(c));
      let img = document.getElementById("logoInforme");
      if (c.logo) {
        if (!img) { img = document.createElement("img"); img.id = "logoInforme"; img.alt = "Logotipo del usuario"; document.querySelector(".contenido-informe").prepend(img); }
        img.src = c.logo; img.className = "logo logo-" + c.posicion;
      } else if (img) { img.remove(); }
      estado.textContent = c.logo ? "Logotipo guardado en este dispositivo." : "Sin logotipo: se mantiene el informe neutral.";
      return true;
    } catch (_) { estado.textContent = "No se pudo guardar. Prueba con una imagen más pequeña."; return false; }
  }
  posicion.addEventListener("change", function () { guardar(cargar().logo); });
  archivo.addEventListener("change", function () {
    const f = archivo.files && archivo.files[0]; if (!f) return;
    if (!["image/png","image/jpeg"].includes(f.type) || f.size > 2 * 1024 * 1024) { estado.textContent = "Formato no admitido o archivo superior a 2 MB. Usa PNG o JPG/JPEG."; archivo.value = ""; return; }
    const lector = new FileReader();
    lector.onload = function () { if (typeof lector.result !== "string" || !/^data:image\/(png|jpeg);base64,[a-z0-9+/]+=*$/i.test(lector.result)) { estado.textContent = "No se pudo validar la imagen."; return; } guardar(lector.result); };
    lector.onerror = function () { estado.textContent = "No se pudo leer la imagen seleccionada."; };
    lector.readAsDataURL(f);
  });
  quitar.addEventListener("click", function () { archivo.value = ""; guardar(""); });
  const inicial = cargar(); posicion.value = inicial.posicion;
  const img = document.getElementById("logoInforme"); if (img && inicial.logo) img.className = "logo logo-" + inicial.posicion;
})();
</script>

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
    esDataUrlLogoValida,
    normalizarConfiguracionLogo,
    obtenerConfiguracionLogo,
    guardarConfiguracionLogo,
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

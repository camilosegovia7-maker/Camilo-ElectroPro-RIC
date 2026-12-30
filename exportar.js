

"use strict";

/* =========================================================
   CAMILO ELECTRICPRO RIC
   EXPORTACION DE INFORMES Y RESPALDOS
   VERSION 5.0.0
   ========================================================= */

(function () {

  const VERSION = "5.0.0";

  const CLAVES = [
    "electricpro_proyectos",
    "electricpro_instalacion_actual",
    "electricpro_tableros",
    "electricpro_circuitos",
    "electricpro_materiales",
    "electricpro_automatismos",
    "electricpro_motores"
  ];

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

  function obtenerDatos() {
    const datos = {};

    CLAVES.forEach(clave => {
      datos[clave] = leerAlmacenamiento(clave);
    });

    datos.fechaRespaldo = new Date().toISOString();
    datos.versionExportador = VERSION;

    return datos;
  }

  function obtenerProyecto() {
    const api = window.ProyectosElectricPro;

    if (api && typeof api.obtenerActivo === "function") {
      return api.obtenerActivo();
    }

    const datos = leerAlmacenamiento("electricpro_proyectos");

    if (!datos) return null;

    if (Array.isArray(datos)) return datos[0] || null;

    if (Array.isArray(datos.proyectos)) {
      return datos.proyectos.find(
        p => p.id === datos.proyectoActivo
      ) || datos.proyectos[0] || null;
    }

    return null;
  }

  function obtenerMateriales() {
    const datos = leerAlmacenamiento("electricpro_materiales");

    if (!datos) return [];

    if (Array.isArray(datos)) return datos;

    const lista = Array.isArray(datos.listas)
      ? datos.listas.find(l => l.id === datos.listaActiva)
      : null;

    return lista && Array.isArray(lista.materiales)
      ? lista.materiales
      : [];
  }

  function obtenerTableros() {
    const datos = leerAlmacenamiento("electricpro_tableros");

    if (!datos) return [];

    if (Array.isArray(datos)) return datos;

    return Array.isArray(datos.tableros)
      ? datos.tableros
      : [];
  }

  function obtenerCircuitos() {
    const datos = leerAlmacenamiento("electricpro_circuitos");

    if (!datos) return [];

    if (Array.isArray(datos)) return datos;

    return Array.isArray(datos.circuitos)
      ? datos.circuitos
      : [];
  }

  function moneda(valor) {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0
    }).format(Number(valor) || 0);
  }

  function totalMateriales(materiales) {
    return materiales.reduce((total, material) => {
      return total +
        (Number(material.cantidad) || 0) *
        (Number(material.precio) || 0);
    }, 0);
  }

  function tablaMateriales(materiales) {
    if (!materiales.length) {
      return "<p>No hay materiales registrados en la lista activa.</p>";
    }

    const filas = materiales.map(material => {
      const cantidad = Number(material.cantidad) || 0;
      const precio = Number(material.precio) || 0;

      return `
        <tr>
          <td>${escapar(material.nombre)}</td>
          <td>${escapar(material.detalle || "")}</td>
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
            <th>Cantidad</th>
            <th>Unidad</th>
            <th>Precio unitario</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
      <h3>Total de materiales: ${moneda(totalMateriales(materiales))}</h3>
    `;
  }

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

  function construirInforme() {
    const proyecto = obtenerProyecto();
    const materiales = obtenerMateriales();
    const tableros = obtenerTableros();
    const circuitos = obtenerCircuitos();

    const fecha = new Date().toLocaleDateString("es-CL");

    const nombre = proyecto
      ? proyecto.nombre
      : "Proyecto sin seleccionar";

    const informacionProyecto = proyecto ? `
      <p><strong>Cliente:</strong> ${escapar(proyecto.cliente || "No indicado")}</p>
      <p><strong>Ubicación:</strong> ${escapar(proyecto.ubicacion || "No indicada")}</p>
      <p><strong>Tipo:</strong> ${escapar(proyecto.tipo || "No indicado")}</p>
      <p><strong>Estado:</strong> ${escapar(proyecto.estado || "No indicado")}</p>
      <p><strong>Descripción:</strong> ${escapar(proyecto.descripcion || "Sin descripción")}</p>
    ` : `
      <p>No existe un proyecto seleccionado para este informe.</p>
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
    page-break-inside: avoid;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
    font-size: 12px;
  }

  th, td {
    border: 1px solid #aaa;
    padding: 7px;
    text-align: left;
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

  @media print {
    body { margin: 12mm; }
    .acciones { display: none; }
    section { page-break-inside: avoid; }
  }
</style>
</head>

<body>

<div class="acciones">
  <button onclick="window.print()">Imprimir o guardar como PDF</button>
  <button onclick="window.close()">Cerrar informe</button>
</div>

<h1>Camilo ElectricPro RIC</h1>

<h2>Informe técnico del proyecto</h2>

<p><strong>Proyecto:</strong> ${escapar(nombre)}</p>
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
    Este informe recopila los datos disponibles en la aplicación.
    No constituye por sí solo una certificación SEC, memoria de
    cálculo validada ni declaración de cumplimiento normativo.

    Las secciones que no contengan información registrada deberán
    completarse y verificarse por el profesional responsable.
    Las protecciones, conductores, canalizaciones, puesta a tierra,
    caída de tensión y demás condiciones de diseño deben comprobarse
    conforme a la normativa aplicable y a las condiciones reales
    de la instalación.
  </div>
</section>

<footer>
  <p>Camilo ElectricPro RIC — Versión ${VERSION}</p>
</footer>

</body>
</html>
    `;
  }

  function exportarPDF() {
    const ventana = window.open("", "_blank");

    if (!ventana) {
      alert("El navegador bloqueó la ventana. Permite las ventanas emergentes e inténtalo nuevamente.");
      return false;
    }

    ventana.document.open();
    ventana.document.write(construirInforme());
    ventana.document.close();

    return true;
  }

  function exportarRespaldoJSON() {
    const datos = obtenerDatos();

    descargarArchivo(
      JSON.stringify(datos, null, 2),
      "respaldo-camilo-electricpro-ric.json",
      "application/json"
    );

    return true;
  }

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

  function exportarMaterialesCSV() {
    const materiales = obtenerMateriales();

    if (!materiales.length) {
      alert("No hay materiales para exportar.");
      return false;
    }

    const encabezado = [
      "Material",
      "Detalle",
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
        cantidad,
        material.unidad || "",
        precio,
        cantidad * precio
      ];
    });

    const csv = [encabezado, ...filas]
      .map(fila => fila.map(valor =>
        '"' + String(valor ?? "").replace(/"/g, '""') + '"'
      ).join(";"))
      .join("\n");

    descargarArchivo(
      "\uFEFF" + csv,
      "materiales-camilo-electricpro.csv",
      "text/csv;charset=utf-8"
    );

    return true;
  }

  function restaurarRespaldo(archivo) {
    if (!archivo) return false;

    const lector = new FileReader();

    lector.onload = function () {
      try {
        const datos = JSON.parse(lector.result);

        if (!datos || typeof datos !== "object" ||
            !datos.versionExportador) {
          throw new Error("El archivo no es un respaldo válido de ElectricPro.");
        }

        const confirmar = confirm(
          "Esta operación reemplazará los datos locales de las secciones incluidas en el respaldo. ¿Deseas continuar?"
        );

        if (!confirmar) return;

        CLAVES.forEach(clave => {
          if (Object.prototype.hasOwnProperty.call(datos, clave)) {
            if (datos[clave] === null) {
              localStorage.removeItem(clave);
            } else {
              localStorage.setItem(
                clave,
                JSON.stringify(datos[clave])
              );
            }
          }
        });

        alert("Respaldo restaurado. Recarga la aplicación para actualizar los módulos.");
      } catch (error) {
        alert("No se pudo restaurar el respaldo: " + error.message);
      }
    };

    lector.onerror = function () {
      alert("No se pudo leer el archivo de respaldo.");
    };

    lector.readAsText(archivo);
    return true;
  }

  window.ExportarElectricPro = {
    version: VERSION,
    obtenerDatos,
    construirInforme,
    exportarPDF,
    exportarRespaldoJSON,
    exportarMaterialesCSV,
    restaurarRespaldo
  };

  // Compatibilidad con nombres anteriores.
  window.ExportarElectroPro = window.ExportarElectricPro;
  window.exportarInformePDF = exportarPDF;
  window.exportarRespaldoJSON = exportarRespaldoJSON;

})();

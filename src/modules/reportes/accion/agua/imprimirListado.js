const escapeHTML = (value) => {
  return String(value ?? '-').replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char],
  );
};

const ESTADOS = {
  ACTIVO: 'activo',
  PASIVO: 'pasivo',
  ANULADO: 'anulado',
};

const generarListadoHTML = ({
  acciones,
  tipo_servicio = 'AGUA',
  calle = 'Todas',
  tarifa = 'Todas',
  estado = 'Todos',
}) => {
  const fecha = new Date().toLocaleDateString('es-BO');

  const logoURL = new URL('/logo.png', window.location.origin).href;

  const filas = acciones
    .map((accion) => {
      const estadoTexto = String(accion.estado || 'SIN ESTADO').toUpperCase();

      const estadoClase = ESTADOS[estadoTexto] || 'sin-estado';

      return `
        <tr>
          <td class="codigo">
            ${escapeHTML(accion.codigo_interno)}
          </td>

          <td class="center">
            ${escapeHTML(accion.ci_socio)}
          </td>

          <td>
            ${escapeHTML(accion.nombre_socio || 'Sin socio')}
          </td>

          <td>
            ${escapeHTML(accion.nombre_tarifa || 'Sin tarifa')}
          </td>

          <td>
            ${escapeHTML(accion.nombre_calle || 'Sin calle')}
          </td>

          <td class="center">
            <span class="estado ${estadoClase}">
              ${escapeHTML(estadoTexto)}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');

  return `
    <!DOCTYPE html>
    <html lang="es">

      <head>
        <meta charset="UTF-8" />

        <title>
          Listado de acciones de ${escapeHTML(tipo_servicio)}
        </title>

        <style>

          * {
            box-sizing: border-box;
          }

          html, body {
            margin: 0;
            padding: 0;
            font-family: Arial, Helvetica, sans-serif;
            background: #f1f5f9;
            color: #111827;
          }

          body {
            padding: 24px;
          }

          /* CONTENEDOR PRINCIPAL */

          .documento {
            width: 100%;
            max-width: 297mm;
            margin: 0 auto;
            padding: 12mm;
            background: #ffffff;
            border: 1px solid #d1d5db;
          }

          /* ENCABEZADO INSTITUCIONAL */

          .header {
            display: flex;
            align-items: center;
            gap: 15px;
          }

          .logo {
            width: 65px;
            height: 65px;
            object-fit: contain;
          }

          .empresa {
            flex: 1;
          }

          .empresa h1,
          .empresa h2 {
            margin: 0;
            font-size: 16px;
            font-weight: 700;
            line-height: 1.4;
          }

          .empresa p {
            margin: 5px 0 0;
            font-size: 11px;
            color: #64748b;
          }

          .fecha {
            text-align: right;
            font-size: 11px;
          }

          .fecha-label {
            display: block;
            margin-bottom: 5px;
            color: #64748b;
            font-size: 10px;
            font-weight: 700;
          }

          .divider {
            margin: 18px 0;
            border: 0;
            border-top: 2px solid #047857;
          }

          /* TITULO */

          .titulo {
            margin: 15px 0 20px;
            text-align: center;
            font-size: 17px;
            font-weight: 700;
            color: #065f46;
          }

          /* FILTROS DEL REPORTE */

          .filtros {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            margin-bottom: 20px;
          }

          .filtro {
            padding: 10px 12px;
            border: 1px solid #e2e8f0;
            border-radius: 5px;
            background: #f8fafc;
            overflow-wrap: anywhere;
          }

          .filtro-label {
            display: block;
            margin-bottom: 5px;
            font-size: 10px;
            color: #64748b;
          }

          .filtro-value {
            font-size: 12px;
            font-weight: 700;
          }

          /* TABLA */

          .table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            font-size: 10px;
          }

          .table thead {
            background: #047857;
            color: #ffffff;
          }

          .table th {
            padding: 10px 7px;
            text-align: left;
            font-size: 10px;
            font-weight: 700;
            border: 1px solid #047857;
            overflow-wrap: anywhere;
          }

          .table td {
            padding: 9px 7px;
            border: 1px solid #e2e8f0;
            vertical-align: middle;
            overflow-wrap: anywhere;
          }

          .table tbody tr:nth-child(even) {
            background: #f8fafc;
          }

          .codigo {
            text-align: center;
            font-weight: 700;
            color: #047857;
          }

          .center {
            text-align: center;
          }

          /* ANCHO DE COLUMNAS */

          .table th:nth-child(1) {
            width: 10%;
          }

          .table th:nth-child(2) {
            width: 13%;
          }

          .table th:nth-child(3) {
            width: 28%;
          }

          .table th:nth-child(4) {
            width: 16%;
          }

          .table th:nth-child(5) {
            width: 21%;
          }

          .table th:nth-child(6) {
            width: 12%;
          }

          /* ESTADOS */

          .estado {
            display: inline-block;
            padding: 4px 7px;
            border-radius: 4px;
            font-size: 9px;
            font-weight: 700;
          }

          .activo {
            background: #ecfdf5;
            color: #047857;
            border: 1px solid #a7f3d0;
          }

          .pasivo {
            background: #fffbeb;
            color: #b45309;
            border: 1px solid #fde68a;
          }

          .anulado {
            background: #fef2f2;
            color: #b91c1c;
            border: 1px solid #fecaca;
          }

          .sin-estado {
            background: #f8fafc;
            color: #64748b;
            border: 1px solid #e2e8f0;
          }

          /* RESUMEN FINAL */

          .resumen {
            display: flex;
            justify-content: flex-end;
            margin-top: 20px;
            padding-top: 12px;
            border-top: 1px solid #cbd5e1;
            font-size: 12px;
            font-weight: 700;
          }

          .footer {
            margin-top: 25px;
            text-align: center;
            font-size: 9px;
            color: #64748b;
          }

          /* BOTON DE IMPRESION */

          .acciones {
            display: flex;
            justify-content: flex-end;
            width: 100%;
            max-width: 297mm;
            margin: 0 auto 15px;
          }

          .print-button {
            padding: 12px 20px;
            border: none;
            border-radius: 8px;
            background: #047857;
            color: #ffffff;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
          }

          .print-button:hover {
            background: #065f46;
          }

          /* CONFIGURACION DE LA HOJA */

          @page {
            size: A4 landscape;
            margin: 12mm;
          }

          /* CONFIGURACION DE IMPRESION */

          @media print {

            html, body {
              margin: 0;
              padding: 0;
              background: #ffffff;
            }

            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            .no-print {
              display: none !important;
            }

            .documento {
              width: 100%;
              max-width: none;
              margin: 0;
              padding: 0;
              border: none;
            }

            /* REPETIR CABECERA EN CADA HOJA */

            .table thead {
              display: table-header-group;
            }

            .table tbody {
              display: table-row-group;
            }

            /* EVITAR CORTAR UNA FILA */

            .table tr {
              break-inside: avoid;
              page-break-inside: avoid;
            }

            /* PERMITIR QUE LA TABLA OCUPE VARIAS HOJAS */

            .table {
              break-inside: auto;
              page-break-inside: auto;
            }

            /* EVITAR DIVIDIR ESTAS SECCIONES */

            .header,
            .filtros,
            .resumen,
            .footer {
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .titulo {
              break-after: avoid;
            }

          }

        </style>
      </head>

      <body>

        <div class="acciones no-print">
          <button
            type="button"
            class="print-button"
            onclick="window.print()"
          >
            Imprimir / Guardar PDF
          </button>
        </div>

        <main class="documento">

          <!-- ENCABEZADO -->

          <header class="header">

            <img
              src="${escapeHTML(logoURL)}"
              alt="Logo"
              class="logo"
              onerror="this.style.visibility='hidden'"
            />

            <div class="empresa">
              <h1>COMITÉ DE AGUA POTABLE</h1>
              <h2>HUAYLLANI OESTE</h2>

              <p>SISTEMA DE GESTIÓN DE ACCIONES</p>
            </div>

            <div class="fecha">
              <span class="fecha-label">
                FECHA DE EMISIÓN
              </span>

              <strong>${escapeHTML(fecha)}</strong>
            </div>

          </header>

          <hr class="divider" />

          <!-- TITULO -->

          <h2 class="titulo">
            LISTADO DE ACCIONES DE ${escapeHTML(tipo_servicio)}
          </h2>

          <!-- FILTROS -->

          <section class="filtros">

            <div class="filtro">
              <span class="filtro-label">CALLE</span>
              <span class="filtro-value">
                ${escapeHTML(calle)}
              </span>
            </div>

            <div class="filtro">
              <span class="filtro-label">TARIFA</span>
              <span class="filtro-value">
                ${escapeHTML(tarifa)}
              </span>
            </div>

            <div class="filtro">
              <span class="filtro-label">ESTADO</span>
              <span class="filtro-value">
                ${escapeHTML(estado)}
              </span>
            </div>

            <div class="filtro">
              <span class="filtro-label">TOTAL ACCIONES</span>
              <span class="filtro-value">
                ${acciones.length}
              </span>
            </div>

          </section>

          <!-- TABLA DE ACCIONES -->

          <table class="table">

            <thead>
              <tr>
                <th>CÓDIGO</th>
                <th>CÉDULA DE IDENTIDAD</th>
                <th>SOCIO</th>
                <th>TARIFA</th>
                <th>CALLE</th>
                <th>ESTADO</th>
              </tr>
            </thead>

            <tbody>
              ${filas}
            </tbody>

          </table>

          <!-- TOTAL -->

          <div class="resumen">
            TOTAL DE ACCIONES: ${acciones.length}
          </div>


        </main>

      </body>

    </html>
  `;
};

export const imprimirListado = (data, ventanaExistente = null) => {
  if (!Array.isArray(data?.acciones) || !data.acciones.length) {
    throw new Error('No existen acciones para generar el listado');
  }

  const html = generarListadoHTML(data);

  const ventana =
    ventanaExistente || window.open('', '_blank', 'width=1200,height=900');

  if (!ventana || ventana.closed) {
    throw new Error('El navegador bloqueó o cerró la ventana emergente');
  }

  ventana.opener = null;

  ventana.document.open();
  ventana.document.write(html);
  ventana.document.close();
};

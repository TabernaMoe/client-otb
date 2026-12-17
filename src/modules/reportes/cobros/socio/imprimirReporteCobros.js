// PROTEGER CONTENIDO HTML
const escapeHTML = (valor) => {
  return String(valor ?? '-')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

// FORMATEAR MONEDA
const formatMoneda = (monto) => {
  return new Intl.NumberFormat('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(monto));
};

// FORMATEAR FECHA Y HORA
const formatFecha = (fecha) => {
  if (!fecha) return '-';

  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleString('es-BO', {
    timeZone: 'America/La_Paz',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

// FORMATEAR FECHA SIN CONVERSIÓN HORARIA
const formatFechaFiltro = (fecha) => {
  if (!fecha) return '-';

  const [year, month, day] = fecha.split('-');

  return `${day}/${month}/${year}`;
};

// ESTILOS DE ESTADOS
const getClaseEstado = (estado) => {
  const estados = {
    PENDIENTE: 'estado-pendiente',
    PAGADO: 'estado-pagado',
    PARCIAL: 'estado-parcial',
    ANULADO: 'estado-anulado',
  };

  return estados[estado] || 'estado-default';
};

// GENERAR CONTENIDO HTML
export const generarReporteCobrosHTML = ({
  cobros = [],
  calle = 'Todas',
  tipo_cobro = 'Todos',
  tipo_accion = 'Todos',
  estado = 'Todos',
  fecha_inicio,
  fecha_final,
  socio_id = null,
  socio = null,
}) => {
  const totalRegistros = cobros.length;

  const totalCentavos = cobros.reduce((total, cobro) => {
    const monto = Number(cobro.monto_pagar);

    if (
      cobro.monto_pagar == null ||
      cobro.monto_pagar === '' ||
      !Number.isFinite(monto)
    ) {
      throw new Error('Existe un cobro con importe inválido');
    }

    return total + Math.round(monto * 100);
  }, 0);

  const totalMonto = totalCentavos / 100;

  const fechaGeneracion = formatFecha(new Date());

  const nombreSocio = socio || (socio_id != null ? `ID: ${socio_id}` : 'Todos');

  const logoUrl = new URL('/logo.png', window.location.origin).href;

  const filas = cobros
    .map(
      (cobro) => `
        <tr>
          <td class="center codigo">
            ${escapeHTML(cobro.codigo_interno)}
          </td>

          <td class="center">
            ${escapeHTML(cobro.tipo_servicio)}
          </td>

          <td class="center">
            ${escapeHTML(cobro.ci_socio)}
          </td>

          <td>
            ${escapeHTML(cobro.nombre_socio)}
          </td>

          <td class="descripcion">
            ${escapeHTML(cobro.descripcion)}
          </td>

          <td class="monto">
            ${formatMoneda(cobro.monto_pagar)}
          </td>

          <td>
            ${escapeHTML(cobro.nombre_calle)}
          </td>

          <td class="center fecha">
            ${escapeHTML(formatFecha(cobro.fecha_emision))}
          </td>

          <td class="center">
            <span class="estado ${getClaseEstado(cobro.estado)}">
              ${escapeHTML(cobro.estado)}
            </span>
          </td>
        </tr>
      `,
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />

      <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
      />

      <title>Reporte de cobros por socio</title>

      <style>
        @page {
          size: A4 landscape;
          margin: 12mm;
        }

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 24px;
          background: #f1f5f9;
          color: #334155;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 11px;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .documento {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px;
          background: #ffffff;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
        }

        /* CABECERA INSTITUCIONAL */

        .cabecera {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding-bottom: 15px;
          border-bottom: 3px solid #047857;
        }

        .logo {
          width: 75px;
          height: 75px;
          object-fit: contain;
        }

        .institucion {
          flex: 1;
          text-align: center;
        }

        .institucion h1 {
          margin: 0;
          color: #065f46;
          font-size: 18px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .institucion h2 {
          margin: 4px 0;
          color: #065f46;
          font-size: 17px;
        }

        .institucion p {
          margin: 9px 0 0;
          color: #475569;
          font-size: 12px;
          font-weight: bold;
          letter-spacing: 1px;
        }

        .espacio-logo {
          width: 75px;
        }

        /* FILTROS */

        .filtros {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px 15px;
          margin: 16px 0;
          padding: 12px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          background: #f8fafc;
          break-inside: avoid;
        }

        .filtro {
          min-width: 0;
          overflow-wrap: anywhere;
          font-size: 10px;
          line-height: 1.5;
        }

        .filtro strong {
          color: #334155;
        }

        .periodo {
          color: #065f46;
          font-weight: bold;
        }

        /* RESUMEN */

        .resumen {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
          break-inside: avoid;
        }

        .resumen-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px;
          border: 1px solid #a7f3d0;
          border-radius: 6px;
          background: #f0fdf4;
        }

        .resumen-label {
          color: #475569;
          font-size: 11px;
          font-weight: bold;
        }

        .resumen-valor {
          color: #065f46;
          font-size: 18px;
          font-weight: 800;
        }

        /* TABLA */

        table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }

        thead {
          display: table-header-group;
        }

        th {
          padding: 10px 5px;
          border: 1px solid #047857;
          background: #065f46;
          color: #ffffff;
          font-size: 9px;
          font-weight: bold;
          text-align: center;
          vertical-align: middle;
          overflow-wrap: anywhere;
        }

        td {
          padding: 8px 6px;
          border: 1px solid #e2e8f0;
          font-size: 10px;
          line-height: 1.45;
          vertical-align: middle;
          white-space: normal;
          overflow-wrap: anywhere;
        }

        tbody tr:nth-child(even) {
          background: #f8fafc;
        }

        tr {
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .center {
          text-align: center;
        }

        .codigo {
          color: #065f46;
          font-weight: bold;
        }

        .descripcion {
          color: #475569;
          font-size: 9px;
        }

        .monto {
          color: #0f172a;
          font-weight: bold;
          text-align: right;
          font-variant-numeric: tabular-nums;
        }

        .fecha {
          color: #475569;
          font-size: 9px;
        }

        /* ANCHO DE COLUMNAS */

        col.codigo-col {
          width: 6%;
        }

        col.servicio-col {
          width: 11%;
        }

        col.ci-col {
          width: 9%;
        }

        col.socio-col {
          width: 15%;
        }

        col.descripcion-col {
          width: 22%;
        }

        col.monto-col {
          width: 9%;
        }

        col.calle-col {
          width: 10%;
        }

        col.fecha-col {
          width: 10%;
        }

        col.estado-col {
          width: 8%;
        }

        /* ESTADOS */

        .estado {
          display: inline-block;
          max-width: 100%;
          padding: 4px 5px;
          border-radius: 4px;
          font-size: 8px;
          font-weight: bold;
          line-height: 1.4;
        }

        .estado-pendiente {
          color: #92400e;
          background: #fef3c7;
        }

        .estado-pagado {
          color: #065f46;
          background: #d1fae5;
        }

        .estado-parcial {
          color: #1d4ed8;
          background: #dbeafe;
        }

        .estado-anulado {
          color: #b91c1c;
          background: #fee2e2;
        }

        .estado-default {
          color: #475569;
          background: #e2e8f0;
        }

        /* TOTAL GENERAL */

        .total-general {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 20px;
          padding: 14px;
          margin-top: 12px;
          border: 1px solid #a7f3d0;
          background: #f0fdf4;
          border-radius: 5px;
          break-inside: avoid;
        }

        .total-general span {
          color: #065f46;
          font-size: 12px;
          font-weight: bold;
        }

        .total-general strong {
          color: #065f46;
          font-size: 16px;
        }

        /* PIE DE DOCUMENTO */

        .footer {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin-top: 20px;
          padding-top: 10px;
          border-top: 1px solid #cbd5e1;
          color: #64748b;
          font-size: 9px;
          break-inside: avoid;
        }

        /* BOTONES DE IMPRESIÓN */

        .acciones {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          max-width: 1200px;
          margin: 0 auto 15px;
        }

        .btn {
          padding: 10px 18px;
          border: none;
          border-radius: 7px;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
        }

        .btn-imprimir {
          background: #059669;
          color: white;
        }

        .btn-imprimir:hover {
          background: #047857;
        }

        .btn-cerrar {
          background: #e2e8f0;
          color: #334155;
        }

        /* CONFIGURACIÓN DE IMPRESIÓN */

        @media print {
          body {
            padding: 0;
            background: white;
          }

          .documento {
            max-width: none;
            width: 100%;
            margin: 0;
            padding: 0;
            box-shadow: none;
          }

          .acciones {
            display: none !important;
          }

          thead {
            display: table-header-group;
          }
        }
      </style>
    </head>

    <body>

      <!-- BOTONES -->
      <div class="acciones">
        <button
          class="btn btn-cerrar"
          onclick="window.close()"
        >
          Cerrar
        </button>

        <button
          class="btn btn-imprimir"
          onclick="window.print()"
        >
          Imprimir / Guardar PDF
        </button>
      </div>

      <main class="documento">

        <!-- CABECERA -->
        <header class="cabecera">
          <img
            src="${escapeHTML(logoUrl)}"
            alt="Logo institucional"
            class="logo"
          />

          <div class="institucion">
            <h1>COMITÉ DE AGUA POTABLE</h1>
            <h2>HUAYLLANI OESTE</h2>
            <p>REPORTE DE COBROS POR SOCIO</p>
          </div>

          <div class="espacio-logo"></div>
        </header>

        <!-- FILTROS DEL REPORTE -->
        <section class="filtros">
          <div class="filtro">
            <strong>Fecha inicial:</strong>
            <span class="periodo">
              ${escapeHTML(formatFechaFiltro(fecha_inicio))}
            </span>
          </div>

          <div class="filtro">
            <strong>Fecha final:</strong>
            <span class="periodo">
              ${escapeHTML(formatFechaFiltro(fecha_final))}
            </span>
          </div>

          <div class="filtro">
            <strong>Socio:</strong>
            ${escapeHTML(nombreSocio)}
          </div>

          <div class="filtro">
            <strong>Calle:</strong>
            ${escapeHTML(calle)}
          </div>

          <div class="filtro">
            <strong>Tipo de cobro:</strong>
            ${escapeHTML(tipo_cobro)}
          </div>

          <div class="filtro">
            <strong>Tipo de acción:</strong>
            ${escapeHTML(tipo_accion)}
          </div>

          <div class="filtro">
            <strong>Estado:</strong>
            ${escapeHTML(estado)}
          </div>

          <div class="filtro">
            <strong>Fecha de generación:</strong>
            ${escapeHTML(fechaGeneracion)}
          </div>
        </section>

        <!-- RESUMEN -->
        <section class="resumen">
          <div class="resumen-item">
            <span class="resumen-label">
              TOTAL DE REGISTROS
            </span>

            <span class="resumen-valor">
              ${totalRegistros}
            </span>
          </div>

          <div class="resumen-item">
            <span class="resumen-label">
              IMPORTE TOTAL
            </span>

            <span class="resumen-valor">
              Bs ${formatMoneda(totalMonto)}
            </span>
          </div>
        </section>

        <!-- TABLA DE COBROS -->
        <table>
          <colgroup>
            <col class="codigo-col" />
            <col class="servicio-col" />
            <col class="ci-col" />
            <col class="socio-col" />
            <col class="descripcion-col" />
            <col class="monto-col" />
            <col class="calle-col" />
            <col class="fecha-col" />
            <col class="estado-col" />
          </colgroup>

          <thead>
            <tr>
              <th>CÓDIGO</th>
              <th>TIPO SERVICIO</th>
              <th>CÉDULA IDENTIDAD</th>
              <th>SOCIO</th>
              <th>DESCRIPCIÓN</th>
              <th>DEUDA (Bs)</th>
              <th>CALLE</th>
              <th>FECHA EMISIÓN</th>
              <th>ESTADO</th>
            </tr>
          </thead>

          <tbody>
            ${filas}
          </tbody>
        </table>

        <!-- TOTAL -->
        <div class="total-general">
          <span>IMPORTE TOTAL:</span>

          <strong>
            Bs ${formatMoneda(totalMonto)}
          </strong>
        </div>

        <!-- PIE DE DOCUMENTO -->
        <footer class="footer">
          <span>
            Comité de Agua Potable Huayllani Oeste
          </span>

          <span>
            Documento generado por el sistema de gestión
          </span>
        </footer>

      </main>
    </body>
    </html>
  `;
};

// ABRIR DOCUMENTO PARA IMPRIMIR
export const imprimirReporteCobros = (data, ventanaExistente = null) => {
  if (!Array.isArray(data?.cobros) || data.cobros.length === 0) {
    throw new Error('No existen cobros para generar el reporte');
  }

  if (!data.fecha_inicio || !data.fecha_final) {
    throw new Error('El rango de fechas es obligatorio');
  }

  if (data.fecha_inicio > data.fecha_final) {
    throw new Error('El rango de fechas no es válido');
  }

  const html = generarReporteCobrosHTML(data);

  const ventana =
    ventanaExistente || window.open('', '_blank', 'width=1200,height=900');

  if (!ventana || ventana.closed) {
    throw new Error('No se pudo abrir la ventana de impresión');
  }

  ventana.opener = null;

  ventana.document.open();
  ventana.document.write(html);
  ventana.document.close();

  ventana.focus();
};

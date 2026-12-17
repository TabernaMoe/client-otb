export const generarPreavisoHTML = (data) => {
  const {
    id,
    socio,
    codigo_interno,
    lectura_anterior,
    lectura_actual,
    consumo_m3,
    precio,
    mora,
    periodo,
    observacion,
  } = data;

  const formatoNumero = (valor, decimales = 2) => {
    const numero = Number(valor);

    return Number.isFinite(numero)
      ? numero.toFixed(decimales)
      : Number(0).toFixed(decimales);
  };

  const escaparHTML = (valor) =>
    String(valor ?? '-')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const numeroPreaviso = String(id ?? 0).padStart(6, '0');

  const total = Number(formatoNumero(precio)) + Number(formatoNumero(mora));

  return `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />

        <title>Preaviso ${escaparHTML(numeroPreaviso)}</title>

        <style>
          * {
            box-sizing: border-box;
          }

          html,
          body {
            margin: 0;
            padding: 0;
            font-family: Arial, Helvetica, sans-serif;
            background: #f1f5f9;
            color: #111827;
          }

          body {
            padding: 24px;
          }

          .preaviso {
            width: 140mm;
            min-height: 216mm;
            margin: 0 auto;
            padding: 12mm 10mm;
            background: #ffffff;
            border: 1px solid #d1d5db;
          }

          /*
          ==============================
          ENCABEZADO
          ==============================
          */

          .header {
            display: grid;
            grid-template-columns: 48px 1fr 90px;
            gap: 10px;
            align-items: start;
          }

          .logo-container {
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .logo {
            width: 44px;
            height: 44px;
            object-fit: contain;
          }

          .empresa h1 {
            margin: 0;
            font-size: 14px;
            line-height: 1.3;
            font-weight: 700;
          }

          .empresa h2 {
            margin: 2px 0 0;
            font-size: 14px;
            font-weight: 700;
          }

          .empresa p {
            margin: 5px 0 0;
            font-size: 10px;
            color: #64748b;
          }

          .preaviso-info {
            text-align: right;
          }

          .preaviso-info .label {
            font-size: 9px;
            font-weight: 700;
            color: #64748b;
            margin-bottom: 4px;
          }

          .preaviso-info .numero {
            font-size: 14px;
            font-weight: 700;
          }

          .divider {
            margin: 16px 0;
            border: 0;
            border-top: 1px solid #d1d5db;
          }

          /*
          ==============================
          DATOS DEL SOCIO
          ==============================
          */

          .section {
            margin-bottom: 18px;
          }

          .section-title {
            margin-bottom: 12px;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.3px;
          }

          .row {
            display: grid;
            grid-template-columns: 120px 1fr;
            margin-bottom: 10px;
            font-size: 10px;
          }

          .row .label {
            color: #64748b;
          }

          .row .value {
            font-weight: 700;
            overflow-wrap: anywhere;
          }

          /*
          ==============================
          PERIODO
          ==============================
          */

          .periodo-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px;
            margin-top: 15px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
          }

          .periodo-label {
            font-size: 10px;
            font-weight: 700;
            color: #64748b;
          }

          .periodo-value {
            font-size: 14px;
            font-weight: 700;
          }

          /*
          ==============================
          DETALLE DE CONSUMO
          ==============================
          */

          .consumo-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            border: 1px solid #d1d5db;
            border-radius: 4px;
            overflow: hidden;
          }

          .consumo-item {
            padding: 15px 6px;
            text-align: center;
            border-right: 1px solid #d1d5db;
          }

          .consumo-item:last-child {
            border-right: none;
            background: #f1f5f9;
          }

          .consumo-label {
            font-size: 9px;
            color: #64748b;
            margin-bottom: 10px;
          }

          .consumo-value {
            font-size: 20px;
            font-weight: 700;
          }

          .consumo-unit {
            margin-top: 4px;
            font-size: 9px;
            color: #64748b;
          }

          /*
          ==============================
          TABLA DE COBROS
          ==============================
          */

          .table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
          }

          .table thead {
            background: #f8fafc;
          }

          .table th {
            padding: 10px;
            text-align: left;
            font-size: 9px;
            font-weight: 700;
            color: #64748b;
            border-bottom: 1px solid #e5e7eb;
          }

          .table td {
            padding: 12px 10px;
            border-bottom: 1px solid #e5e7eb;
          }

          .table th:last-child,
          .table td:last-child {
            width: 110px;
            text-align: right;
            white-space: nowrap;
          }

          /*
          ==============================
          TOTAL A PAGAR
          ==============================
          */

          .total-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 22px;
            padding: 16px 12px;
            background: #f8fafc;
            border-top: 2px solid #111827;
            border-bottom: 1px solid #d1d5db;
          }

          .total-label {
            font-size: 12px;
            font-weight: 700;
          }

          .total {
            font-size: 24px;
            font-weight: 700;
          }

          /*
          ==============================
          OBSERVACIONES
          ==============================
          */

          .observacion {
            margin-top: 24px;
            padding: 12px;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
          }

          .observacion-title {
            margin-bottom: 8px;
            font-size: 10px;
            font-weight: 700;
          }

          .observacion-text {
            font-size: 10px;
            line-height: 1.6;
            color: #64748b;
            overflow-wrap: anywhere;
            white-space: pre-wrap;
          }

          /*
          ==============================
          PIE DEL DOCUMENTO
          ==============================
          */

          .footer {
            margin-top: 25px;
            text-align: center;
          }

          .footer-message {
            font-size: 10px;
            font-weight: 700;
            margin-bottom: 8px;
          }

          .footer-info {
            font-size: 9px;
            line-height: 1.7;
            color: #64748b;
          }

          /*
          ==============================
          BOTÓN IMPRIMIR
          ==============================
          */

          .acciones {
            width: 140mm;
            display: flex;
            justify-content: flex-end;
            margin: 0 auto 15px;
          }

          .print-button {
            padding: 10px 18px;
            border: none;
            border-radius: 8px;
            background: #047857;
            color: #ffffff;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
          }

          .print-button:hover {
            background: #065f46;
          }

          /*
          ==============================
          CONFIGURACIÓN DE IMPRESIÓN
          ==============================
          */

          @page {
            size: 140mm 216mm;
            margin: 0;
          }

          @media print {
            html,
            body {
              width: 140mm;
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

            .preaviso {
              width: 140mm;
              min-height: 216mm;
              margin: 0;
              border: none;
            }

            .section,
            .total-container,
            .observacion,
            .footer {
              break-inside: avoid;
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
            Imprimir preaviso
          </button>
        </div>

        <main class="preaviso">

          <!-- ENCABEZADO -->

          <header class="header">

            <div class="logo-container">
              <img
                src="/logo.png"
                alt="Logo"
                class="logo"
                onerror="this.style.display='none'"
              />
            </div>

            <div class="empresa">
              <h1>COMITÉ DE AGUA POTABLE</h1>
              <h2>HUAYLLANI OESTE</h2>
              <p>PREAVISO DE PAGO</p>
            </div>

          </header>

          <hr class="divider" />

          <!-- DATOS DEL SOCIO -->

          <section class="section">

            <div class="section-title">
              DATOS DEL SOCIO
            </div>

            <div class="row">
              <div class="label">Socio</div>
              <div class="value">
                ${escaparHTML(socio)}
              </div>
            </div>

            <div class="row">
              <div class="label">Acción</div>
              <div class="value">
                ${escaparHTML(codigo_interno)}
              </div>
            </div>

            <div class="periodo-container">
              <div class="periodo-label">
                PERIODO DE CONSUMO
              </div>

              <div class="periodo-value">
                ${escaparHTML(periodo)}
              </div>
            </div>

          </section>

          <hr class="divider" />

          <!-- DETALLE DE CONSUMO -->

          <section class="section">

            <div class="section-title">
              DETALLE DE CONSUMO
            </div>

            <div class="consumo-grid">

              <div class="consumo-item">
                <div class="consumo-label">
                  Lectura anterior
                </div>

                <div class="consumo-value">
                  ${formatoNumero(lectura_anterior, 0)}
                </div>

                <div class="consumo-unit">m³</div>
              </div>

              <div class="consumo-item">
                <div class="consumo-label">
                  Lectura actual
                </div>

                <div class="consumo-value">
                  ${formatoNumero(lectura_actual, 0)}
                </div>

                <div class="consumo-unit">m³</div>
              </div>

              <div class="consumo-item">
                <div class="consumo-label">
                  Consumo total
                </div>

                <div class="consumo-value">
                  ${formatoNumero(consumo_m3, 0)}
                </div>

                <div class="consumo-unit">m³</div>
              </div>

            </div>

          </section>

          <hr class="divider" />

          <!-- DETALLE DE COBRO -->

          <section class="section">

            <div class="section-title">
              DETALLE DE COBRO
            </div>

            <table class="table">

              <thead>
                <tr>
                  <th>Concepto</th>
                  <th>Importe</th>
                </tr>
              </thead>

              <tbody>

                <tr>
                  <td>Consumo de agua potable</td>
                  <td>${formatoNumero(precio)} Bs</td>
                </tr>

                <tr>
                  <td>Mora</td>
                  <td>${formatoNumero(mora)} Bs</td>
                </tr>

              </tbody>

            </table>

          </section>

          <!-- TOTAL A PAGAR -->

          <div class="total-container">

            <div class="total-label">
              TOTAL A PAGAR
            </div>

            <div class="total">
              ${formatoNumero(total)} Bs
            </div>

          </div>

          <!-- OBSERVACIONES -->

          <section class="observacion">

            <div class="observacion-title">
              OBSERVACIONES
            </div>

            <div class="observacion-text">${escaparHTML(
              observacion?.trim() || 'Sin observaciones',
            )}</div>

          </section>

          <!-- PIE DEL DOCUMENTO -->

          <footer class="footer">

            <div class="footer-message">
              ¡Gracias por cumplir con sus pagos!
            </div>

            <div class="footer-info">
              Este documento es un preaviso de pago.
              <br />
              No constituye un recibo ni acredita el pago
              del servicio de agua potable.
            </div>

          </footer>

        </main>

      </body>
    </html>
  `;
};

export const imprimirPreaviso = (data) => {
  const ventana = window.open('', '_blank', 'width=850,height=900');

  if (!ventana) {
    throw new Error('El navegador bloqueó la ventana emergente.');
  }

  const html = generarPreavisoHTML(data);

  ventana.document.open();
  ventana.document.write(html);
  ventana.document.close();
};

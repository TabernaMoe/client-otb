import ExcelJS from 'exceljs';

// COLORES DEL REPORTE
const COLORES = {
  principal: '065F46',
  secundario: '047857',
  claro: 'ECFDF5',
  blanco: 'FFFFFF',
  texto: '334155',
  borde: 'CBD5E1',
  alternado: 'F8FAFC',
};

// COLORES DE LOS ESTADOS
const ESTADOS = {
  PENDIENTE: {
    bg: 'FEF3C7',
    color: '92400E',
  },
  PAGADO: {
    bg: 'D1FAE5',
    color: '065F46',
  },
  PARCIAL: {
    bg: 'DBEAFE',
    color: '1D4ED8',
  },
  ANULADO: {
    bg: 'FEE2E2',
    color: 'B91C1C',
  },
};

const FORMATO_MONEDA = '"Bs" #,##0.00';

// FORMATEAR FECHAS DE LOS FILTROS
const formatFechaFiltro = (fecha) => {
  if (!fecha) return '-';

  const [year, month, day] = fecha.split('-');

  return `${day}/${month}/${year}`;
};

// CONVERTIR FECHA UTC A HORARIO BOLIVIANO
// CONSERVANDO EL TIPO FECHA EN EXCEL
const formatFechaExcel = (fecha) => {
  if (!fecha) return null;

  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const valores = Object.fromEntries(
    partes.map(({ type, value }) => [type, value]),
  );

  return new Date(
    Date.UTC(
      Number(valores.year),
      Number(valores.month) - 1,
      Number(valores.day),
      Number(valores.hour),
      Number(valores.minute),
      Number(valores.second),
    ),
  );
};

// GENERAR BORDES
const getBorder = (color = COLORES.borde) => ({
  top: {
    style: 'thin',
    color: { argb: `FF${color}` },
  },
  bottom: {
    style: 'thin',
    color: { argb: `FF${color}` },
  },
  left: {
    style: 'thin',
    color: { argb: `FF${color}` },
  },
  right: {
    style: 'thin',
    color: { argb: `FF${color}` },
  },
});

// GENERAR COLOR DE FONDO
const getFill = (color) => ({
  type: 'pattern',
  pattern: 'solid',
  fgColor: {
    argb: `FF${color}`,
  },
});

// GENERAR REPORTE EXCEL
export const imprimirReporteCobrosExcel = async ({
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
  // VALIDACIONES
  if (!Array.isArray(cobros) || cobros.length === 0) {
    throw new Error('No existen cobros para generar el reporte');
  }

  if (!fecha_inicio || !fecha_final) {
    throw new Error('El rango de fechas es obligatorio');
  }

  if (fecha_inicio > fecha_final) {
    throw new Error('El rango de fechas no es válido');
  }

  // CREAR LIBRO EXCEL
  const workbook = new ExcelJS.Workbook();

  workbook.creator = 'Comité de Agua Potable Huayllani Oeste';
  workbook.created = new Date();
  workbook.modified = new Date();

  workbook.calcProperties.fullCalcOnLoad = true;

  // CREAR HOJA
  const worksheet = workbook.addWorksheet('Reporte de cobros', {
    views: [
      {
        state: 'frozen',
        ySplit: 10,
        showGridLines: false,
      },
    ],

    pageSetup: {
      paperSize: 9,
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      horizontalCentered: true,

      margins: {
        left: 0.25,
        right: 0.25,
        top: 0.4,
        bottom: 0.4,
        header: 0.2,
        footer: 0.2,
      },
    },
  });

  // DEFINIR COLUMNAS
  worksheet.columns = [
    { key: 'codigo_interno', width: 12 },
    { key: 'tipo_servicio', width: 21 },
    { key: 'ci_socio', width: 17 },
    { key: 'nombre_socio', width: 35 },
    { key: 'descripcion', width: 48 },
    { key: 'monto_pagar', width: 17 },
    { key: 'nombre_calle', width: 23 },
    { key: 'fecha_emision', width: 23 },
    { key: 'estado', width: 17 },
  ];

  // CALCULAR TOTAL EN CENTAVOS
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

  const nombreSocio = socio || (socio_id != null ? `ID: ${socio_id}` : 'Todos');

  // ================================
  // CABECERA INSTITUCIONAL
  // ================================

  worksheet.mergeCells('A1:I1');
  worksheet.mergeCells('A2:I2');
  worksheet.mergeCells('A3:I3');

  worksheet.getCell('A1').value = 'COMITÉ DE AGUA POTABLE';

  worksheet.getCell('A2').value = 'HUAYLLANI OESTE';

  worksheet.getCell('A3').value = 'REPORTE DE COBROS POR SOCIO';

  for (let i = 1; i <= 3; i++) {
    const cell = worksheet.getCell(`A${i}`);

    cell.font = {
      name: 'Calibri',
      size: i === 3 ? 14 : 18,
      bold: true,
      color: {
        argb: `FF${COLORES.principal}`,
      },
    };

    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
    };

    cell.fill = getFill(COLORES.claro);

    worksheet.getRow(i).height = i === 3 ? 25 : 30;
  }

  worksheet.getRow(4).height = 10;

  // ================================
  // FILTROS DEL REPORTE
  // ================================

  const agregarFiltro = (rango, celda, texto) => {
    worksheet.mergeCells(rango);

    const cell = worksheet.getCell(celda);

    cell.value = texto;

    cell.font = {
      name: 'Calibri',
      size: 11,
      bold: true,
      color: {
        argb: `FF${COLORES.texto}`,
      },
    };

    cell.alignment = {
      horizontal: 'left',
      vertical: 'middle',
      wrapText: true,
      indent: 1,
    };

    cell.fill = getFill(COLORES.alternado);
    cell.border = getBorder();
  };

  agregarFiltro(
    'A5:C5',
    'A5',
    `Fecha inicial: ${formatFechaFiltro(fecha_inicio)}`,
  );

  agregarFiltro(
    'D5:F5',
    'D5',
    `Fecha final: ${formatFechaFiltro(fecha_final)}`,
  );

  agregarFiltro('G5:I5', 'G5', `Socio: ${nombreSocio}`);

  agregarFiltro('A6:C6', 'A6', `Calle: ${calle}`);

  agregarFiltro('D6:F6', 'D6', `Tipo de cobro: ${tipo_cobro}`);

  agregarFiltro('G6:I6', 'G6', `Tipo de acción: ${tipo_accion}`);

  agregarFiltro('A7:C7', 'A7', `Estado: ${estado}`);

  agregarFiltro(
    'D7:I7',
    'D7',
    `Fecha de generación: ${new Date().toLocaleString('es-BO', {
      timeZone: 'America/La_Paz',
      hour12: false,
    })}`,
  );

  worksheet.getRow(5).height = 34;
  worksheet.getRow(6).height = 30;
  worksheet.getRow(7).height = 25;

  // ================================
  // RESUMEN
  // ================================

  worksheet.mergeCells('A8:C8');
  worksheet.mergeCells('D8:F8');
  worksheet.mergeCells('G8:I8');

  worksheet.getCell('A8').value = `TOTAL DE REGISTROS: ${cobros.length}`;

  worksheet.getCell('D8').value = 'IMPORTE TOTAL:';

  worksheet.getCell('G8').value = totalMonto;
  worksheet.getCell('G8').numFmt = FORMATO_MONEDA;

  ['A8', 'D8', 'G8'].forEach((direccion) => {
    const cell = worksheet.getCell(direccion);

    cell.font = {
      name: 'Calibri',
      bold: true,
      size: 13,
      color: {
        argb: `FF${COLORES.principal}`,
      },
    };

    cell.fill = getFill(COLORES.claro);

    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    };

    cell.border = getBorder('A7F3D0');
  });

  worksheet.getRow(8).height = 32;
  worksheet.getRow(9).height = 10;

  // ================================
  // ENCABEZADOS DE LA TABLA
  // ================================

  const HEADER_ROW = 10;

  const encabezados = [
    'CÓDIGO',
    'TIPO SERVICIO',
    'CÉDULA IDENTIDAD',
    'SOCIO',
    'DESCRIPCIÓN',
    'DEUDA (Bs)',
    'CALLE',
    'FECHA EMISIÓN',
    'ESTADO',
  ];

  const headerRow = worksheet.getRow(HEADER_ROW);

  headerRow.values = encabezados;
  headerRow.height = 30;

  headerRow.eachCell((cell) => {
    cell.font = {
      name: 'Calibri',
      bold: true,
      size: 11,
      color: {
        argb: 'FFFFFFFF',
      },
    };

    cell.fill = getFill(COLORES.principal);

    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    };

    cell.border = getBorder(COLORES.secundario);
  });

  // ================================
  // REGISTROS
  // ================================

  cobros.forEach((cobro, index) => {
    const row = worksheet.addRow([
      String(cobro.codigo_interno ?? '-'),
      cobro.tipo_servicio ?? '-',
      String(cobro.ci_socio ?? '-'),
      cobro.nombre_socio ?? '-',
      cobro.descripcion ?? '-',
      Number(cobro.monto_pagar),
      cobro.nombre_calle ?? '-',
      formatFechaExcel(cobro.fecha_emision),
      cobro.estado ?? '-',
    ]);

    // ESTILOS GENERALES
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = {
        name: 'Calibri',
        size: 11,
        color: {
          argb: `FF${COLORES.texto}`,
        },
      };

      cell.fill = getFill(index % 2 === 0 ? COLORES.blanco : COLORES.alternado);

      cell.border = getBorder();

      cell.alignment = {
        vertical: 'middle',
        horizontal: [1, 2, 3, 8, 9].includes(colNumber) ? 'center' : 'left',
        wrapText: true,
      };
    });

    // CÓDIGO INTERNO
    row.getCell(1).numFmt = '@';

    row.getCell(1).font = {
      name: 'Calibri',
      bold: true,
      size: 11,
      color: {
        argb: `FF${COLORES.principal}`,
      },
    };

    // CÉDULA DE IDENTIDAD
    row.getCell(3).numFmt = '@';

    // MONTO NUMÉRICO
    row.getCell(6).numFmt = FORMATO_MONEDA;

    row.getCell(6).alignment = {
      horizontal: 'right',
      vertical: 'middle',
    };

    row.getCell(6).font = {
      name: 'Calibri',
      bold: true,
      size: 11,
      color: {
        argb: 'FF0F172A',
      },
    };

    // FECHA DE EMISIÓN
    row.getCell(8).numFmt = 'dd/mm/yyyy hh:mm';

    // ESTADO DEL COBRO
    const estiloEstado = ESTADOS[cobro.estado] || {
      bg: 'E2E8F0',
      color: '475569',
    };

    row.getCell(9).fill = getFill(estiloEstado.bg);

    row.getCell(9).font = {
      name: 'Calibri',
      bold: true,
      size: 10,
      color: {
        argb: `FF${estiloEstado.color}`,
      },
    };

    // CALCULAR ALTURA DE FILA APROXIMADA
    const lineasSocio = Math.ceil(String(cobro.nombre_socio ?? '').length / 30);

    const lineasDescripcion = Math.ceil(
      String(cobro.descripcion ?? '').length / 42,
    );

    const lineasCalle = Math.ceil(String(cobro.nombre_calle ?? '').length / 20);

    const lineasServicio = Math.ceil(
      String(cobro.tipo_servicio ?? '').length / 18,
    );

    const cantidadLineas = Math.max(
      1,
      lineasSocio,
      lineasDescripcion,
      lineasCalle,
      lineasServicio,
    );

    row.height = Math.min(409, Math.max(30, cantidadLineas * 16 + 12));
  });

  // ================================
  // TOTAL GENERAL
  // ================================

  const primeraFila = HEADER_ROW + 1;
  const ultimaFila = HEADER_ROW + cobros.length;
  const filaTotal = ultimaFila + 1;

  worksheet.mergeCells(`A${filaTotal}:E${filaTotal}`);
  worksheet.mergeCells(`G${filaTotal}:I${filaTotal}`);

  worksheet.getCell(`A${filaTotal}`).value = 'IMPORTE TOTAL GENERAL:';

  worksheet.getCell(`F${filaTotal}`).value = {
    formula: `SUM(F${primeraFila}:F${ultimaFila})`,
    result: totalMonto,
  };

  worksheet.getCell(`F${filaTotal}`).numFmt = FORMATO_MONEDA;

  worksheet.getCell(`G${filaTotal}`).value = `${cobros.length} registros`;

  const totalRow = worksheet.getRow(filaTotal);

  totalRow.height = 32;

  totalRow.eachCell({ includeEmpty: true }, (cell) => {
    cell.fill = getFill(COLORES.principal);

    cell.font = {
      name: 'Calibri',
      bold: true,
      size: 12,
      color: {
        argb: 'FFFFFFFF',
      },
    };

    cell.alignment = {
      vertical: 'middle',
      horizontal: 'center',
    };

    cell.border = getBorder(COLORES.secundario);
  });

  worksheet.getCell(`A${filaTotal}`).alignment = {
    horizontal: 'right',
    vertical: 'middle',
  };

  // ================================
  // FILTROS AUTOMÁTICOS
  // ================================

  worksheet.autoFilter = {
    from: {
      row: HEADER_ROW,
      column: 1,
    },
    to: {
      row: ultimaFila,
      column: 9,
    },
  };

  // ================================
  // CONFIGURACIÓN DE IMPRESIÓN
  // ================================

  worksheet.pageSetup.printArea = `A1:I${filaTotal}`;

  // REPETIR ENCABEZADOS EN CADA HOJA IMPRESA
  worksheet.pageSetup.printTitlesRow = '10:10';

  worksheet.headerFooter.oddFooter =
    '&LComité de Agua Potable Huayllani Oeste&R Página &P de &N';

  // ================================
  // GENERAR ARCHIVO EXCEL
  // ================================

  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;

  link.download = `reporte_cobros_${fecha_inicio}_${fecha_final}.xlsx`;

  document.body.appendChild(link);

  try {
    link.click();
  } finally {
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
};

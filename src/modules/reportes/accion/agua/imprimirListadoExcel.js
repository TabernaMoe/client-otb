import ExcelJS from 'exceljs';

const COLORES = {
  principal: '047857',
  texto: '334155',
  secundario: '64748B',
  borde: 'E2E8F0',
  blanco: 'FFFFFF',
  alternado: 'F8FAFC',
};

const ESTADOS = {
  ACTIVO: {
    fondo: 'ECFDF5',
    texto: '047857',
  },
  PASIVO: {
    fondo: 'FFFBEB',
    texto: 'B45309',
  },
  ANULADO: {
    fondo: 'FEF2F2',
    texto: 'B91C1C',
  },
};

const crearFondo = (color) => ({
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: `FF${color}` },
});

const crearBorde = (color = COLORES.borde) => ({
  top: {
    style: 'thin',
    color: { argb: `FF${color}` },
  },
  left: {
    style: 'thin',
    color: { argb: `FF${color}` },
  },
  bottom: {
    style: 'thin',
    color: { argb: `FF${color}` },
  },
  right: {
    style: 'thin',
    color: { argb: `FF${color}` },
  },
});

export const imprimirListadoExcel = async ({
  acciones,
  tipo_servicio = 'AGUA',
  calle = 'Todas',
  tarifa = 'Todas',
  estado = 'Todos',
}) => {
  if (!Array.isArray(acciones) || acciones.length === 0) {
    throw new Error('No existen acciones para generar el listado');
  }

  // VALIDAR LÍMITE DE FILAS DE EXCEL
  if (acciones.length > 1048576 - 7) {
    throw new Error('La cantidad de registros supera el límite de Excel');
  }

  // CREAR LIBRO
  const workbook = new ExcelJS.Workbook();

  workbook.creator = 'Comité de Agua Potable Huayllani Oeste';
  workbook.created = new Date();

  // CREAR HOJA
  const worksheet = workbook.addWorksheet('Listado de acciones', {
    views: [
      {
        state: 'frozen',
        ySplit: 7,
        showGridLines: false,
      },
    ],
    properties: {
      defaultRowHeight: 22,
    },
    pageSetup: {
      paperSize: 9,
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: {
        left: 0.3,
        right: 0.3,
        top: 0.5,
        bottom: 0.5,
        header: 0.2,
        footer: 0.2,
      },
    },
  });

  // ANCHO DE COLUMNAS
  worksheet.columns = [
    { key: 'codigo', width: 16 },
    { key: 'ci', width: 20 },
    { key: 'socio', width: 48 },
    { key: 'tarifa', width: 25 },
    { key: 'calle', width: 38 },
    { key: 'estado', width: 17 },
  ];

  // FORMATO DE FECHA
  const fecha = new Date().toLocaleDateString('es-BO');

  // ENCABEZADO INSTITUCIONAL
  worksheet.mergeCells('A1:F1');

  const empresa = worksheet.getCell('A1');

  empresa.value = 'COMITÉ DE AGUA POTABLE HUAYLLANI OESTE';

  empresa.font = {
    name: 'Arial',
    size: 16,
    bold: true,
    color: { argb: 'FF065F46' },
  };

  empresa.alignment = {
    horizontal: 'center',
    vertical: 'middle',
  };

  worksheet.getRow(1).height = 32;

  // TÍTULO DEL REPORTE
  worksheet.mergeCells('A2:F2');

  const titulo = worksheet.getCell('A2');

  titulo.value = `LISTADO DE ACCIONES DE ${tipo_servicio}`;

  titulo.font = {
    name: 'Arial',
    size: 14,
    bold: true,
    color: { argb: 'FF334155' },
  };

  titulo.alignment = {
    horizontal: 'center',
    vertical: 'middle',
  };

  worksheet.getRow(2).height = 28;

  // FECHA DE EMISIÓN
  worksheet.mergeCells('A3:F3');

  const fechaCell = worksheet.getCell('A3');

  fechaCell.value = `Fecha de emisión: ${fecha}`;

  fechaCell.font = {
    name: 'Arial',
    size: 10,
    color: { argb: 'FF64748B' },
  };

  fechaCell.alignment = {
    horizontal: 'center',
    vertical: 'middle',
  };

  // FILTROS APLICADOS
  worksheet.mergeCells('A5:B5');
  worksheet.mergeCells('C5:D5');
  worksheet.mergeCells('E5:F5');

  worksheet.getCell('A5').value = `CALLE: ${calle}`;
  worksheet.getCell('C5').value = `TARIFA: ${tarifa}`;
  worksheet.getCell('E5').value = `ESTADO: ${estado}`;

  ['A5', 'C5', 'E5'].forEach((referencia) => {
    const cell = worksheet.getCell(referencia);

    cell.font = {
      name: 'Arial',
      size: 10,
      bold: true,
      color: { argb: 'FF334155' },
    };

    cell.fill = crearFondo('F1F5F9');

    cell.alignment = {
      vertical: 'middle',
      horizontal: 'left',
      wrapText: true,
    };

    cell.border = crearBorde();
  });

  worksheet.getRow(5).height = 32;

  // TOTAL DE ACCIONES
  worksheet.mergeCells('A6:F6');

  const totalCell = worksheet.getCell('A6');

  totalCell.value = `TOTAL DE ACCIONES: ${acciones.length}`;

  totalCell.font = {
    name: 'Arial',
    size: 11,
    bold: true,
    color: { argb: 'FF047857' },
  };

  totalCell.alignment = {
    horizontal: 'right',
    vertical: 'middle',
  };

  worksheet.getRow(6).height = 25;

  // CABECERA DE LA TABLA
  const encabezado = worksheet.getRow(7);

  encabezado.values = [
    'CÓDIGO',
    'CÉDULA DE IDENTIDAD',
    'SOCIO',
    'TARIFA',
    'CALLE',
    'ESTADO',
  ];

  encabezado.height = 32;

  encabezado.eachCell((cell) => {
    cell.fill = crearFondo(COLORES.principal);

    cell.font = {
      name: 'Arial',
      size: 10,
      bold: true,
      color: { argb: 'FFFFFFFF' },
    };

    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    };

    cell.border = crearBorde(COLORES.principal);
  });

  // AGREGAR REGISTROS
  acciones.forEach((accion, index) => {
    const estadoTexto = String(accion.estado || 'SIN ESTADO')
      .trim()
      .toUpperCase();

    const row = worksheet.addRow([
      String(accion.codigo_interno ?? '-'),
      String(accion.ci_socio ?? '-'),
      accion.nombre_socio || 'Sin socio asignado',
      accion.nombre_tarifa || 'Sin tarifa',
      accion.nombre_calle || 'Sin calle',
      estadoTexto,
    ]);

    // ESTILO GENERAL DE LA FILA
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.font = {
        name: 'Arial',
        size: 10,
        color: { argb: 'FF334155' },
      };

      cell.alignment = {
        vertical: 'middle',
        wrapText: true,
      };

      cell.border = crearBorde();

      cell.fill = crearFondo(
        index % 2 === 0 ? COLORES.blanco : COLORES.alternado,
      );
    });

    // CÓDIGO INTERNO
    const codigoCell = row.getCell(1);

    codigoCell.numFmt = '@';

    codigoCell.font = {
      name: 'Arial',
      size: 10,
      bold: true,
      color: { argb: 'FF047857' },
    };

    codigoCell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    };

    // CÉDULA DE IDENTIDAD COMO TEXTO
    const ciCell = row.getCell(2);

    ciCell.numFmt = '@';

    ciCell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true,
    };

    // ESTILO DEL SOCIO
    row.getCell(3).font = {
      name: 'Arial',
      size: 10,
      bold: true,
      color: { argb: 'FF334155' },
    };

    // COLOR SEGÚN EL ESTADO
    const estadoCell = row.getCell(6);

    const configEstado = ESTADOS[estadoTexto] || {
      fondo: 'F1F5F9',
      texto: '64748B',
    };

    estadoCell.fill = crearFondo(configEstado.fondo);

    estadoCell.font = {
      name: 'Arial',
      size: 10,
      bold: true,
      color: {
        argb: `FF${configEstado.texto}`,
      },
    };

    estadoCell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
    };

    // ALTURA SEGÚN LA LONGITUD DEL CONTENIDO
    const lineas = Math.max(
      1,
      Math.ceil(String(accion.codigo_interno ?? '').length / 14),
      Math.ceil(String(accion.ci_socio ?? '').length / 18),
      Math.ceil(String(accion.nombre_socio ?? '').length / 42),
      Math.ceil(String(accion.nombre_tarifa ?? '').length / 22),
      Math.ceil(String(accion.nombre_calle ?? '').length / 32),
    );

    row.height = Math.min(409, Math.max(24, lineas * 15 + 8));
  });

  // FILTROS AUTOMÁTICOS
  worksheet.autoFilter = {
    from: {
      row: 7,
      column: 1,
    },
    to: {
      row: worksheet.rowCount,
      column: 6,
    },
  };

  // CONFIGURACIÓN PARA IMPRESIÓN
  worksheet.pageSetup.printTitlesRow = '7:7';

  worksheet.pageSetup.printArea = `A1:F${worksheet.rowCount}`;

  // PIE DE PÁGINA AL IMPRIMIR
  worksheet.headerFooter.oddFooter =
    '&LComité de Agua Potable Huayllani Oeste&RPágina &P de &N';

  // GENERAR ARCHIVO EXCEL
  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  // NOMBRE DEL ARCHIVO
  const fechaArchivo = fecha.replace(/\//g, '-');

  const nombreArchivo = `listado_acciones_${tipo_servicio.toLowerCase()}_${fechaArchivo}.xlsx`;

  // DESCARGAR ARCHIVO
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;
  link.download = nombreArchivo;

  document.body.appendChild(link);

  link.click();
  link.remove();

  // LIBERAR MEMORIA
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
};

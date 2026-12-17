import { PencilSquareIcon, PrinterIcon } from '@heroicons/react/24/outline';

export const getColumns = ({ onEditar, onImprimirPreaviso } = {}) => [
  {
    accessorKey: 'periodo',
    header: 'PERIODO',
    cell: ({ getValue }) => (
      <span className="font-semibold text-slate-700">{getValue() || '-'}</span>
    ),
  },
  {
    accessorKey: 'lectura_anterior',
    header: 'LECTURA ANTERIOR',
    cell: ({ getValue }) => (
      <span className="font-semibold text-slate-700">{getValue() ?? '-'}</span>
    ),
  },
  {
    accessorKey: 'lectura_actual',
    header: 'LECTURA ACTUAL',
    cell: ({ getValue }) => (
      <span className="font-semibold text-slate-700">{getValue() ?? '-'}</span>
    ),
  },
  {
    accessorKey: 'consumo_m3',
    header: 'CONSUMO M³',
    cell: ({ getValue }) => (
      <span className="font-semibold text-slate-700">{getValue() ?? '-'}</span>
    ),
  },
  {
    accessorKey: 'precio',
    header: 'PRECIO',
    cell: ({ getValue }) => (
      <span className="font-semibold text-slate-700">
        Bs {Number(getValue() || 0).toFixed(2)}
      </span>
    ),
  },
  {
    accessorKey: 'mora',
    header: 'MORA',
    cell: ({ getValue }) => (
      <span className="font-semibold text-slate-700">{getValue() ?? '-'}</span>
    ),
  },
  {
    accessorKey: 'observacion',
    header: 'OBSERVACIÓN',
    cell: ({ getValue }) => (
      <div
        className="max-w-45.5 whitespace-normal wrap-break-word text-sm leading-5 text-slate-600"
        title={getValue() ?? ''}
      >
        {getValue() || 'Sin observación'}
      </div>
    ),
  },
  {
    id: 'acciones',
    header: 'ACCIONES',
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center justify-center gap-2">
        {/* EDITAR */}
        <button
          type="button"
          onClick={() => onEditar?.(row.original)}
          title="Editar lectura"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
        >
          <PencilSquareIcon className="h-4 w-4" />
          <span>Editar</span>
        </button>

        {/* IMPRIMIR PREAVISO */}
        <button
          type="button"
          onClick={() => onImprimirPreaviso?.(row.original)}
          title="Imprimir preaviso"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-emerald-600 transition-colors hover:bg-emerald-50 hover:text-emerald-800"
        >
          <PrinterIcon className="h-4 w-4" />
          <span>Preaviso</span>
        </button>
      </div>
    ),
  },
];

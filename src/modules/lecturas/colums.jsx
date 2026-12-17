import { EyeIcon } from '@heroicons/react/24/outline';

export const getColumns = ({ onVerLecturas }) => [
  {
    accessorKey: 'codigo_interno',
    header: 'CÓDIGO',
    size: 100,
    minSize: 90,
    cell: ({ getValue }) => (
      <span className="font-semibold text-slate-700">{getValue() || '-'}</span>
    ),
  },
  {
    accessorKey: 'nombre_completo',
    header: 'SOCIO',
    size: 190,
    minSize: 140,
    cell: ({ getValue }) => (
      <div
        className="max-w-45.5 whitespace-normal wrap-break-word text-sm leading-5 text-slate-600"
        title={getValue() ?? ''}
      >
        {getValue() || 'Sin nombre'}
      </div>
    ),
  },
  {
    accessorKey: 'nombre_calle',
    header: 'CALLE',
    size: 130,
    minSize: 100,
    cell: ({ getValue }) => (
      <span className="text-sm text-slate-600">{getValue() || '-'}</span>
    ),
  },
  {
    accessorKey: 'nombre_tarifa',
    header: 'TARIFA',
    size: 110,
    minSize: 90,
    cell: ({ getValue }) => (
      <span className="text-sm text-slate-600">{getValue() || '-'}</span>
    ),
  },
  {
    accessorKey: 'periodo',
    header: 'PERIODO',
    size: 100,
    minSize: 90,
    cell: ({ getValue }) => (
      <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
        {getValue() || '-'}
      </span>
    ),
  },
  {
    accessorKey: 'lectura_anterior',
    header: 'LECTURA ANTERIOR',
    size: 120,
    minSize: 100,
    cell: ({ getValue }) => (
      <span className="font-medium tabular-nums text-slate-700">
        {getValue() ?? '-'}
      </span>
    ),
  },
  {
    accessorKey: 'lectura_actual',
    header: 'LECTURA ACTUAL',
    size: 120,
    minSize: 100,
    cell: ({ getValue }) => (
      <span className="font-medium tabular-nums text-slate-700">
        {getValue() ?? '-'}
      </span>
    ),
  },
  {
    accessorKey: 'consumo_m3',
    header: 'CONSUMO M³',
    size: 110,
    minSize: 90,
    cell: ({ getValue }) => (
      <span className="font-semibold tabular-nums text-slate-700">
        {getValue() != null ? `${getValue()} m³` : '-'}
      </span>
    ),
  },
  {
    accessorKey: 'precio',
    header: 'PRECIO',
    size: 100,
    minSize: 90,
    cell: ({ getValue }) => (
      <span className="font-semibold tabular-nums text-emerald-700">
        {getValue() != null ? `Bs. ${Number(getValue()).toFixed(2)}` : '-'}
      </span>
    ),
  },
  {
    id: 'acciones',
    header: 'ACCIONES',
    size: 90,
    minSize: 90,
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={() => onVerLecturas?.(row.original)}
          title="Ver historial de lecturas"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
        >
          <EyeIcon className="h-4 w-4" />
          <span>Lecturas</span>
        </button>
      </div>
    ),
  },
];

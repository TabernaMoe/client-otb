import {
  CheckCircleIcon,
  PauseCircleIcon,
  XCircleIcon,
  QuestionMarkCircleIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

const ESTADOS = {
  ACTIVO: {
    label: 'ACTIVO',
    Icon: CheckCircleIcon,
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
  PASIVO: {
    label: 'PASIVO',
    Icon: PauseCircleIcon,
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  ANULADO: {
    label: 'ANULADO',
    Icon: XCircleIcon,
    className: 'bg-red-50 text-red-700 ring-red-200',
  },
};

const EstadoBadge = ({ estado }) => {
  const config = ESTADOS[estado] || {
    label: estado || 'SIN ESTADO',
    Icon: QuestionMarkCircleIcon,
    className: 'bg-slate-50 text-slate-600 ring-slate-200',
  };

  const Icon = config.Icon;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        whitespace-nowrap rounded-full
        px-2.5 py-1
        text-xs font-semibold
        ring-1 ring-inset
        ${config.className}
      `}
    >
      <Icon className="h-4 w-4" />
      {config.label}
    </span>
  );
};

export const getColumns = () => [
  {
    accessorKey: 'codigo_interno',
    header: 'CÓDIGO',
    cell: ({ getValue }) => (
      <span className="font-mono text-sm font-semibold text-emerald-700">
        {getValue() ?? '—'}
      </span>
    ),
  },
  {
    accessorKey: 'ci_socio',
    header: 'CÉDULA DE IDENTIDAD',
    cell: ({ getValue }) => (
      <span className="whitespace-nowrap text-sm tabular-nums text-slate-600">
        {getValue() ?? '—'}
      </span>
    ),
  },
  {
    accessorKey: 'nombre_socio',
    header: 'SOCIO',
    cell: ({ getValue }) => (
      <span className="text-sm font-semibold text-slate-800">
        {getValue() || 'Sin socio asignado'}
      </span>
    ),
  },
  {
    accessorKey: 'nombre_tarifa',
    header: 'TARIFA',
    cell: ({ getValue }) => (
      <span
        className="
          inline-flex items-center rounded-md
          border border-slate-200 bg-slate-50
          px-2.5 py-1 text-xs font-medium
          text-slate-700
        "
      >
        {getValue() || 'Sin tarifa'}
      </span>
    ),
  },
  {
    accessorKey: 'nombre_calle',
    header: 'CALLE',
    cell: ({ getValue }) => (
      <div className="flex items-center gap-1.5 text-sm text-slate-600">
        <MapPinIcon className="h-4 w-4 shrink-0 text-slate-400" />

        <span>{getValue() || 'Sin calle'}</span>
      </div>
    ),
  },
  {
    accessorKey: 'estado',
    header: 'ESTADO',
    cell: ({ getValue }) => <EstadoBadge estado={getValue()} />,
  },
];

import {
  PencilSquareIcon,
  PowerIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

export const getColumns = ({ onEditar, onCambiarEstado }) => [
  {
    id: 'nro',
    header: 'N°',
    cell: ({ row }) => row.index + 1,
  },
  { accessorKey: 'nombre_accion', header: 'NOMBRE DETALLE ACCION' },
  { accessorKey: 'precio_accion', header: 'PRECIO' },
  { accessorKey: 'tipo_cobro', header: 'TIPO COBRO' },
  { accessorKey: 'nombre_tipo_accion', header: 'NOMBRE TIPO ACCION' },
  {
    accessorKey: 'estado',
    header: 'Estado',
    cell: ({ getValue }) => (
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-bold ${getValue() ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}
      >
        {getValue() ? 'Activo' : 'Inactivo'}
      </span>
    ),
  },
  {
    id: 'acciones',
    header: 'Acciones',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEditar(row.original.id)}
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-100"
          title="Editar socio"
        >
          <PencilSquareIcon className="h-4 w-4" />
          Editar
        </button>

        <button
          type="button"
          onClick={() => onCambiarEstado(row.original.id)}
          className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
            row.original.estado
              ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
              : 'border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
          }`}
          title={row.original.estado ? 'Desactivar socio' : 'Activar socio'}
        >
          {row.original.estado ? (
            <PowerIcon className="h-4 w-4" />
          ) : (
            <CheckCircleIcon className="h-4 w-4" />
          )}

          {row.original.estado ? 'Desactivar' : 'Activar'}
        </button>
      </div>
    ),
  },
];

import { PencilSquareIcon } from '@heroicons/react/24/outline';

export const getColumns = ({ onEditar }) => [
  {
    id: 'nro',
    header: 'N°',
    cell: ({ row }) => row.index + 1,
  },
  { accessorKey: 'nombre_tipo_accion', header: 'NOMBRE TIPO ACCION' },
  {
    id: 'acciones',
    header: 'Acciones',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEditar(row.original)}
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-100"
          title="Editar socio"
        >
          <PencilSquareIcon className="h-4 w-4" />
          Editar
        </button>
      </div>
    ),
  },
];

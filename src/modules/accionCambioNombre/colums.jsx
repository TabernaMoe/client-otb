import { PencilSquareIcon } from '@heroicons/react/24/outline';

export const getColumns = () => [
  {
    id: 'nro',
    header: 'N°',
    cell: ({ row }) => row.index + 1,
  },
  { accessorKey: 'codigo_interno', header: 'CODIGO ACCION' },
  { accessorKey: 'socio_antiguo', header: 'ANTERIOR SOCIO' },
  { accessorKey: 'socio_nuevo', header: 'NUEVO SOCIO' },
  { accessorKey: 'tipo', header: 'TIPO' },
  { accessorKey: 'monto', header: 'MONTO' },
  { accessorKey: 'observacion', header: 'OBSERVACION' },
];

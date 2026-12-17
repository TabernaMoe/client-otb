export const getColumns = () => [
  {
    accessorKey: 'codigo_interno',
    header: 'CÓDIGO',
  },
  {
    accessorKey: 'tipo_servicio',
    header: 'TIPO SERVICIO',
    cell: ({ getValue }) => (
      <div
        className="max-w-30 whitespace-normal wrap-break-word text-sm leading-relaxed text-slate-600"
        title={getValue() ?? ''}
      >
        {getValue() || 'Sin descripción'}
      </div>
    ),
  },
  {
    accessorKey: 'ci_socio',
    header: 'CEDULA IDENTIDAD',
  },
  {
    accessorKey: 'nombre_socio',
    header: 'SOCIO',
    cell: ({ getValue }) => (
      <div
        className="max-w-40 whitespace-normal wrap-break-word text-sm leading-relaxed text-slate-600"
        title={getValue() ?? ''}
      >
        {getValue() || 'Sin descripción'}
      </div>
    ),
  },
  {
    accessorKey: 'descripcion',
    header: 'DESCRIPCIÓN',
    cell: ({ getValue }) => (
      <div
        className="max-w-40 whitespace-normal wrap-break-word text-sm leading-relaxed text-slate-600"
        title={getValue() ?? ''}
      >
        {getValue() || 'Sin descripción'}
      </div>
    ),
  },
  {
    accessorKey: 'monto_pagar',
    header: 'DEUDA',
  },
  {
    accessorKey: 'nombre_calle',
    header: 'CALLE',
  },
  {
    accessorKey: 'fecha_emision',
    header: 'FECHA EMISION',
  },
  {
    accessorKey: 'estado',
    header: 'ESTADO',
  },
];

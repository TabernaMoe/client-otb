export const getColumns = () => [
  {
    accessorKey: 'numero_recibo',
    header: 'NUMERO RECIBO',
  },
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
    cell: ({ getValue }) => {
      const estado = getValue();

      return (
        <span
          className={`
          inline-flex items-center gap-1.5
          rounded-full px-2.5 py-1
          text-xs font-semibold
          ${
            estado
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-red-100 text-red-700'
          }
        `}
        >
          <span
            className={`
            h-2 w-2 rounded-full
            ${estado ? 'bg-emerald-500' : 'bg-red-500'}
          `}
          />

          {estado ? 'HABILITADO' : 'ANULADO'}
        </span>
      );
    },
  },
];

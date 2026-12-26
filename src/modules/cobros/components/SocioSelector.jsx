import {
  MagnifyingGlassIcon,
  UserGroupIcon,
  XMarkIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

export default function SocioSelector({
  socios = [],
  loading = false,
  search = '',
  setSearch,
  socioSeleccionado = null,
  setSocioSeleccionado,
  disabled = false,
}) {
  const getIniciales = (nombre_completo) => {
    if (!nombre_completo) {
      return '';
    }
    return nombre_completo
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((palabra) => palabra.charAt(0))
      .join('')
      .toUpperCase();
  };

  return (
    <aside className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* ENCABEZADO */}
      <div className="space-y-4 border-b border-slate-100 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <UserGroupIcon className="h-6 w-6" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">Seleccionar socio</h3>

            <p className="mt-0.5 text-xs text-slate-500">
              Busca por nombre o cédula.
            </p>
          </div>
        </div>

        {/* BUSCADOR */}
        <div className="relative">
          <MagnifyingGlassIcon
            className="pointer-events-none absolute left-3 top-1/2
            h-5 w-5 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            disabled={disabled}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nombre, apellido o CI..."
            autoComplete="off"
            aria-label="Buscar socio"
            className="w-full rounded-xl border border-slate-200
            bg-slate-50 py-3 pl-10 pr-10 text-sm
            text-slate-800 outline-none transition-all
            placeholder:text-slate-400
            focus:border-emerald-500 focus:bg-white
            focus:ring-4 focus:ring-emerald-500/10
            disabled:cursor-not-allowed disabled:opacity-60"
          />

          {search && !disabled && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2
              -translate-y-1/2 rounded-lg p-1.5
              text-slate-400 transition-colors
              hover:bg-slate-200 hover:text-slate-700"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* CONTENEDOR DE RESULTADOS */}
      <div className="max-h-140 min-h-75 overflow-y-auto p-3">
        {loading ? (
          /* ESTADO DE CARGA */
          <div className="space-y-2" role="status" aria-label="Cargando socios">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse items-center
                gap-3 rounded-xl border border-slate-100 p-3"
              >
                <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200" />

                <div className="flex-1 space-y-2">
                  <div className="h-3 w-4/5 rounded bg-slate-200" />
                  <div className="h-3 w-2/5 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : socios.length === 0 ? (
          /* ESTADO VACÍO */
          <div className="flex min-h-67.5 flex-col items-center justify-center px-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50">
              <UserGroupIcon className="h-8 w-8 text-slate-300" />
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-600">
              {search.trim().length < 3
                ? 'Buscar un socio'
                : 'No se encontraron socios'}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {search.trim().length < 3
                ? 'Ingresa al menos 3 caracteres.'
                : 'Intenta con otro nombre o cédula.'}
            </p>
          </div>
        ) : (
          /* LISTA DE SOCIOS */
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Socios encontrados
              </span>

              <span className="text-xs text-slate-400">
                {socios.length} resultados
              </span>
            </div>

            {socios.map((socio) => {
              const active =
                socioSeleccionado != null && socioSeleccionado.id === socio.id;

              return (
                <button
                  key={socio.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() => setSocioSeleccionado(socio)}
                  className={`group flex w-full items-center
                    gap-3 rounded-xl border p-3 text-left
                    transition-all duration-150
                    disabled:cursor-not-allowed
                    disabled:opacity-60 ${
                      active
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                >
                  {/* AVATAR */}
                  <div
                    className={`flex h-10 w-10 shrink-0
                      items-center justify-center rounded-full
                      text-xs font-semibold ${
                        active
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                  >
                    {getIniciales(socio?.nombre_completo)}
                  </div>

                  {/* INFORMACIÓN DEL SOCIO */}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        active ? 'text-emerald-800' : 'text-slate-800'
                      }`}
                    >
                      {socio?.nombre_completo ?? 'Sin nombre'}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      CI: {socio.cedula_identidad}
                    </p>
                  </div>

                  {/* INDICADOR DE SELECCIÓN */}
                  {active ? (
                    <CheckCircleIcon className="h-6 w-6 shrink-0 text-emerald-600" />
                  ) : (
                    <div className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-200 group-hover:border-slate-400" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}

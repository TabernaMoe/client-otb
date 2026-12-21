import { useEffect, useState } from 'react';
import {
  MagnifyingGlassIcon,
  UserGroupIcon,
  XMarkIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { CobrosServices } from '../services/cobros.services';

export default function SocioSelector({
  value = null,
  onChange,
  disabled = false,
}) {
  const [search, setSearch] = useState('');
  const [socios, setSocios] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (disabled) return;

    const termino = search.trim();

    // Si está escribiendo, esperar al menos 3 caracteres
    if (termino.length > 0 && termino.length < 3) {
      setSocios([]);
      setLoading(false);
      return;
    }

    let ignore = false;

    const cargarSocios = async () => {
      try {
        setLoading(true);

        const response = await CobrosServices.getSocios({
          search: termino,
        });

        if (ignore) return;

        if (!response.ok) {
          throw new Error(
            response.message || 'No se pudieron obtener los socios',
          );
        }

        setSocios(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        if (ignore) return;

        setSocios([]);

        toast.error(
          error instanceof Error
            ? error.message
            : 'No se pudieron buscar los socios',
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    // Si no existe búsqueda, cargar inmediatamente
    if (!termino) {
      cargarSocios();

      return () => {
        ignore = true;
      };
    }

    // Si existe búsqueda, aplicar debounce
    setLoading(true);

    const timeout = setTimeout(cargarSocios, 400);

    return () => {
      clearTimeout(timeout);
      ignore = true;
    };
  }, [search, disabled]);

  return (
    <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* ENCABEZADO */}
      <div className="border-b border-slate-200 p-4">
        <h3 className="font-bold text-slate-900">1. Seleccionar socio</h3>

        <p className="mt-1 text-xs text-slate-500">
          Busca por nombre, apellido o cédula de identidad.
        </p>

        {/* BUSCADOR */}
        <div className="relative mt-4">
          <MagnifyingGlassIcon
            className="pointer-events-none absolute left-3 top-1/2
            h-5 w-5 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            disabled={disabled}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar nombre o CI..."
            autoComplete="off"
            aria-label="Buscar socio"
            className="w-full rounded-xl border border-slate-200
            bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800
            outline-none transition-all
            placeholder:text-slate-400
            focus:border-emerald-600
            focus:ring-4 focus:ring-emerald-50
            disabled:cursor-not-allowed disabled:bg-slate-100"
          />

          {search && !disabled && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2
              -translate-y-1/2 rounded-lg p-1
              text-slate-400 transition
              hover:bg-slate-100 hover:text-slate-700"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* RESULTADOS */}
      <div className="max-h-140 space-y-2 overflow-y-auto p-3">
        {search.trim().length < 3 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-slate-100 p-3">
              <MagnifyingGlassIcon className="h-7 w-7 text-slate-400" />
            </div>

            <p className="mt-3 text-sm font-medium text-slate-600">
              Buscar un socio
            </p>

            <p className="mt-1 text-center text-xs text-slate-400">
              Ingresa al menos 3 caracteres.
            </p>
          </div>
        ) : loading ? (
          <div className="space-y-3">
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
          <div className="flex flex-col items-center justify-center py-12">
            <UserGroupIcon className="h-10 w-10 text-slate-300" />

            <p className="mt-3 text-sm font-medium text-slate-600">
              No se encontraron socios
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Intenta con otro nombre o cédula.
            </p>
          </div>
        ) : (
          <>
            <p className="px-2 pb-1 text-xs font-medium text-slate-400">
              {socios.length} resultados
            </p>

            {socios.map((socio) => {
              const active =
                value != null && String(value) === String(socio.value);

              return (
                <button
                  key={socio.value}
                  type="button"
                  disabled={disabled}
                  aria-pressed={active}
                  onClick={() => onChange?.(socio)}
                  className={`flex w-full items-center gap-3
                    rounded-xl border p-3 text-left
                    transition-all duration-200
                    disabled:cursor-not-allowed
                    disabled:opacity-60 ${
                      active
                        ? 'border-emerald-400 bg-emerald-50 shadow-sm'
                        : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
                    }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0
                      items-center justify-center rounded-full
                      transition-colors ${
                        active
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                  >
                    <UserGroupIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold ${
                        active ? 'text-emerald-800' : 'text-slate-800'
                      }`}
                    >
                      {socio.label}
                    </p>
                  </div>

                  {active && (
                    <CheckCircleIcon className="h-6 w-6 shrink-0 text-emerald-600" />
                  )}
                </button>
              );
            })}
          </>
        )}
      </div>
    </aside>
  );
}

import {
  BeakerIcon,
  FunnelIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { EgresoReportesService } from '../services';
import DataTable from '../../../../components/DataTable';
import { getColumns } from '../colums';
import Select from '../../../../components/Select';
import { toast } from 'react-toastify';
import { MODALS, useModalManager } from '../../../../hooks/useModalManager';
import ElegantInput from '../../../../components/ElegantInput';

const optionEstado = [
  {
    value: true,
    label: 'HABILITADO',
  },
  {
    value: false,
    label: 'ANULADO',
  },
];

export default function EgresoPage() {
  const [filas, setFilas] = useState([]);
  const [loading, setLoading] = useState(false);

  // PAGINACIÓN
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // BUSCADOR
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  // FECHAS
  const [selectFechaInicio, setSelectFechaInicio] = useState('');
  const [selectFechaFinal, setSelectFechaFinal] = useState('');

  // ESTADO
  const [selectEstado, setSelectEstado] = useState(null);

  // MODALES
  const { openModal } = useModalManager();

  // DEBOUNCE DEL BUSCADOR
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 500);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  // CARGAR DATOS
  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);

      const responseEgreso = await EgresoReportesService.getEgresoByRangoFehcas(
        {
          page,
          limit,
          estado: selectEstado,
          fecha_final: selectFechaFinal,
          fecha_inicio: selectFechaInicio,
          search,
        },
      );

      if (!responseEgreso.ok) {
        throw new Error(
          responseEgreso.message || 'No se pudo cargar los egresos',
        );
      }

      const { data, pagination } = responseEgreso.data;

      setFilas(Array.isArray(data) ? data : []);
      setTotalItems(pagination.total);
      setTotalPages(pagination.totalPages);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : 'Algo salió mal, inténtelo más tarde',
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit, selectEstado, selectFechaFinal, selectFechaInicio, search]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // LIMPIAR FILTROS
  const limpiarFiltros = () => {
    setPage(1);
    setSelectEstado(null);
    setSelectFechaFinal('');
    setSelectFechaInicio('');
    setSearchInput('');
    setSearch('');
  };

  // VERIFICAR FILTROS ACTIVOS
  const hayFiltrosActivos =
    Boolean(searchInput.trim()) ||
    Boolean(search) ||
    Boolean(selectFechaInicio) ||
    Boolean(selectFechaFinal) ||
    (selectEstado !== null &&
      selectEstado !== undefined &&
      selectEstado !== '');

  const columns = useMemo(() => getColumns(), []);

  return (
    <>
      <div className="space-y-6">
        {/* ENCABEZADO */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BeakerIcon className="h-7 w-7" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Gestión de reportes de egresos
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openModal(MODALS.VIEW)}
              disabled={loading}
              className="
                inline-flex items-center justify-center gap-2.5
                rounded-xl bg-emerald-600 px-5 py-3
                text-sm font-semibold text-white
                shadow-sm transition-all duration-200
                hover:bg-emerald-700 hover:shadow-md
                active:scale-[0.98]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-emerald-500
                focus-visible:ring-offset-2
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <DocumentTextIcon className="h-5 w-5 shrink-0" />
              Generar reporte
            </button>
          </div>
        </div>

        {/* SECCIÓN DE FILTROS */}
        <div className="space-y-4 border-t border-slate-100 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FunnelIcon className="h-5 w-5 text-slate-500" />

              <h3 className="text-sm font-semibold text-slate-700">
                Filtros de búsqueda
              </h3>
            </div>

            <button
              type="button"
              onClick={limpiarFiltros}
              disabled={!hayFiltrosActivos}
              className="
                inline-flex items-center justify-center gap-2
                rounded-lg border border-slate-200
                bg-white px-3 py-2
                text-xs font-semibold text-slate-600
                transition-all duration-200
                hover:border-emerald-200
                hover:bg-emerald-50
                hover:text-emerald-700
                active:scale-[0.98]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <ArrowPathIcon className="h-4 w-4" />
              Limpiar filtros
            </button>
          </div>

          {/* BUSCADOR */}
          <div className="space-y-1.5">
            <label
              htmlFor="search-egreso"
              className="text-sm font-medium text-slate-700"
            >
              Buscar egresos
            </label>

            <div className="relative">
              <MagnifyingGlassIcon
                className="
                  pointer-events-none absolute left-3
                  top-1/2 h-5 w-5 -translate-y-1/2
                  text-slate-400
                "
              />

              <input
                id="search-egreso"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Buscar por recibo, concepto o beneficiario..."
                autoComplete="off"
                className="
                  w-full rounded-xl border border-slate-200
                  bg-white py-3 pl-11 pr-11
                  text-sm text-slate-700
                  outline-none transition-all duration-200
                  placeholder:text-slate-400
                  hover:border-slate-300
                  focus:border-emerald-500
                  focus:ring-4 focus:ring-emerald-500/10
                "
              />

              {searchInput && (
                <button
                  type="button"
                  aria-label="Limpiar búsqueda"
                  onClick={() => {
                    setSearchInput('');
                    setSearch('');
                    setPage(1);
                  }}
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2 rounded-md p-1
                    text-slate-400 transition-colors
                    hover:bg-slate-100
                    hover:text-slate-700
                  "
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          {/* SELECTORES */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Select
              label="Selecciona un estado"
              value={selectEstado}
              onChange={(e) => {
                setSelectEstado(e.target.value);
                setPage(1);
              }}
              options={optionEstado}
            />

            <ElegantInput
              label="Ingresa fecha inicio"
              type="date"
              value={selectFechaInicio}
              onChange={(e) => {
                setSelectFechaInicio(e.target.value);
                setPage(1);
              }}
            />

            <ElegantInput
              label="Ingresa fecha final"
              type="date"
              value={selectFechaFinal}
              onChange={(e) => {
                setSelectFechaFinal(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* TABLA */}
        <div className="relative z-0">
          <DataTable
            columns={columns}
            data={filas}
            loading={loading}
            page={page}
            limit={limit}
            totalPages={totalPages}
            totalItems={totalItems}
            onPageChange={setPage}
            onLimitChange={(nuevoLimit) => {
              setLimit(nuevoLimit);
              setPage(1);
            }}
          />
        </div>
      </div>
    </>
  );
}

import { useEffect, useState } from 'react';
import {
  XMarkIcon,
  DocumentTextIcon,
  FunnelIcon,
  ArrowPathIcon,
  InformationCircleIcon,
  TableCellsIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';

import { toast } from 'react-toastify';

import Select from '../../../../../components/Select';
import AsyncSelectComponent from '../../../../../components/AsyncSelectComponent';
import ElegantInput from '../../../../../components/ElegantInput';

import { CobroService } from '../../services';

const FILTROS_INICIALES = {
  socio_id: null,
  calle_id: null,
  tipo_cobro: null,
  estado: null,
  tipo_accion: null,
  fecha_inicio: null,
  fecha_final: null,
};

export default function GenerarReporteCobrosModal({
  open,
  onClose,
  onGenerar,
  optionCalle = [],
  optionsTipoCobro = [],
  optionEstado = [],
  optionTipoAccion = [],
  loading = false,
  formatoLoading = null,
}) {
  // FILTROS DEL REPORTE
  const [filtros, setFiltros] = useState({
    ...FILTROS_INICIALES,
  });

  // BUSCADOR DE SOCIOS
  const [optionSocio, setOptionSocio] = useState([]);
  const [selectedSocio, setSelectedSocio] = useState(null);
  const [searchSocio, setSearchSocio] = useState('');
  const [loadingSocio, setLoadingSocio] = useState(false);

  // ACTUALIZAR FILTROS
  const actualizarFiltro = (campo, valor) => {
    setFiltros((prev) => ({
      ...prev,
      [campo]: valor === '' ? null : valor,
    }));
  };

  // LIMPIAR FILTROS
  const limpiarFiltros = () => {
    setFiltros({ ...FILTROS_INICIALES });
    setSelectedSocio(null);
    setSearchSocio('');
    setOptionSocio([]);
  };

  // REINICIAR AL ABRIR
  useEffect(() => {
    if (open) {
      limpiarFiltros();
    }
  }, [open]);

  // BÚSQUEDA DINÁMICA DE SOCIOS
  useEffect(() => {
    const termino = searchSocio.trim();

    if (!open || termino.length < 3) {
      setOptionSocio([]);
      setLoadingSocio(false);
      return;
    }

    let ignore = false;

    setLoadingSocio(true);
    setOptionSocio([]);

    const timeout = setTimeout(async () => {
      try {
        const response = await CobroService.getSelectSocio({
          search: termino,
        });

        if (ignore) return;

        if (!response.ok) {
          throw new Error(
            response.message || 'No se pudieron cargar los socios',
          );
        }

        setOptionSocio(Array.isArray(response.data) ? response.data : []);
      } catch (e) {
        if (ignore) return;

        setOptionSocio([]);

        toast.error(
          e instanceof Error ? e.message : 'No se pudieron buscar los socios',
        );
      } finally {
        if (!ignore) {
          setLoadingSocio(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timeout);
      ignore = true;
    };
  }, [searchSocio, open]);

  // VALIDAR Y GENERAR REPORTE
  const handleGenerar = (formato) => {
    if (loading) return;

    const { fecha_inicio, fecha_final } = filtros;

    // VALIDAR FECHAS OBLIGATORIAS
    if (!fecha_inicio || !fecha_final) {
      toast.warning('Debes seleccionar un rango de fechas');
      return;
    }

    // VALIDAR RANGO DE FECHAS
    if (fecha_inicio > fecha_final) {
      toast.warning('La fecha inicial no puede ser mayor a la fecha final');
      return;
    }

    onGenerar?.({
      ...filtros,
      formato,
    });
  };

  const rangoValido = Boolean(
    filtros.fecha_inicio &&
    filtros.fecha_final &&
    filtros.fecha_inicio <= filtros.fecha_final,
  );

  const puedeGenerar = rangoValido && !loading;

  // CERRAR MODAL
  const handleClose = () => {
    if (!loading) {
      onClose?.();
    }
  };

  const tieneFiltros = Object.values(filtros).some(
    (valor) => valor !== null && valor !== '',
  );

  if (!open) return null;

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center
        overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm
      "
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="generar-reporte-title"
        onClick={(e) => e.stopPropagation()}
        className="
          relative my-auto w-full max-w-5xl
          rounded-2xl border border-slate-200
          bg-white shadow-2xl
        "
      >
        {/* CABECERA */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-12 w-12 shrink-0 items-center
                justify-center rounded-xl
                bg-emerald-50 text-emerald-600
              "
            >
              <DocumentTextIcon className="h-7 w-7" />
            </div>

            <div>
              <h2
                id="generar-reporte-title"
                className="text-lg font-bold text-slate-900"
              >
                Generar reporte de cobros
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Configura los criterios del reporte.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar modal"
            onClick={handleClose}
            disabled={loading}
            className="
              rounded-lg p-2 text-slate-400
              transition-colors
              hover:bg-slate-100 hover:text-slate-700
              disabled:opacity-50
            "
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* CONTENIDO */}
        <fieldset disabled={loading} className="min-w-0 space-y-5 p-5">
          {/* INFORMACIÓN */}
          <div
            className="
              flex items-start gap-3 rounded-xl
              border border-slate-200 bg-slate-50 p-3.5
            "
          >
            <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Configuración del reporte
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Selecciona los filtros que deseas aplicar. Si no seleccionas
                ninguno, se consultarán todos los cobros disponibles.
              </p>
            </div>
          </div>

          {/* TITULO DE FILTROS */}
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-5 w-5 text-slate-500" />

            <h3 className="text-sm font-semibold text-slate-700">
              Filtros del reporte
            </h3>
          </div>

          {/* SELECTOR DE SOCIO */}
          <div className="relative z-30">
            <AsyncSelectComponent
              label="Socio"
              name="reporte_socio_id"
              placeholder="Buscar por nombre o cédula..."
              options={optionSocio}
              value={filtros.socio_id}
              selected={selectedSocio}
              isLoading={loadingSocio}
              isDisabled={loading}
              onSearch={setSearchSocio}
              onChange={(e, option) => {
                actualizarFiltro('socio_id', e.target.value);
                setSelectedSocio(option);
                setSearchSocio('');
              }}
            />
          </div>

          {/* FILTROS GENERALES */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Calle"
              value={filtros.calle_id}
              onChange={(e) => actualizarFiltro('calle_id', e.target.value)}
              options={optionCalle}
            />

            <Select
              label="Tipo de cobro"
              value={filtros.tipo_cobro}
              onChange={(e) => actualizarFiltro('tipo_cobro', e.target.value)}
              options={optionsTipoCobro}
            />

            <Select
              label="Estado"
              value={filtros.estado}
              onChange={(e) => actualizarFiltro('estado', e.target.value)}
              options={optionEstado}
            />

            <Select
              label="Tipo de acción"
              value={filtros.tipo_accion}
              onChange={(e) => actualizarFiltro('tipo_accion', e.target.value)}
              options={optionTipoAccion}
            />
          </div>

          {/* RANGO DE FECHAS OBLIGATORIO */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDaysIcon className="h-5 w-5 text-emerald-600" />

                <h3 className="text-sm font-semibold text-slate-700">
                  Rango de fechas
                </h3>
              </div>

              <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
                Obligatorio
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ElegantInput
                label="Fecha inicial *"
                type="date"
                value={filtros.fecha_inicio ?? ''}
                onChange={(e) =>
                  actualizarFiltro('fecha_inicio', e.target.value)
                }
              />

              <ElegantInput
                label="Fecha final *"
                type="date"
                value={filtros.fecha_final ?? ''}
                onChange={(e) =>
                  actualizarFiltro('fecha_final', e.target.value)
                }
              />
            </div>

            {!rangoValido ? (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <InformationCircleIcon className="h-5 w-5 shrink-0 text-amber-600" />

                <p className="text-xs leading-relaxed text-amber-700">
                  {filtros.fecha_inicio &&
                  filtros.fecha_final &&
                  filtros.fecha_inicio > filtros.fecha_final
                    ? 'La fecha inicial no puede ser mayor a la fecha final.'
                    : 'Debes seleccionar ambas fechas para generar el reporte.'}
                </p>
              </div>
            ) : (
              <p className="text-xs font-medium text-emerald-600">
                Rango de fechas válido. Puedes generar el reporte.
              </p>
            )}
          </div>
        </fieldset>

        {/* FOOTER */}
        <div className="space-y-4 rounded-b-2xl border-t border-slate-200 bg-slate-50 px-5 py-4">
          {/* GENERAR REPORTES */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* PDF */}
            <button
              type="button"
              onClick={() => handleGenerar('PDF')}
              disabled={!puedeGenerar}
              className="
                inline-flex w-full items-center justify-center gap-2
                rounded-xl bg-red-600 px-4 py-3
                text-sm font-semibold text-white
                shadow-sm transition-all duration-200
                hover:bg-red-700 hover:shadow-md
                active:scale-[0.98]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-red-500
                focus-visible:ring-offset-2
                disabled:cursor-not-allowed
                disabled:opacity-50
                disabled:active:scale-100
              "
            >
              {loading && formatoLoading === 'PDF' ? (
                <ArrowPathIcon className="h-5 w-5 animate-spin" />
              ) : (
                <DocumentTextIcon className="h-5 w-5 shrink-0" />
              )}

              {loading && formatoLoading === 'PDF'
                ? 'Generando PDF...'
                : 'Generar PDF'}
            </button>

            {/* EXCEL */}
            <button
              type="button"
              onClick={() => handleGenerar('EXCEL')}
              disabled={!puedeGenerar}
              className="
                inline-flex w-full items-center justify-center gap-2
                rounded-xl bg-emerald-600 px-4 py-3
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
                disabled:active:scale-100
              "
            >
              {loading && formatoLoading === 'EXCEL' ? (
                <ArrowPathIcon className="h-5 w-5 animate-spin" />
              ) : (
                <TableCellsIcon className="h-5 w-5 shrink-0" />
              )}

              {loading && formatoLoading === 'EXCEL'
                ? 'Generando Excel...'
                : 'Generar Excel'}
            </button>
          </div>

          {/* ACCIONES SECUNDARIAS */}
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={limpiarFiltros}
              disabled={!tieneFiltros || loading}
              className="
                inline-flex items-center gap-2
                rounded-lg px-2 py-2
                text-xs font-semibold text-slate-500
                transition-colors
                hover:bg-slate-200 hover:text-slate-700
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <ArrowPathIcon className="h-4 w-4" />
              Limpiar filtros
            </button>

            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="
                rounded-lg border border-slate-200
                bg-white px-4 py-2
                text-sm font-semibold text-slate-600
                transition-colors
                hover:bg-slate-100
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

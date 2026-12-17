import { useEffect, useState } from 'react';
import {
  XMarkIcon,
  DocumentTextIcon,
  FunnelIcon,
  ArrowPathIcon,
  InformationCircleIcon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';

import Select from '../../../../../components/Select';

const optionsEstado = [
  { value: 'ACTIVO', label: 'ACTIVO' },
  { value: 'PASIVO', label: 'PASIVO' },
  { value: 'ANULADO', label: 'ANULADO' },
];

export default function GenerarListadoModal({
  open,
  onClose,
  onGenerar,
  optionCalle = [],
  optionTarifa = [],
  loading = false,
  formatoLoading = null,
  tipo_servicio = 'AGUA',
}) {
  const [selectCalle, setSelectCalle] = useState(null);
  const [selectTarifa, setSelectTarifa] = useState(null);
  const [selectEstado, setSelectEstado] = useState(null);

  // LIMPIAR FILTROS
  const limpiarFiltros = () => {
    setSelectCalle(null);
    setSelectTarifa(null);
    setSelectEstado(null);
  };

  // REINICIAR FILTROS AL ABRIR LA MODAL
  useEffect(() => {
    if (open) {
      setSelectCalle(null);
      setSelectTarifa(null);
      setSelectEstado(null);
    }
  }, [open]);

  // GENERAR LISTADO
  const handleGenerar = (formato) => {
    onGenerar?.({
      tipo_servicio,
      calle_id: selectCalle || null,
      tarifa_id: selectTarifa || null,
      estado: selectEstado || null,
      formato,
    });
  };

  // CERRAR MODAL
  const handleClose = () => {
    if (!loading) {
      onClose?.();
    }
  };

  const tieneFiltros = Boolean(selectCalle || selectTarifa || selectEstado);

  if (!open) return null;

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center
        bg-slate-900/50 p-4 backdrop-blur-sm
      "
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="generar-listado-title"
        onClick={(e) => e.stopPropagation()}
        className="
          relative w-full max-w-lg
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
                id="generar-listado-title"
                className="text-lg font-bold text-slate-900"
              >
                Generar listado
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Configura los filtros del reporte.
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
        <div className="space-y-5 p-5">
          {/* INFORMACIÓN */}
          <div
            className="
              flex items-start gap-3
              rounded-xl border border-slate-200
              bg-slate-50 p-3.5
            "
          >
            <InformationCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Configuración del listado
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Selecciona los filtros que deseas aplicar. Si no seleccionas
                ninguno, se generará el listado de todas las acciones del
                servicio.
              </p>
            </div>
          </div>

          {/* TITULO DE FILTROS */}
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-4 w-4 text-slate-500" />

            <h3 className="text-sm font-semibold text-slate-700">
              Filtros del reporte
            </h3>
          </div>

          {/* SELECTORES */}
          <div className="space-y-4">
            <Select
              label="Calle"
              value={selectCalle}
              onChange={(e) => setSelectCalle(e.target.value)}
              options={optionCalle}
            />

            <Select
              label="Tarifa"
              value={selectTarifa}
              onChange={(e) => setSelectTarifa(e.target.value)}
              options={optionTarifa}
            />

            <Select
              label="Estado"
              value={selectEstado}
              onChange={(e) => setSelectEstado(e.target.value)}
              options={optionsEstado}
            />
          </div>
        </div>

        {/* FOOTER */}
        {/* FOOTER */}
        <div className="space-y-4 rounded-b-2xl border-t border-slate-200 bg-slate-50 px-5 py-4">
          {/* BOTONES DE GENERACIÓN */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {/* GENERAR PDF */}
            <button
              type="button"
              onClick={() => handleGenerar('PDF')}
              disabled={loading}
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

            {/* GENERAR EXCEL */}
            <button
              type="button"
              onClick={() => handleGenerar('EXCEL')}
              disabled={loading}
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
            {/* LIMPIAR FILTROS */}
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

            {/* CANCELAR */}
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

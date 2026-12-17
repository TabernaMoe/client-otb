import {
  BeakerIcon,
  FunnelIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccionService } from '../../services';
import DataTableLocal from '../../../../../components/DataTableLocal';
import { getColumns } from '../colums';
import Select from '../../../../../components/Select';
import { toast } from 'react-toastify';
import { MODALS, useModalManager } from '../../../../../hooks/useModalManager';
import GenerarListadoModal from './GenerarListadoModal';
import { imprimirListado } from '../imprimirListado';
import { imprimirListadoExcel } from '../imprimirListadoExcel';

const optionsEstado = [
  { value: 'ACTIVO', label: 'ACTIVO' },
  { value: 'PASIVO', label: 'PASIVO' },
  { value: 'ANULADO', label: 'ANULADO' },
];

export default function AccionAguaPage() {
  const [filas, setFilas] = useState([]);
  const [loading, setLoading] = useState(false);

  const [optionCalle, setOptionCalle] = useState([]);
  const [selectCalle, setSelectCalle] = useState(null);

  const [optionTarifa, setOptionTarifa] = useState([]);
  const [selectTarifa, setSelectTarifa] = useState([]);

  const [loadingListado, setLoadingListado] = useState(false);
  const [formatoLoading, setFormatoLoading] = useState(null);

  const [selectEstado, setSelectEstado] = useState(null);

  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);
      const [responseAccion, responseCalle, responseTarifa] = await Promise.all(
        [
          AccionService.getAll({
            tipo_servicio: 'AGUA',
            calle_id: selectCalle,
            tarifa_id: selectTarifa,
            estado: selectEstado,
          }),
          AccionService.getSelectCalle(),
          AccionService.getSelectTarifa(),
        ],
      );

      if (!responseAccion.ok) {
        throw new Error(
          responseAccion.message || 'No se pudo cargar las acciones',
        );
      }
      if (!responseCalle.ok) {
        throw new Error(
          responseCalle.message || 'No se pudo cargar las calles',
        );
      }
      if (!responseTarifa.ok) {
        throw new Error(
          responseTarifa.message || 'No se pudo cargar las tarifa',
        );
      }
      setFilas(Array.isArray(responseAccion?.data) ? responseAccion.data : []);
      setOptionCalle(
        Array.isArray(responseCalle.data) ? responseCalle.data : [],
      );
      setOptionTarifa(
        Array.isArray(responseTarifa.data) ? responseTarifa.data : [],
      );
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : 'Algo salio mal, intentelo mas tarde',
      );
    } finally {
      setLoading(false);
    }
  }, [selectCalle, selectTarifa, selectEstado]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const columns = useMemo(() => getColumns(), []);

  const handleGenerarListado = async ({ formato, ...filtros }) => {
    let ventana = null;

    try {
      setLoadingListado(true);
      setFormatoLoading(formato);

      // VALIDAR FORMATO
      if (!['PDF', 'EXCEL'].includes(formato)) {
        throw new Error('Formato de listado no válido');
      }

      // ABRIR VENTANA PARA PDF ANTES DEL AWAIT
      if (formato === 'PDF') {
        ventana = window.open('', '_blank', 'width=1200,height=900');

        if (!ventana) {
          throw new Error('El navegador bloqueó la ventana emergente');
        }

        ventana.opener = null;

        ventana.document.body.textContent = 'Generando listado...';
      }

      // CONSULTAR ACCIONES
      const response = await AccionService.getAll(filtros);

      if (!response.ok) {
        throw new Error(response.message || 'No se pudo obtener el listado');
      }

      const acciones = Array.isArray(response.data) ? response.data : [];

      if (acciones.length === 0) {
        ventana?.close();

        toast.warning('No existen acciones con los filtros seleccionados');

        return;
      }

      // OBTENER NOMBRE DE LA CALLE
      const nombreCalle =
        optionCalle.find(
          (item) => String(item.value) === String(filtros.calle_id),
        )?.label || 'Todas';

      // OBTENER NOMBRE DE LA TARIFA
      const nombreTarifa =
        optionTarifa.find(
          (item) => String(item.value) === String(filtros.tarifa_id),
        )?.label || 'Todas';

      // DATOS COMPARTIDOS PARA PDF Y EXCEL
      const data = {
        acciones,
        tipo_servicio: filtros.tipo_servicio,
        calle: nombreCalle,
        tarifa: nombreTarifa,
        estado: filtros.estado || 'Todos',
      };

      // GENERAR PDF
      if (formato === 'PDF') {
        imprimirListado(data, ventana);
      }

      // GENERAR EXCEL
      if (formato === 'EXCEL') {
        await imprimirListadoExcel(data);
      }

      toast.success('Listado generado correctamente');

      closeModal(MODALS.VIEW);
    } catch (e) {
      ventana?.close();

      console.error('Error al generar listado:', e);

      toast.error(
        e instanceof Error ? e.message : 'No se pudo generar el listado',
      );
    } finally {
      setLoadingListado(false);
      setFormatoLoading(null);
    }
  };
  return (
    <>
      <div className="space-y-6">
        {/* CABECERA */}

        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-7 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BeakerIcon className="h-7 w-7" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Lista de acciones de agua
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Consulta y gestión de acciones de agua potable.
              </p>
            </div>
          </div>

          {/* CONTADOR */}

          <div className="flex flex-wrap items-center gap-3">
            {/* CONTADOR DE ACCIONES */}
            <div
              className="
      flex items-center gap-3
      rounded-xl border border-slate-200
      bg-white px-4 py-2.5
      shadow-sm
    "
            >
              <div
                className="
        flex h-10 w-10 shrink-0 items-center justify-center
        rounded-lg bg-emerald-50 text-emerald-600
      "
              >
                <ClipboardDocumentListIcon className="h-6 w-6" />
              </div>

              <div>
                <p className="text-xl font-bold leading-tight tabular-nums text-slate-800">
                  {loading ? '...' : filas.length}
                </p>

                <p className="text-xs font-medium text-slate-500">
                  Acciones encontradas
                </p>
              </div>
            </div>

            {/* GENERAR LISTADO */}
            <button
              type="button"
              onClick={() => openModal(MODALS.VIEW)}
              disabled={loading}
              className="
    inline-flex min-h-15.5 items-center justify-center gap-2.5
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
    disabled:active:scale-100
  "
            >
              <DocumentTextIcon className="h-5 w-5 shrink-0" />
              Generar listado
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

            {/* LIMPIAR FILTROS */}
            <button
              type="button"
              onClick={() => {
                setSelectCalle(null);
                setSelectTarifa(null);
                setSelectEstado(null);
              }}
              disabled={!selectCalle && !selectTarifa && !selectEstado}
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

          {/* SELECTORES */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        <div className="relative z-0">
          <DataTableLocal columns={columns} data={filas} loading={loading} />
        </div>
      </div>

      <GenerarListadoModal
        open={isModalOpen(MODALS.VIEW)}
        onClose={closeModal}
        onGenerar={handleGenerarListado}
        optionCalle={optionCalle}
        optionTarifa={optionTarifa}
        loading={loadingListado}
        tipo_servicio="AGUA"
        formatoLoading={formatoLoading}
      />
    </>
  );
}

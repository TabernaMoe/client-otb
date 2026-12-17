import {
  BeakerIcon,
  FunnelIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ReporteReciboService } from '../../service';
import DataTable from '../../../../../components/DataTable';
import { getColumns } from '../colums';
import Select from '../../../../../components/Select';
import AsyncSelectComponent from '../../../.././../components/AsyncSelectComponent';
import { toast } from 'react-toastify';
import { MODALS, useModalManager } from '../../../../../hooks/useModalManager';
import ElegantInput from '../../../../../components/ElegantInput';

const optionsTipoCobro = [
  { value: 'ACCION_AGUA', label: 'ACCION AGUA' },
  { value: 'ACCION_ALCANTARILLADO', label: 'ACCION ALCANTARILADO' },
  {
    value: 'ASAMBLEA',
    label: 'ASAMBLEA',
  },
  {
    value: 'MULTA',
    label: 'MULTA',
  },
  {
    value: 'LECTURA_AGUA',
    label: 'LECTURA AGUA',
  },
];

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

const optionTipoAccion = [
  {
    value: 'AGUA',
    label: 'AGUA',
  },
  {
    value: 'ALCANTARILLADO',
    label: 'ALCANTARILLADO',
  },
];

export default function AccionPage() {
  const [filas, setFilas] = useState([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  //socios

  // SELECT DE SOCIOS
  const [optionAccion, setOptionAccion] = useState([]);
  const [selectAccion, setSelectAccion] = useState(null);

  // BÚSQUEDA DE SOCIOS
  const [searchSocio, setSearchSocio] = useState('');
  const [loadingSocio, setLoadingSocio] = useState(false);
  const [selectedSocio, setSelectedSocio] = useState(null);

  //calle
  const [optionCalle, setOptionCalle] = useState([]);
  const [selectCalle, setSelectCalle] = useState(null);

  //tipo cobro
  const [selectTipoCobro, setSelectTipoCobro] = useState(null);

  // fechas
  const [selectFechaInicio, setSelectFechaInicio] = useState(null);
  const [selectFechaFinal, setSelectFechaFinal] = useState(null);

  //estado
  const [selectEstado, setSelectEstado] = useState(null);
  //tipo accion
  const [selectTipoAccion, setSelectTipoAccion] = useState(null);

  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);
      const [responseCobro, responseCalle] = await Promise.all([
        ReporteReciboService.getRecibosByAccionByRangoFecha({
          page,
          limit,
          estado: selectEstado,
          fecha_final: selectFechaFinal,
          fecha_inicio: selectFechaInicio,
          accion_id: selectAccion,
          tipo_cobro: selectTipoCobro,
          calle_id: selectCalle,
        }),
        ReporteReciboService.getSelectCalle(),
      ]);

      if (!responseCobro.ok) {
        throw new Error(
          responseCobro.message || 'No se pudo cargar los cobros',
        );
      }

      if (!responseCalle.ok) {
        throw new Error(responseCalle.message || 'No se pudo cargar las calle');
      }

      const { data, pagination } = responseCobro.data;

      setFilas(Array.isArray(data) ? data : []);

      setOptionCalle(
        Array.isArray(responseCalle.data) ? responseCalle.data : [],
      );

      setTotalItems(pagination.total);
      setTotalPages(pagination.totalPages);
    } catch (e) {
      console.log(e);
      toast.error(
        e instanceof Error ? e.message : 'Algo salio mal, intentelo mas tarde',
      );
    } finally {
      setLoading(false);
    }
  }, [
    page,
    limit,
    selectEstado,
    selectFechaFinal,
    selectFechaInicio,
    selectAccion,
    selectTipoAccion,
    selectTipoCobro,
    selectCalle,
  ]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  useEffect(() => {
    const termino = searchSocio.trim();

    if (termino.length < 3) {
      setOptionAccion([]);
      setLoadingSocio(false);
      return;
    }

    let ignore = false;

    setLoadingSocio(true);
    setOptionAccion([]);

    const timeout = setTimeout(async () => {
      try {
        const response = await ReporteReciboService.getSelectAccion({
          search: termino,
          tipo_servicio: selectTipoAccion,
        });

        if (ignore) return;

        if (!response.ok) {
          throw new Error(
            response.message || 'No se pudieron cargar los socios',
          );
        }

        setOptionAccion(Array.isArray(response.data) ? response.data : []);
      } catch (e) {
        if (ignore) return;

        setOptionAccion([]);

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
  }, [searchSocio]);

  const columns = useMemo(() => getColumns(), []);

  const limpiarFiltros = () => {
    setSelectedSocio(null);
    setSearchSocio('');
    setOptionAccion([]);
    setPage(1);
    setSelectCalle(null);
    setSelectEstado(null);
    setSelectFechaFinal(null);
    setSelectFechaInicio(null);
    setSelectTipoAccion(null);
    setSelectTipoCobro(null);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-7 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BeakerIcon className="h-7 w-7" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Gestion de reportes de recibos por accion
              </h2>
            </div>
          </div>

          {/* CONTADOR */}

          <div className="flex flex-wrap items-center gap-3">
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
            disabled:active:scale-100"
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

            {/* LIMPIAR FILTROS */}
            <button
              type="button"
              onClick={limpiarFiltros}
              //   disabled={!selectCalle && !selectTarifa && !selectEstado}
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
              label="Selecciones tipo de accion"
              value={selectTipoAccion}
              onChange={(e) => {
                setSelectTipoAccion(e.target.value);
              }}
              options={optionTipoAccion}
            />
            <AsyncSelectComponent
              label="Accion"
              name="socio_id"
              isDisabled={!selectTipoAccion}
              placeholder="Buscar por nombre o cédula..."
              options={optionAccion}
              value={selectAccion}
              selected={selectedSocio}
              isLoading={loadingSocio}
              onSearch={setSearchSocio}
              onChange={(e, option) => {
                setSelectAccion(e.target.value);
                setSelectedSocio(option);
                setSearchSocio('');
                setPage(1);
              }}
            />
            <Select
              label="Seleccione una calle"
              value={selectCalle}
              onChange={(e) => {
                setSelectCalle(e.target.value);
              }}
              options={optionCalle}
            />

            <Select
              label="Seleccione un tipo de cobro"
              value={selectTipoCobro}
              onChange={(e) => {
                setSelectTipoCobro(e.target.value);
              }}
              options={optionsTipoCobro}
            />

            <Select
              label="Selecciones un estado"
              value={selectEstado}
              onChange={(e) => {
                setSelectEstado(e.target.value);
              }}
              options={optionEstado}
            />

            <ElegantInput
              label={'Ingresa fecha inicio'}
              type="date"
              value={selectFechaInicio}
              onChange={(e) => setSelectFechaInicio(e.target.value)}
            />
            <ElegantInput
              label={'Ingresa fecha final'}
              type="date"
              value={selectFechaFinal}
              onChange={(e) => setSelectFechaFinal(e.target.value)}
            />
          </div>
        </div>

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

import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  BeakerIcon,
  UserCircleIcon,
  MapPinIcon,
  TagIcon,
  IdentificationIcon,
  ArrowLeftIcon,
  CalendarDaysIcon,
  BanknotesIcon,
  ChartBarIcon,
  PlusCircleIcon,
  ScissorsIcon,
} from '@heroicons/react/24/outline';

import { LectraAccionService } from '../services';
import { useNotification } from '../../../../providers/NotificationProvider';
import { getColumns } from '../colums';
import DataTableLocal from '../../../../components/DataTableLocal';
import { imprimirPreaviso } from '../imprimirPreaviso';
import LecturaAccionModal from './LecturaAccionModal';

import { MODALS, useModalManager } from '../../../../hooks/useModalManager';

function InfoItem({ label, value, icon: Icon }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
      {Icon && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
          <Icon className="h-5 w-5" />
        </div>
      )}

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 truncate text-sm font-semibold text-slate-800">
          {value ?? 'No disponible'}
        </p>
      </div>
    </div>
  );
}

function MetricCard({ label, value, description, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>

        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      )}
    </div>
  );
}

export default function LecutrasAccionpage() {
  const [filas, setFilas] = useState([]);
  const [loading, setLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const notify = useNotification();
  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();

  // Guardamos únicamente el ID como dependencia del efecto.
  const accion = location.state?.accion;
  const accionId = accion?.id;

  // Evita depender de la referencia del objeto de notificaciones.
  const notifyRef = useRef(notify);
  notifyRef.current = notify;

  useEffect(() => {
    if (!accionId) {
      notifyRef.current.error(
        'No se encontró la información de la acción seleccionada.',
      );

      navigate('/admin/lecturas', { replace: true });
      return;
    }

    let cancelled = false;

    const cargarDatos = async () => {
      try {
        setLoading(true);

        const response = await LectraAccionService.getLecturasAccion({
          accion_id: accionId,
        });

        if (!response.ok) {
          throw new Error(
            response.message || 'No se pudieron cargar las lecturas',
          );
        }

        if (!cancelled) {
          setFilas(Array.isArray(response.data) ? response.data : []);
        }
      } catch (error) {
        if (!cancelled) {
          notifyRef.current.error(
            error.message || 'Ocurrió un error al cargar las lecturas',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    cargarDatos();

    return () => {
      cancelled = true;
    };
  }, [accionId, navigate]);

  const columns = useMemo(
    () =>
      getColumns({
        onEditar: (row) => {
          openModal(MODALS.EDIT, row);
        },

        onImprimirPreaviso: (row) => {
          imprimirPreaviso({
            ...row,
            socio: accion.nombre_completo,
            codigo_interno: accion.codigo_interno,
          });
        },
      }),
    [],
  );

  if (!accion) {
    return null;
  }

  const precio = Number(accion.precio || 0);

  return (
    <>
      {' '}
      <div className="space-y-6">
        {/* ENCABEZADO */}

        {/* ENCABEZADO */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
              <BeakerIcon className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Historial de lecturas
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Consulta el historial de consumo de agua del socio.
              </p>
            </div>
          </div>

          {/* BOTONES DE ACCIONES */}
          <div className="flex flex-wrap items-center gap-2">
            {/* NUEVA LECTURA */}
            <button
              type="button"
              onClick={() => {
                openModal(MODALS.CREATE);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <PlusCircleIcon className="h-5 w-5" />
              Nueva lectura
            </button>

            {/* CORTE DE AGUA */}
            <button
              type="button"
              onClick={() => {
                console.log('Corte de agua para:', accion);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
            >
              <ScissorsIcon className="h-5 w-5" />
              Corte de agua
            </button>

            {/* VOLVER */}
            <button
              type="button"
              onClick={() => navigate('/admin/lecturas')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Volver
            </button>
          </div>
        </div>

        {/* INFORMACIÓN DEL SOCIO */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <UserCircleIcon className="h-5 w-5 text-blue-600" />

              <h3 className="font-semibold text-slate-800">
                Información del socio
              </h3>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Datos generales del titular de la lectura.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <InfoItem
              label="Nombre completo"
              value={accion.nombre_completo}
              icon={UserCircleIcon}
            />

            <InfoItem
              label="Código interno"
              value={accion.codigo_interno}
              icon={IdentificationIcon}
            />

            <InfoItem
              label="Calle"
              value={accion.nombre_calle}
              icon={MapPinIcon}
            />

            <InfoItem
              label="Tarifa"
              value={accion.nombre_tarifa}
              icon={TagIcon}
            />
          </div>
        </section>

        {/* RESUMEN DE LA LECTURA
      <section className="space-y-3">
        <div>
          <h3 className="font-semibold text-slate-800">
            Resumen de la lectura seleccionada
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Información correspondiente al periodo {accion.periodo}.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Lectura anterior"
            value={accion.lectura_anterior}
            description="Registro anterior del medidor"
            icon={ChartBarIcon}
          />

          <MetricCard
            label="Lectura actual"
            value={accion.lectura_actual}
            description="Último registro del medidor"
            icon={BeakerIcon}
          />

          <MetricCard
            label="Consumo"
            value={`${accion.consumo_m3} m³`}
            description="Consumo del periodo"
            icon={ChartBarIcon}
          />

          <MetricCard
            label="Precio"
            value={`Bs ${precio.toFixed(2)}`}
            description="Importe registrado"
            icon={BanknotesIcon}
          />
        </div>
      </section> */}

        {/* TABLA DE HISTORIAL */}
        <section className="space-y-3">
          <div>
            <h3 className="font-semibold text-slate-800">
              Historial de lecturas
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Registros de consumo asociados a este socio.
            </p>
          </div>

          <DataTableLocal columns={columns} data={filas} loading={loading} />
        </section>
      </div>
      <LecturaAccionModal
        onClose={closeModal}
        open={isModalOpen(MODALS.CREATE)}
        id={accion.id}
      />
    </>
  );
}

import {
  BeakerIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { LecturaService } from '../services';
import DataTableLocal from '../../../components/DataTableLocal';
import { getColumns } from '../colums';
import { useNotification } from '../../../providers/NotificationProvider';
import { useNavigate } from 'react-router-dom';

const normalizarTexto = (valor) =>
  String(valor ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export default function Lecturaspage() {
  const [filas, setFilas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const notify = useNotification();
  const navigate = useNavigate();

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);

      const response = await LecturaService.getAll();

      if (!response.ok) {
        throw new Error(response.message || 'No se pudo cargar las lecturas');
      }

      setFilas(Array.isArray(response?.data) ? response.data : []);
    } catch (e) {
      notify.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Filtrar registros mediante el buscador
  const filasFiltradas = useMemo(() => {
    const termino = normalizarTexto(busqueda);

    if (!termino) return filas;

    const palabras = termino.split(/\s+/);

    return filas.filter((fila) => {
      const campos = [
        fila.codigo_interno,
        fila.nombre_completo,
        fila.nombre_calle,
        fila.nombre_tarifa,
        fila.periodo,
        fila.lectura_actual,
        fila.consumo_m3,
        fila.precio,
      ];

      const contenido = normalizarTexto(campos.join(' '));

      return palabras.every((palabra) => contenido.includes(palabra));
    });
  }, [filas, busqueda]);

  const columns = useMemo(
    () =>
      getColumns({
        onVerLecturas: (accion) => {
          navigate('/admin/lectura/historial', {
            state: {
              accion,
            },
          });
        },
      }),
    [navigate],
  );

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600 shadow-sm">
            <BeakerIcon className="h-7 w-7" />
          </div>

          <div className="min-w-0">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Gestión de lecturas
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              Registra, consulta y administra las lecturas de consumo de agua de
              los socios.
            </p>
          </div>
        </div>
      </div>

      {/* Buscador */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar socio, código, calle..."
            aria-label="Buscar lecturas"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-11 text-sm text-slate-700 shadow-sm outline-none transition-all placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
          />

          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda('')}
              title="Limpiar búsqueda"
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Contador de registros */}
        {!loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            Mostrando
            <span className="font-semibold text-slate-700">
              {filasFiltradas.length}
            </span>
            de
            <span className="font-semibold text-slate-700">{filas.length}</span>
            registros
          </div>
        )}
      </div>

      {/* Tabla de lecturas */}
      <DataTableLocal
        columns={columns}
        data={filasFiltradas}
        loading={loading}
      />
    </div>
  );
}

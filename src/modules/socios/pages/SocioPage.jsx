import { useEffect, useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  UserGroupIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import SelectComponent from '../../../components/Select';

import ConfirmEstadoModal from '../../../components/ConfirmEstadoModal';
import SocioModal from './SocioModal';

import { SocioServices } from '../services';
import DataTableLocal from '../../../components/DataTableLocal';
import { MODALS, useModalManager } from '../../../hooks/useModalManager';
import { useNotification } from '../../../providers/NotificationProvider';

import { getColumns } from '../colums';
const estados = [
  { value: '', label: 'Todos' },
  { value: 'true', label: 'Activos' },
  { value: 'false', label: 'Inactivos' },
];

export default function SocioPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [estado, setEstado] = useState('');
  const notify = useNotification();

  const [changing, setChanging] = useState(false);

  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();

  const fetchSocios = async () => {
    try {
      setLoading(true);

      const response = await SocioServices.getAll();

      if (!response.ok) {
        throw new Error(response.message || 'No se pudo obtener los socios');
      }

      setData(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'No se pudieron cargar los socios',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSocios();
  }, []);

  const filteredData = useMemo(() => {
    const term = search.trim().toLowerCase();

    return data.filter((socio) => {
      const matchSearch =
        String(socio.ci_socio ?? '')
          .toLowerCase()
          .includes(term) || (socio.socio ?? '').toLowerCase().includes(term);

      const matchEstado = estado === '' || socio.estado === (estado === 'true');

      return matchSearch && matchEstado;
    });
  }, [data, search, estado]);

  const changeEstado = async () => {
    try {
      setChanging(true);
      const response = await SocioServices.cambiarEstado({
        id: modalState.data,
      });
      if (!response.ok) {
        throw new Error(response?.message || 'No se pudo cambiar el estado');
      }
      closeModal();
      notify.success('Se cambio el estado correctamente');
      fetchSocios();
    } catch (e) {
      closeModal();
      notify.error(
        e instanceof Error ? e.message : 'Algo salio mal, intentelo mas tarde',
      );
    } finally {
      setChanging(false);
    }
  };

  const columns = useMemo(
    () =>
      getColumns({
        onCambiarEstado: (id) => {
          openModal(MODALS.STATUS, id);
        },
        onEditar: (id) => {
          openModal(MODALS.EDIT, id);
        },
      }),
    [],
  );

  return (
    <>
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <UserGroupIcon className="h-7 w-7" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Gestión de socios
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Consulta, administra y actualiza la información de los socios
                registrados.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModal(MODALS.CREATE)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 active:bg-emerald-800"
          >
            <PlusIcon className="h-5 w-5" />
            Crear socio
          </button>
        </div>

        {/* Filtros */}
        <div className="grid items-end gap-4 border-t border-slate-100 p-5 md:grid-cols-[1fr_220px]">
          <div>
            <label
              htmlFor="search-socio"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Buscar socio
            </label>

            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                id="search-socio"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                }}
                placeholder="Buscar por CI o nombre completo..."
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </div>
          </div>

          <SelectComponent
            label="Estado"
            name="estado"
            value={estado}
            options={estados}
            onChange={(e) => {
              setEstado(e.target.value ?? '');
            }}
          />
        </div>
        <div className="relative z-0">
          <DataTableLocal
            data={filteredData}
            columns={columns}
            loading={loading}
          />
        </div>
      </section>
      <SocioModal
        open={isModalOpen(MODALS.CREATE)}
        onClose={closeModal}
        onSuccess={fetchSocios}
      />
      <SocioModal
        open={isModalOpen(MODALS.EDIT)}
        onClose={closeModal}
        onSuccess={fetchSocios}
        id={modalState.data}
        isEdit={true}
      />
      <ConfirmEstadoModal
        open={isModalOpen(MODALS.STATUS)}
        loading={changing}
        onClose={closeModal}
        type="status"
        onConfirm={changeEstado}
      />
    </>
  );
}

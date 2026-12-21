import { useEffect, useMemo, useState } from 'react';
import {
  MagnifyingGlassIcon,
  UserGroupIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import { useNotification } from '../../../../providers/NotificationProvider';

import { TipoAccionService } from '../services';
import DataTableLocal from '../../../../components/DataTableLocal';
import TipoAccionModal from './TipoAccionModal';

import { MODALS, useModalManager } from '../../../../hooks/useModalManager';
import { getColumns } from '../colums';

export default function TipoAccionPage() {
  const [filas, setFilas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const notify = useNotification();
  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();

  const fetchData = async () => {
    try {
      setLoading(true);

      const response = await TipoAccionService.getAll();
      if (!response.ok) {
        throw new Error(
          response.message || 'No se pudo obtener los tipos accion ',
        );
      }
      setFilas(response.data);
    } catch (e) {
      notify.error(
        e instanceof Error ? e.message : 'Algo salio mal, intentelo mas tarde',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    const term = search.trim().toLowerCase();

    return filas.filter((data) => {
      const matchSearch = String(data.nombre_tipo_accion ?? '')
        .toLowerCase()
        .includes(term);

      return matchSearch;
    });
  }, [filas, search]);

  const columns = useMemo(
    () =>
      getColumns({
        onEditar: (row) => {
          openModal(MODALS.EDIT, row);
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
                Gestión de tipos de accion
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Consulta, administra y actualiza la información de los tipos de
                accion registrados.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModal(MODALS.CREATE)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 active:bg-emerald-800"
          >
            <PlusIcon className="h-5 w-5" />
            Crear tipo accion
          </button>
        </div>
        <div className="grid items-end gap-4 border-t border-slate-100 p-5 md:grid-cols-[1fr_220px]">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Buscar tipo accion
            </label>

            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                }}
                placeholder="Buscar por nombre..."
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </div>
          </div>
        </div>
        <div className="relative z-0">
          <DataTableLocal
            data={filteredData}
            columns={columns}
            loading={loading}
          />
        </div>
      </section>

      <TipoAccionModal
        open={isModalOpen(MODALS.CREATE)}
        onClose={closeModal}
        onSuccess={fetchData}
      />
      <TipoAccionModal
        open={isModalOpen(MODALS.EDIT)}
        onClose={closeModal}
        onSuccess={fetchData}
        row={modalState.data}
        isEdit={true}
      />
    </>
  );
}

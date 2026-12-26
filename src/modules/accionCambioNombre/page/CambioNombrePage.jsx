import { PlusIcon, BeakerIcon } from '@heroicons/react/24/outline';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CambioNombreServices } from '../services';
import DataTable from '../../../components/DataTable';
import { getColumns } from '../colums';
import { MODALS, useModalManager } from '../../../hooks/useModalManager';
import { toast } from 'react-toastify';
import CambioNombreModal from './CambioNombreModal';

export default function CambioNombrePage({ tipo_servicio }) {
  const [filas, setFilas] = useState([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);
      const response = await CambioNombreServices.getAll({
        page,
        limit,
        tipo_servicio,
        search: '',
      });

      if (!response.ok) {
        throw new Error(response.message || 'No se pudo cargar las calle');
      }

      setFilas(Array.isArray(response.data.data) ? response.data.data : []);

      setTotalItems(response.data.pagination.total);
      setTotalPages(response.data.pagination.totalPages);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : 'Algo salio mal, intentelo mas tarde',
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const columns = useMemo(() => getColumns(), []);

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
                GESTION DE CAMBIOS DE NOMBRE
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModal(MODALS.CREATE)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 active:bg-emerald-800"
          >
            <PlusIcon className="h-5 w-5" />
            CAMBIAR NOMBRE A LA ACCION
          </button>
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
      <CambioNombreModal
        onClose={closeModal}
        open={isModalOpen(MODALS.CREATE)}
        tipo_servicio={tipo_servicio}
        onSuccess={cargarDatos}
      />
    </>
  );
}

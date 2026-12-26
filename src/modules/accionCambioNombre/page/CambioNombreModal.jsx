import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { XMarkIcon } from '@heroicons/react/24/outline';

import ElegantInput from '../../../components/ElegantInput';
import SelectComponent from '../../../components/Select';
import ConfirmEstadoModal from '../../../components/ConfirmEstadoModal';
import { CambioNombreServices } from '../services';

import AsyncSelectComponent from '../../../components/AsyncSelectComponent';

import { useNotification } from '../../../providers/NotificationProvider';
import { MODALS, useModalManager } from '../../../hooks/useModalManager';

import { cambioNombreSchema } from '../schema';

const initalForm = () => ({
  accion_id: '',
  socio_nuevo_id: '',
  tipo: '',
  observacion: '',
  monto: '',
});

const optionTipos = [
  { value: 'FAMILIAR', label: 'Familiar' },
  { value: 'AJENO', label: 'Ajeno' },
];

export default function CambioNombreModal({
  open,
  onClose,
  onSuccess,
  tipo_servicio,
}) {
  const [form, setForm] = useState(initalForm());
  const [errors, setErrors] = useState({});
  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();
  const [loadingSave, setLoadingSave] = useState(false);

  const notify = useNotification();

  const [searchSocio, setSearchSocio] = useState('');
  const [loadingSocio, setLoadingSocio] = useState(false);
  const [optionSocio, setOptionSocio] = useState([]);

  const [searchAccion, setSearchAccion] = useState('');
  const [loadingAccion, setLoadingAccion] = useState(false);
  const [optionAccion, setOptionAccion] = useState([]);

  const handleChange = ({ target }) => {
    const { name, value } = target;
    const camposMayusculas = ['observacion'];

    setForm((prev) => ({
      ...prev,
      [name]: camposMayusculas.includes(name) ? value.toUpperCase() : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  useEffect(() => {
    if (!open) return;
    const termino = searchSocio.trim();

    if (termino.length < 3) {
      setOptionSocio([]);
      setLoadingSocio(false);
      return;
    }

    let ignore = false;

    setLoadingSocio(true);
    setOptionSocio([]);

    const timeout = setTimeout(async () => {
      try {
        const response = await CambioNombreServices.getSocios({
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

  useEffect(() => {
    if (!open) return;
    const termino = searchAccion.trim();

    if (termino.length < 3) {
      setOptionAccion([]);
      setLoadingSocio(false);
      return;
    }

    let ignore = false;

    setLoadingAccion(true);
    setOptionAccion([]);

    const timeout = setTimeout(async () => {
      try {
        const response = await CambioNombreServices.getAcciones({
          search: termino,
          tipo_servicio,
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
          setLoadingAccion(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timeout);
      ignore = true;
    };
  }, [searchAccion, open]);

  const handleClose = () => {
    setForm(initalForm());
    setErrors({});
    onClose();
  };

  const handleValidated = () => {
    const result = cambioNombreSchema.safeParse(form);

    if (!result.success) {
      const { fieldErrors } = result.error.flatten();
      setErrors(fieldErrors);
      toast.error('Datos incorrectos');
      return;
    }

    openModal(MODALS.CONFIRM, result.data);
  };

  const handleSubmit = async () => {
    setLoadingSave(true);
    try {
      const response = await CambioNombreServices.create({
        payload: { ...modalState.data, tipo_servicio },
      });
      if (!response.ok) {
        throw new Error(
          response?.message || 'No se pudo cambiar de nombre a la accion',
        );
      }
      closeModal();
      notify.success(response.message);
      onSuccess();
      onClose();
    } catch (error) {
      closeModal();
      notify.error(error.message || 'Aglo salio mal intentelo mas tarde');
    } finally {
      setLoadingSave(false);
    }
  };

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center 
        bg-slate-950/30 p-4 backdrop-blur-xs"
      >
        <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {'CAMBIAR NOMBRE DE LA ACCION'}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 p-6 md:grid-cols-2">
            <AsyncSelectComponent
              label="SELECCIONE UNA ACCION"
              name="accion_id"
              placeholder="Buscar por nombre o cédula..."
              options={optionAccion}
              value={form?.accion_id}
              isLoading={loadingAccion}
              onSearch={setSearchAccion}
              onChange={handleChange}
              error={errors?.accion_id}
            />
            <AsyncSelectComponent
              label="SELECCIONA UN SOCIO"
              name="socio_nuevo_id"
              placeholder="Buscar por nombre o cédula..."
              options={optionSocio}
              value={form.socio_nuevo_id}
              isLoading={loadingSocio}
              onSearch={setSearchSocio}
              onChange={handleChange}
              error={errors?.socio_nuevo_id}
            />
            <SelectComponent
              label="SELECCION UN TIPO"
              name={'tipo'}
              error={errors?.tipo}
              onChange={handleChange}
              value={form.tipo}
              options={optionTipos}
            />
            <ElegantInput
              error={errors?.monto}
              name={'monto'}
              onChange={handleChange}
              label={'INGRESE UN MONTO'}
              value={form.monto}
              type="number"
            />
            <ElegantInput
              error={errors?.observacion}
              name={'observacion'}
              onChange={handleChange}
              label={'OBSERVACION'}
              value={form.observacion}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancelar
            </button>
            <button
              className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              onClick={handleValidated}
            >
              CAMBIAR NOMBRE A LA ACCION
            </button>
          </div>
        </div>
      </div>
      <ConfirmEstadoModal
        open={isModalOpen(MODALS.CONFIRM)}
        onClose={closeModal}
        onConfirm={handleSubmit}
        loading={loadingSave}
        type="confirm"
      />
    </>
  );
}

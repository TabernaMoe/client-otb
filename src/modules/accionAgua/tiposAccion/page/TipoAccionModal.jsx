import { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { getChangedFields } from '.././../../../helper/getChangedFields';
import ElegantInput from '../../../../components/ElegantInput';
import { TipoAccionService } from '../services';
import { tipoAccionSchema } from '../schema';
import { useNotification } from '../../../../providers/NotificationProvider';
import ConfirmEstadoModal from '../../../../components/ConfirmEstadoModal';
import { MODALS, useModalManager } from '../../../../hooks/useModalManager';
import Loading from '../../../../components/Loading';

const initialForm = () => ({
  nombre_tipo_accion: '',
});

export default function TipoAccionModal({
  open,
  isEdit,
  row,
  onClose,
  onSuccess,
}) {
  const [form, setForm] = useState(initialForm());
  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();
  const [originalForm, setOriginalForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const notify = useNotification();

  useEffect(() => {
    (async () => {
      if (!open) return;
      setLoading(true);
      try {
        setForm(initialForm());
        setErrors({});

        if (isEdit && row) {
          setForm(row);
          setOriginalForm(row);
        }
      } catch (e) {
        notify.error(
          e instanceof Error
            ? e.message
            : 'Algo salio mal, intentelo mas tarde',
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [open, isEdit, row]);

  if (!open) return null;

  const handleChange = ({ target }) => {
    const { name, value } = target;
    const camposMayusculas = ['nombre_tipo_accion'];

    setForm((prev) => ({
      ...prev,
      [name]: camposMayusculas.includes(name) ? value.toUpperCase() : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleValidated = () => {
    const payload = isEdit ? getChangedFields(originalForm, form) : form;
    if (isEdit && Object.keys(payload).length === 0) {
      notify.info('No realizaste ningún cambio');
      return;
    }
    const result = tipoAccionSchema.safeParse(payload);

    if (!result.success) {
      const { fieldErrors } = result.error.flatten();
      setErrors(fieldErrors);
      toast.error('Datos incorrectos');
      return;
    }
    openModal(isEdit ? MODALS.EDIT : MODALS.CREATE, result.data);
  };

  const handleSubmit = async () => {
    setLoadingSave(true);
    try {
      const response = isEdit
        ? await TipoAccionService.update({
            id: row.id,
            payload: modalState.data,
          })
        : await TipoAccionService.create({ payload: modalState.data });

      if (!response.ok) {
        throw new Error(
          response.message ||
            (isEdit ? 'No se pudo editar' : 'No se pudo guardar'),
        );
      }
      closeModal();
      notify.success(response.message);
      onSuccess();
      onClose();
    } catch (e) {
      closeModal();
      notify.error(e.message || 'Algo salio mal, intentenlo mas tarde');
    } finally {
      setLoadingSave(false);
    }
  };

  if (loading) {
    return (
      <Loading
        variant="fullscreen"
        size="lg"
        message="Cargando información del socio..."
      />
    );
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center 
      bg-slate-950/30 p-4 backdrop-blur-xs"
      >
        <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isEdit ? 'Editar tipo accion' : 'Nuevo tipo acicon'}
              </h2>
              <p className="text-sm text-slate-500">Información.</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 p-6 md:grid-cols-1">
            <ElegantInput
              label="NOMBRE TIPO ACCION"
              name="nombre_tipo_accion"
              value={form.nombre_tipo_accion}
              onChange={handleChange}
              error={errors?.nombre_tipo_accion}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancelar
            </button>
            <button
              className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              onClick={handleValidated}
            >
              {isEdit ? 'Guardar cambios' : 'Registrar'}
            </button>
          </div>
        </div>
      </div>
      <ConfirmEstadoModal
        open={isModalOpen(isEdit ? MODALS.EDIT : MODALS.CREATE)}
        loading={loadingSave}
        onConfirm={handleSubmit}
        onClose={closeModal}
        type={isEdit ? MODALS.EDIT : MODALS.CREATE}
      />
    </>
  );
}

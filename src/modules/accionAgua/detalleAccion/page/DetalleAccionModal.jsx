import { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import ElegantInput from '../../../../components/ElegantInput';
import SelectComponent from '../../../../components/Select';
import { DetalleAccionService } from '../services';
import { detalleAccionSchema, detalleAccionUpdateSchema } from '../schema';
import { useNotification } from '../../../../providers/NotificationProvider';
import ConfirmEstadoModal from '../../../../components/ConfirmEstadoModal';
import { MODALS, useModalManager } from '../../../../hooks/useModalManager';
import { getChangedFields } from '../../../../helper/getChangedFields';
import Loading from '../../../../components/Loading';

const initialForm = () => ({
  tipo_accion_id: '',
  nombre_accion: '',
  precio_accion: '',
  tipo_cobro: '',
});

export default function SocioModal({ open, isEdit, id, onClose, onSuccess }) {
  const [form, setForm] = useState(initialForm());
  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();
  const [originalForm, setOriginalForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const notify = useNotification();

  //
  const [optionTiposAccion, setOptionTipoAccion] = useState([]);

  useEffect(() => {
    (async () => {
      if (!open) return;
      setLoading(true);
      try {
        setForm(initialForm());
        setErrors({});
        const responseTipoAccion =
          await DetalleAccionService.getSelectTipoAccion();
        if (!responseTipoAccion.ok) {
          throw new Error(
            responseTipoAccion?.message ||
              'No se pudo obtener los tipos de accion',
          );
        }
        setOptionTipoAccion(
          Array.isArray(responseTipoAccion.data) ? responseTipoAccion.data : [],
        );
        if (isEdit && id) {
          const response = await DetalleAccionService.getById({ id });
          if (!response.ok) {
            throw new Error(
              response?.message || 'No se pudo obtener el registro',
            );
          }
          setForm(response.data);
          setOriginalForm(response.data);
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
  }, [open, isEdit, id]);

  if (!open) return null;

  const handleChange = ({ target }) => {
    const { name, value } = target;
    const camposMayusculas = ['nombre_accion'];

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
    const result = isEdit
      ? detalleAccionUpdateSchema.safeParse(payload)
      : detalleAccionSchema.safeParse(payload);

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
        ? await DetalleAccionService.update({ id, payload: modalState.data })
        : await DetalleAccionService.create({ payload: modalState.data });
      if (!response.ok) {
        throw new Error(
          response?.message ||
            (isEdit ? 'No sepudo editar' : 'No se pudo crear'),
        );
      }

      closeModal();
      notify.success(response.message);
      onSuccess();
      onClose();
    } catch (error) {
      closeModal();
      notify.error(
        error.response?.data?.message || 'No se pudo guardar el socio',
      );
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
        <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isEdit ? 'Editar detalle accion' : 'Nuevo detalle accion'}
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

          <div className="grid gap-4 p-6 md:grid-cols-2">
            <SelectComponent
              label="SELECCION UN TIPO DE ACCION"
              name="tipo_accion_id"
              value={form.tipo_accion_id}
              onChange={handleChange}
              options={optionTiposAccion}
              error={errors?.tipo_accion_id}
            />
            <ElegantInput
              label="NOMRE DEL DETALLE DE LA ACCION"
              name="nombre_accion"
              value={form.nombre_accion}
              onChange={handleChange}
              error={errors?.nombre_accion}
            />
            <ElegantInput
              label="PRECIO"
              name="precio_accion"
              value={form.precio_accion}
              onChange={handleChange}
              error={errors?.precio_accion}
            />
            <SelectComponent
              label="SELECCION UN TIPO DE COBRO"
              name="tipo_cobro"
              value={form.tipo_cobro}
              onChange={handleChange}
              options={[
                { value: 'UNICO', label: 'UNICO' },
                { value: 'MENSUAL', label: 'MENSUAL' },
              ]}
              error={errors?.tipo_cobro}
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
              {isEdit ? 'Guardar cambios' : 'Registrar socio'}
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

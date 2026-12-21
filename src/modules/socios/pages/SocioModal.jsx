import { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import ElegantInput from '../../../components/ElegantInput';
import SelectComponent from '../../../components/Select';
import { SocioServices } from '../services';
import { socioSchema, socioUpdateSchema } from '../schema';
import { useNotification } from '../../../providers/NotificationProvider';
import ConfirmEstadoModal from '../../../components/ConfirmEstadoModal';
import { MODALS, useModalManager } from '../../../hooks/useModalManager';
import { getChangedFields } from '../../../helper/getChangedFields';
import Loading from '../../../components/Loading';

const initialForm = () => ({
  cedula_identidad: '',
  ci_expedido: '',
  nombres: '',
  primer_apellido: '',
  segundo_apellido: '',
  numero_celular: '',
  genero: '',
});

const expedidos = [
  ['LP', 'LA PAZ'],
  ['CB', 'COCHABAMBA'],
  ['SC', 'SANTA CRUZ'],
  ['OR', 'ORURO'],
  ['PT', 'POTOSI'],
  ['TJ', 'TARIJA'],
  ['CH', 'CHUQUISACA'],
  ['BN', 'BENI'],
  ['PD', 'PANDO'],
].map(([value, label]) => ({ value, label }));

const generos = [
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'FEMENINO', label: 'Femenino' },
];

export default function SocioModal({ open, isEdit, id, onClose, onSuccess }) {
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

        if (isEdit && id) {
          const response = await SocioServices.getById({ id });
          if (!response.ok) {
            throw new Error(response?.message || 'No se pudo obtener al socio');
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
    const camposMayusculas = ['nombres', 'primer_apellido', 'segundo_apellido'];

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
      ? socioUpdateSchema.safeParse(payload)
      : socioSchema.safeParse(payload);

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
        ? await SocioServices.update(id, modalState.data)
        : await SocioServices.create(modalState.data);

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
                {isEdit ? 'Editar socio' : 'Nuevo socio'}
              </h2>
              <p className="text-sm text-slate-500">
                Información personal y de contacto.
              </p>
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
            <ElegantInput
              label="CEDULA IDENTIDAD"
              name="cedula_identidad"
              value={form.cedula_identidad}
              onChange={handleChange}
              error={errors?.cedula_identidad}
            />
            <SelectComponent
              label="EXPEDIDO"
              name="ci_expedido"
              value={form.ci_expedido}
              onChange={handleChange}
              options={expedidos}
              error={errors?.ci_expedido}
            />
            <ElegantInput
              label="NOMBRES"
              name="nombres"
              value={form.nombres}
              onChange={handleChange}
              error={errors?.nombres}
            />
            <ElegantInput
              label="APELLIDO PATERNO"
              name="primer_apellido"
              value={form.primer_apellido}
              onChange={handleChange}
              error={errors?.primer_apellido}
            />
            <ElegantInput
              label="APELLIDO MATERNO"
              name="segundo_apellido"
              value={form.segundo_apellido}
              onChange={handleChange}
              error={errors?.segundo_apellido}
            />
            <ElegantInput
              label="CELULAR"
              name="numero_celular"
              type="number"
              value={form.numero_celular}
              onChange={handleChange}
              error={errors?.numero_celular}
            />
            <SelectComponent
              label="GENERO"
              name="genero"
              value={form.genero}
              onChange={handleChange}
              options={generos}
              error={errors?.genero}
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

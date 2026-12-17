import { useEffect, useState } from 'react';

import {
  XMarkIcon,
  PlusCircleIcon,
  PencilSquareIcon,
  ReceiptPercentIcon,
  BanknotesIcon,
  CalendarDaysIcon,
  CheckIcon,
  PlusIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

import { getChangedFields } from '../../../../helper/getChangedFields';
import { toast } from 'react-toastify';
import { MODALS, useModalManager } from '../../../../hooks/useModalManager';
import ConfirmEstadoModal from '../../../../components/ConfirmEstadoModal';
import ElegantInput from '../../../../components/ElegantInput';

import { useNotification } from '../../../../providers/NotificationProvider';
import { lecturaSchema } from '../schema';

const INITIAL_FORM = {
  lectura_actual: '',
  observacion: '',
};

export default function LecturaAccionModal({
  open,
  onClose,
  isEdit = false,
  id,
  dataLoad,
}) {
  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [loading, setLoading] = useState(false);
  const [originalForm, setOriginalForm] = useState({});
  const [errors, setErrors] = useState({});

  const [loadingSave, setLoadingSave] = useState(false);

  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();

  const Icon = isEdit ? PencilSquareIcon : PlusCircleIcon;

  // CAMBIAR VALORES
  const handleChange = (eventOrName, value) => {
    const field =
      typeof eventOrName === 'string'
        ? { name: eventOrName, value }
        : (eventOrName.target ?? eventOrName);

    const { name, value: newValue } = field;

    setForm((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));
  };

  const handleValidated = () => {
    const payload = isEdit ? getChangedFields(originalForm, form) : form;
    if (isEdit && Object.keys(payload).length === 0) {
      toast.info('No realizaste ningún cambio');
      return;
    }
    const result = lecturaSchema.safeParse(payload);

    if (!result.success) {
      const { fieldErrors } = result.error.flatten();
      setErrors(fieldErrors);
      toast.error('Datos incorrectos');

      return;
    }
    openModal(isEdit ? MODALS.EDIT : MODALS.CREATE, result.data);
  };

  if (!open) return;
  return (
    <>
      <div
        className="
        fixed inset-0 z-50
        flex items-center justify-center
        bg-slate-900/50 p-4
        backdrop-blur-sm"
      >
        <div
          className="
          flex max-h-[90dvh] w-full max-w-2xl flex-col
          overflow-hidden rounded-2xl
          border border-slate-200
          bg-white shadow-2xl"
        >
          {/* CABECERA */}
          <div className="flex shrink-0 items-start gap-3 border-b border-slate-100 px-6 py-5">
            <div
              className={`
              flex h-11 w-11 shrink-0
              items-center justify-center rounded-xl
              ${
                isEdit
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-emerald-50 text-emerald-700'
              }
            `}
            >
              <Icon className="h-6 w-6" />
            </div>

            <div className="flex-1">
              <h2
                id="egreso-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                {isEdit ? 'Editar lectura' : 'Registrar nuevo lectura'}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {isEdit
                  ? 'Actualiza la información del lectura registrado.'
                  : 'Completa la información de la lectura realizado.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="
              rounded-lg p-2 text-slate-400
              transition-colors
              hover:bg-slate-100 hover:text-slate-700
              disabled:opacity-50
            "
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="grid gap-5 md:grid-cols-1">
                <ElegantInput
                  label={'LECTURA ACTUAL'}
                  name="lectura_actual"
                  value={form.lectura_actual}
                  onChange={handleChange}
                  error={errors.lectura_actual}
                />
                <ElegantInput
                  label={'OSERVACION'}
                  name="observacion"
                  value={form.observacion}
                  onChange={handleChange}
                  error={errors.observacion}
                />
              </div>
            </div>

            {/* FOOTER */}
            <div
              className="
              flex shrink-0 flex-wrap items-center justify-end gap-3
              border-t border-slate-100
              bg-slate-50 px-6 py-4
            "
            >
              <button
                type="button"
                onClick={onClose}
                className="
                rounded-lg border border-slate-200
                bg-white px-4 py-2.5
                text-sm font-semibold text-slate-600
                transition-colors hover:bg-slate-100
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
              >
                Cancelar
              </button>

              <button
                onClick={handleValidated}
                disabled={loading || (isEdit && !id)}
                className="
                inline-flex items-center justify-center gap-2
                rounded-lg bg-emerald-700
                px-4 py-2.5 text-sm font-semibold text-white
                transition-all duration-200
                hover:bg-emerald-800
                active:scale-95
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
              >
                {isEdit ? (
                  <CheckIcon className="h-4 w-4" />
                ) : (
                  <PlusIcon className="h-4 w-4" />
                )}
                {isEdit ? 'Guardar cambios' : 'Registrar egreso'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

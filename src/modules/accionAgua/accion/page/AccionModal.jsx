import { useEffect, useState, useMemo } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import ElegantInput from '../../../../components/ElegantInput';
import SelectComponent from '../../../../components/Select';
import AsyncSelectComponent from '../../../../components/AsyncSelectComponent';
import { AccionAguaService } from '../services';
import { accionSchema, accionUpdateSchema } from '../schema';
import { useNotification } from '../../../../providers/NotificationProvider';
import ConfirmEstadoModal from '../../../../components/ConfirmEstadoModal';
import { MODALS, useModalManager } from '../../../../hooks/useModalManager';
import { getChangedFields } from '../../../../helper/getChangedFields';
import Loading from '../../../../components/Loading';
import SelectableCards from '../../../../components/SelectableCards';

const initialForm = () => ({
  socio_id: '',
  calle_id: '',
  tarifa_id: '',
  nro_medidor: '',
  direccion: '',
  observacion: '',
  estado: '',
  detallesAccion: [],
});

export default function AccionModal({ open, isEdit, id, onClose, onSuccess }) {
  const [form, setForm] = useState(initialForm());
  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();
  const [originalForm, setOriginalForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const notify = useNotification();

  //
  const [optionCalles, setOptionCalles] = useState([]);
  const [optionTarifas, setOptionTarifas] = useState([]);
  //
  const [optionTipoAccion, setOptionTipoAccion] = useState([]);
  const [selectTipoAccion, setSelectTipoAccion] = useState(null);
  //
  const [optionDetalleAccion, setOptionDetalleAccion] = useState([]);
  const [loadingDetalleAccion, setLoadingDetalleAccion] = useState(false);
  //
  const [searchSocio, setSearchSocio] = useState('');
  const [loadingSocio, setLoadingSocio] = useState(false);
  const [optionSocio, setOptionSocio] = useState([]);

  const [detallesOriginales, setDetallesOriginales] = useState([]);
  const [nombreSocio, setNombreSocio] = useState('');
  const bloqueados = useMemo(
    () =>
      new Set(
        detallesOriginales
          .filter((d) => d.estado !== 'PENDIENTE')
          .map((d) => String(d.id)),
      ),
    [detallesOriginales],
  );
  const opcionesDetalleAccion = useMemo(
    () =>
      optionDetalleAccion.map((op) => {
        const original = detallesOriginales.find(
          (d) => String(d.id) === String(op.value),
        );
        return {
          ...op,
          value: original?.id ?? op.value,
          disabled: Boolean(op.disabled || bloqueados.has(String(op.value))),
        };
      }),
    [optionDetalleAccion, detallesOriginales, bloqueados],
  );

  useEffect(() => {
    if (!open) return;
    let ignore = false;
    (async () => {
      setDetallesOriginales([]);
      setNombreSocio('');
      setOriginalForm(null);
      setSearchSocio('');
      setOptionSocio([]);
      setLoading(true);
      try {
        setForm(initialForm());
        setErrors({});
        setSelectTipoAccion(null);

        const [responseCalle, responseTarfifa, responseTipoAccion] =
          await Promise.all([
            AccionAguaService.getCalles(),
            AccionAguaService.getTarifas(),
            AccionAguaService.getTiposAccion(),
          ]);
        if (ignore) return;
        if (!responseCalle.ok) {
          throw new Error(
            responseCalle.message || 'No se pudo obtener las calles',
          );
        }
        if (!responseTarfifa.ok) {
          throw new Error(
            responseTarfifa.message || 'No se pudo obtener las tarifas',
          );
        }
        if (!responseTipoAccion.ok) {
          throw new Error(
            responseTipoAccion.message ||
              'No se pudo obtener los tipos de accion',
          );
        }
        setOptionCalles(
          Array.isArray(responseCalle.data) ? responseCalle.data : [],
        );
        setOptionTarifas(
          Array.isArray(responseTarfifa.data) ? responseTarfifa.data : [],
        );
        setOptionTipoAccion(
          Array.isArray(responseTipoAccion.data) ? responseTipoAccion.data : [],
        );
        if (isEdit && id) {
          const response = await AccionAguaService.getById({ id });
          console.log(response.data);
          if (ignore) return;
          if (!response.ok)
            throw new Error(response.message || 'No se pudo obtener la acción');
          const data = response.data;
          const detalles = data.detallesAccion ?? [];
          if (!Array.isArray(detalles) || detalles.some((d) => d?.id == null)) {
            throw new Error('Formato de detalles incorrecto');
          }
          const registro = initialForm();
          for (const campo of Object.keys(registro)) {
            registro[campo] = data[campo] ?? registro[campo];
          }
          registro.detallesAccion = detalles.map((d) => d.id);
          setNombreSocio(data.socio ?? '');
          setDetallesOriginales(detalles);
          const tipo = responseTipoAccion.data?.find(
            (op) => String(op.value) === String(data.tipo_accion_id),
          );
          setSelectTipoAccion(tipo?.value ?? data.tipo_accion_id ?? null);
          setForm(registro);
          setOriginalForm(registro);
        }
      } catch (e) {
        if (!ignore) notify.error(e.message || 'No se pudo cargar la acción');
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [open, isEdit, id]);

  useEffect(() => {
    if (!open || selectTipoAccion == null) {
      setOptionDetalleAccion([]);
      setLoadingDetalleAccion(false);
      return;
    }

    let ignore = false;

    const cargarDetalles = async () => {
      try {
        setLoadingDetalleAccion(true);
        setOptionDetalleAccion([]);

        const response = await AccionAguaService.getDetallesAccion({
          id: selectTipoAccion,
        });

        if (ignore) return;

        if (!response.ok) {
          throw new Error(
            response?.message ||
              'No se pudieron obtener los detalles de acción',
          );
        }

        setOptionDetalleAccion(
          Array.isArray(response.data) ? response.data : [],
        );
      } catch (e) {
        if (ignore) return;

        setOptionDetalleAccion([]);

        notify.error(
          e instanceof Error
            ? e.message
            : 'No se pudieron obtener los detalles de acción',
        );
      } finally {
        if (!ignore) {
          setLoadingDetalleAccion(false);
        }
      }
    };

    cargarDetalles();

    return () => {
      ignore = true;
    };
  }, [selectTipoAccion, open]);

  useEffect(() => {
    if (!open || isEdit) return;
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
        const response = await AccionAguaService.getSocios({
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
  }, [searchSocio, isEdit, open]);

  if (!open) return null;

  const handleChange = ({ target }) => {
    const { name, value } = target;
    if (
      name === 'detallesAccion' &&
      [...bloqueados].some((id) => !value.some((v) => String(v) === id))
    ) {
      notify.error(
        'Solo puedes quitar detalles registrados en estado PENDIENTE',
      );
      return;
    }
    const camposMayusculas = ['direccion', 'observacion'];

    setForm((prev) => ({
      ...prev,
      [name]: camposMayusculas.includes(name) ? value.toUpperCase() : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleValidated = () => {
    if (isEdit && !originalForm) return;
    const payload = isEdit ? getChangedFields(originalForm, form) : form;
    if (isEdit && Object.keys(payload).length === 0) {
      notify.info('No realizaste ningún cambio');
      return;
    }
    const result = isEdit
      ? accionUpdateSchema.safeParse(payload)
      : accionSchema.safeParse(payload);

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
        ? await AccionAguaService.update({ id, payload: modalState.data })
        : await AccionAguaService.create({ payload: modalState.data });
      if (!response.ok) {
        throw new Error(
          response?.message ||
            (isEdit ? 'No se pudo editar' : 'No se pudo crear'),
        );
      }

      closeModal();
      notify.success(response.message);

      onSuccess();
      handleClose();
    } catch (error) {
      closeModal();
      notify.error(
        error.response?.data?.message || 'No se pudo guardar la acción',
      );
    } finally {
      setLoadingSave(false);
    }
  };

  const resetForm = () => {
    setDetallesOriginales([]);
    setNombreSocio('');
    // FORMULARIO
    setForm(initialForm());
    setOriginalForm(null);
    setErrors({});

    // TIPO DE ACCIÓN
    setSelectTipoAccion(null);
    setOptionTipoAccion([]);

    // DETALLES DE ACCIÓN
    setOptionDetalleAccion([]);
    setLoadingDetalleAccion(false);

    // SOCIOS
    setSearchSocio('');
    setOptionSocio([]);
    setLoadingSocio(false);

    // CALLES Y TARIFAS
    setOptionCalles([]);
    setOptionTarifas([]);

    // LOADING
    setLoading(false);
    setLoadingSave(false);
  };
  const handleClose = () => {
    resetForm();
    onClose();
  };
  if (loading) {
    return (
      <Loading
        variant="fullscreen"
        size="lg"
        message="Cargando información de la acción..."
      />
    );
  }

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
                {isEdit ? 'Editar acción' : 'Nueva acción'}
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
            {!isEdit ? (
              <AsyncSelectComponent
                label="SOCIO"
                name="socio_id"
                placeholder="Buscar por nombre o cédula..."
                options={optionSocio}
                value={form?.socio_id}
                isLoading={loadingSocio}
                onSearch={setSearchSocio}
                onChange={handleChange}
                error={errors?.socio_id}
              />
            ) : (
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                SOCIO
                <input
                  readOnly
                  value={nombreSocio}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                />
              </label>
            )}
            <SelectComponent
              label="SELECCIONA UNA CALLE"
              name="calle_id"
              value={form.calle_id}
              onChange={handleChange}
              options={optionCalles}
              error={errors?.calle_id}
            />
            <SelectComponent
              label="SELECCIONA UNA TARIFA"
              name="tarifa_id"
              value={form.tarifa_id}
              onChange={handleChange}
              options={optionTarifas}
              error={errors?.tarifa_id}
            />
            <ElegantInput
              label="INGRESE NUMERO DE MEDIDOR"
              name="nro_medidor"
              value={form.nro_medidor}
              onChange={handleChange}
              error={errors?.nro_medidor}
            />
            <ElegantInput
              label="INGRESE DIRECCION"
              name="direccion"
              value={form.direccion}
              onChange={handleChange}
              error={errors?.direccion}
            />{' '}
            <ElegantInput
              label="INGRESE OBSERVACION"
              name="observacion"
              value={form.observacion}
              onChange={handleChange}
              error={errors?.observacion}
            />
            <SelectComponent
              label="SELECCIONA UN ESTADO"
              name="estado"
              value={form.estado}
              onChange={handleChange}
              options={[
                { value: 'PASIVO', label: 'PASIVO' },
                { value: 'ACTIVO', label: 'ACTIVO' },
                { value: 'ANULADO', label: 'ANULADO' },
              ]}
              error={errors?.estado}
            />
            <div className="md:col-span-2">
              <SelectableCards
                label={'Seleccione un tipo de acción'}
                options={optionTipoAccion}
                disabled={isEdit}
                value={selectTipoAccion}
                onChange={(e) => {
                  if (isEdit || e.target.value === selectTipoAccion) return;
                  setSelectTipoAccion(e.target.value);
                  setOptionDetalleAccion([]);
                  handleChange({
                    target: { name: 'detallesAccion', value: [] },
                  });
                }}
              />
            </div>
            <div className="md:col-span-2">
              <SelectableCards
                name={'detallesAccion'}
                label={'Seleccione uno o varios detalles de acción'}
                options={opcionesDetalleAccion}
                value={form.detallesAccion}
                onChange={handleChange}
                error={errors?.detallesAccion}
                multiple={true}
                required
                loading={loadingDetalleAccion}
              />
            </div>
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
              {isEdit ? 'Guardar cambios' : 'Registrar acción'}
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

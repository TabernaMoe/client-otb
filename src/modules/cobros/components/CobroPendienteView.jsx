import { useMemo, useRef, useState } from 'react';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';

import { CobrosServices } from '../services/cobros.services';
import { validatePagoCobro } from '../schema/cobros.schema';

import SocioSelector from './SocioSelector';
import CobrosPendientes from './CobrosPendientes';
import ResumenCobro from './ResumenCobro';
import FormularioPago from './FormularioPago';
import QrPagoModal from './QrPagoModal';

import { imprimirRecibo } from '../reciboPdf/generarReciboHTML.js';

const initialForm = {
  socio_id: '',
  monto: '',
  cobros: [],
  metodo_pago: 'EFECTIVO',
};

export default function CobroPendienteView({
  tipoCobro = null,
  title,
  description,
}) {
  // SOCIO
  const [selectedSocio, setSelectedSocio] = useState(null);

  // COBROS
  const [cobros, setCobros] = useState([]);
  const [loadingCobros, setLoadingCobros] = useState(false);

  // FORMULARIO
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // MENSAJES
  const [message, setMessage] = useState(null);

  // QR
  const [qrPago, setQrPago] = useState(null);

  // CONTROL DE PETICIONES SIMULTÁNEAS
  const requestRef = useRef(0);

  // ==========================================
  // SELECCIONAR SOCIO Y OBTENER SUS COBROS
  // ==========================================
  const openSocio = async (socio, conservarMensaje = false) => {
    if (socio?.value == null) return;

    const requestId = ++requestRef.current;

    const socioId = socio.value;

    setSelectedSocio({
      id: socioId,
      value: socioId,
      label: socio.label,
      nombre_completo: socio.label,
    });

    setCobros([]);
    setErrors({});

    if (!conservarMensaje) {
      setMessage(null);
    }

    setForm({
      ...initialForm,
      socio_id: socioId,
    });

    setLoadingCobros(true);

    try {
      const response = await CobrosServices.getSocioCobros(socioId);

      if (requestId !== requestRef.current) return;

      if (!response.ok) {
        throw new Error(
          response.message || 'No se pudieron obtener los cobros del socio',
        );
      }

      // OBTENER DIRECTAMENTE EL ARREGLO DE COBROS
      const todosCobros = Array.isArray(response.data) ? response.data : [];

      // FILTRAR POR TIPO DE COBRO
      const cobrosFiltrados = tipoCobro
        ? todosCobros.filter((cobro) => cobro.tipo_cobro === tipoCobro)
        : todosCobros;

      setCobros(cobrosFiltrados);
    } catch (error) {
      if (requestId !== requestRef.current) return;

      setCobros([]);

      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          error.message ||
          'No se pudieron obtener los cobros',
      });
    } finally {
      if (requestId === requestRef.current) {
        setLoadingCobros(false);
      }
    }
  };

  // ==========================================
  // COBROS SELECCIONADOS
  // ==========================================
  const selectedCobros = useMemo(
    () => cobros.filter((cobro) => form.cobros.includes(cobro.id)),
    [cobros, form.cobros],
  );

  // ==========================================
  // TOTAL SELECCIONADO
  // ==========================================
  const totalSeleccionado = useMemo(
    () =>
      selectedCobros.reduce((total, cobro) => total + Number(cobro.saldo), 0),
    [selectedCobros],
  );

  // ==========================================
  // SELECCIONAR O QUITAR COBROS
  // ==========================================
  const toggleCobro = (id) => {
    if (saving || loadingCobros) return;

    setForm((prev) => ({
      ...prev,
      cobros: prev.cobros.includes(id)
        ? prev.cobros.filter((cobroId) => cobroId !== id)
        : [...prev.cobros, id],
    }));

    setErrors((prev) => ({
      ...prev,
      cobros: undefined,
    }));
  };

  // ==========================================
  // CONTROLAR CAMBIOS DEL FORMULARIO
  // ==========================================
  const handleChange = ({ target }) => {
    const { name, value } = target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    setMessage(null);
  };

  // ==========================================
  // REGISTRAR PAGO
  // ==========================================
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving || loadingCobros || !selectedSocio) return;

    const validation = validatePagoCobro(form);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (!window.confirm(`¿Confirmar pago de Bs ${validation.data.monto}?`)) {
      return;
    }

    try {
      setSaving(true);
      setMessage(null);

      const response = await CobrosServices.pagar(validation.data);

      if (!response.ok) {
        throw new Error(response.message || 'No se pudo registrar el pago');
      }

      // PAGO MEDIANTE QR
      if (validation.data.metodo_pago === 'QR') {
        setQrPago({
          ...response,
          monto: validation.data.monto,
        });

        return;
      }

      // PAGO EN EFECTIVO
      setMessage({
        type: 'success',
        text: response.message || 'Pago registrado correctamente',
      });

      // IMPRIMIR RECIBO
      if (response.data) {
        try {
          imprimirRecibo(response.data);
        } catch (error) {
          console.error('Error al imprimir recibo:', error);

          setMessage({
            type: 'error',
            text: 'El pago fue registrado, pero no se pudo imprimir el recibo.',
          });
        }
      }

      // ACTUALIZAR COBROS DEL SOCIO
      await openSocio(selectedSocio, true);
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          error.message ||
          'No se pudo confirmar el registro del pago',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* ENCABEZADO */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>

        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      {/* MENSAJES */}
      {message && (
        <div
          className={`flex items-center gap-2 rounded-xl border
            px-4 py-3 text-sm font-medium ${
              message.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
        >
          {message.type === 'success' ? (
            <CheckCircleIcon className="h-5 w-5" />
          ) : (
            <ExclamationCircleIcon className="h-5 w-5" />
          )}

          {message.text}
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)_300px]">
        {/* SELECCIONAR SOCIO */}
        <SocioSelector
          value={selectedSocio?.value}
          onChange={openSocio}
          disabled={saving}
        />

        {/* COBROS PENDIENTES */}
        <CobrosPendientes
          socio={selectedSocio}
          cobros={cobros}
          selectedIds={form.cobros}
          loading={loadingCobros}
          error={errors.cobros}
          onToggle={toggleCobro}
        />

        {/* RESUMEN Y FORMULARIO DE PAGO */}
        <div className="space-y-5">
          <ResumenCobro
            cantidad={form.cobros.length}
            total={totalSeleccionado}
          />

          <FormularioPago
            form={form}
            errors={errors}
            saving={saving}
            disabled={
              !selectedSocio || loadingCobros || saving || cobros.length === 0
            }
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        </div>
      </div>

      {/* MODAL QR */}
      <QrPagoModal pago={qrPago} onClose={() => setQrPago(null)} />
    </div>
  );
}

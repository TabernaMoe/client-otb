import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import { CobrosServices } from '../services';

import SocioSelector from '../components/SocioSelector';
import CobrosPendientes from '../components/CobrosPendientes';
import FormularioPago from '../components/FormularioPago';

import ConfirmEstadoModal from '../../../components/ConfirmEstadoModal';
import { MODALS, useModalManager } from '../../../hooks/useModalManager';

import { useNotification } from '../../../providers/NotificationProvider';

import { imprimirRecibo } from '../reciboPdf/generarReciboHTML';

const initialForm = () => ({
  metodo_pago: '',
  monto: '',
  cobros: [],
});

const MONTO_MINIMO = 100;

// Calcular el total de los cobros seleccionados
const calcularTotal = (cobros, ids) => {
  return (
    cobros
      .filter((cobro) => ids.includes(cobro.id))
      .reduce(
        (total, cobro) => total + Math.round(Number(cobro.saldo) * 100),
        0,
      ) / 100
  );
};

export default function CobroPage({ tipo_cobro = 'TODOS' } = {}) {
  const { closeModal, isModalOpen, modalState, openModal } = useModalManager();
  const notify = useNotification();
  // FORMULARIO
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // SOCIOS
  const [optionSocio, setOptionSocio] = useState([]);
  const [loadingSocio, setLoadingSocio] = useState(false);
  const [selectSocio, setSelectSocio] = useState(null);
  const [searchSocio, setSearhSocio] = useState('');

  // COBROS
  const [optionCobro, setOptionCobro] = useState([]);
  const [loadingCobros, setLoadingCobros] = useState(false);
  const [refreshCobros, setRefreshCobros] = useState(0);
  //
  const [loadingPagar, setLoadingPagar] = useState(false);

  const socioId = selectSocio?.id;

  useEffect(() => {
    const termino = searchSocio.trim();

    let ignore = false;

    const buscarSocios = async () => {
      try {
        const response = await CobrosServices.getSocios({
          search: termino,
        });

        if (ignore) return;

        if (!response.ok) {
          throw new Error(response?.message || 'No se pudo cargar los socios');
        }

        setOptionSocio(Array.isArray(response.data) ? response.data : []);
      } catch (e) {
        if (ignore) return;

        setOptionSocio([]);

        toast.error(
          e instanceof Error
            ? e.message
            : 'Algo salió mal, inténtelo más tarde',
        );
      } finally {
        if (!ignore) {
          setLoadingSocio(false);
        }
      }
    };

    setLoadingSocio(true);

    const timeout = setTimeout(buscarSocios, termino ? 400 : 0);

    return () => {
      clearTimeout(timeout);
      ignore = true;
    };
  }, [searchSocio]);

  useEffect(() => {
    let ignore = false;

    if (socioId == null) {
      setLoadingCobros(false);
      return;
    }

    (async () => {
      try {
        setLoadingCobros(true);

        const response = await CobrosServices.getCobrosBySocio({
          socio_id: socioId,
          tipo_cobro,
        });

        if (ignore) return;

        if (!response.ok) {
          throw new Error(response.message || 'No se pudo obtener los cobros');
        }

        setOptionCobro(Array.isArray(response.data) ? response.data : []);
      } catch (e) {
        if (ignore) return;

        setOptionCobro([]);

        toast.error(
          e instanceof Error
            ? e.message
            : 'Algo salió mal, inténtelo más tarde',
        );
      } finally {
        if (!ignore) {
          setLoadingCobros(false);
        }
      }
    })();

    return () => {
      ignore = true;
    };
  }, [socioId, refreshCobros]);

  const handleSelectSocio = (socio) => {
    if (loading) return;

    // Evitar limpiar el formulario si es el mismo socio
    if (socio?.id === socioId) return;

    setSelectSocio(socio);
    setOptionCobro([]);
    setForm(initialForm());
    setErrors({});
    setLoadingCobros(socio?.id != null);
  };

  const handleToggleCobro = (id) => {
    if (loading || loadingCobros) return;

    setForm((prev) => {
      const cobros = prev.cobros.includes(id)
        ? prev.cobros.filter((cobroId) => cobroId !== id)
        : [...prev.cobros, id];

      const total = calcularTotal(optionCobro, cobros);

      return {
        ...prev,
        cobros,
        monto: total.toFixed(2),
      };
    });

    setErrors((prev) => ({
      ...prev,
      cobros: '',
      monto: '',
    }));
  };

  const totalSeleccionado = useMemo(() => {
    return calcularTotal(optionCobro, form.cobros);
  }, [optionCobro, form.cobros]);

  const permitePagoParcial = form.cobros.length === 1;

  const montoMinimo = permitePagoParcial
    ? Math.min(MONTO_MINIMO, totalSeleccionado)
    : totalSeleccionado;

  const montoPagar = Number(form.monto);

  const saldoRestante = Math.max(
    0,
    Math.round((totalSeleccionado - montoPagar) * 100) / 100,
  );

  const handleChange = ({ target }) => {
    const { name, value } = target;

    if (loading) return;

    if (name === 'monto' && !permitePagoParcial) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  const validarFormulario = () => {
    const nuevosErrores = {};

    if (socioId == null) {
      nuevosErrores.socio_id = 'Selecciona un socio';
    }

    if (form.cobros.length === 0) {
      nuevosErrores.cobros = 'Selecciona al menos un cobro';
    }

    if (!['EFECTIVO', 'QR'].includes(form.metodo_pago)) {
      nuevosErrores.metodo_pago = 'Selecciona un método de pago';
    }

    if (
      !Number.isFinite(montoPagar) ||
      montoPagar <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(String(form.monto))
    ) {
      nuevosErrores.monto = 'Ingresa un monto válido';
    } else if (montoPagar > totalSeleccionado) {
      nuevosErrores.monto = 'El monto supera el saldo pendiente';
    } else if (!permitePagoParcial && montoPagar !== totalSeleccionado) {
      nuevosErrores.monto = 'Debes pagar el total seleccionado';
    } else if (montoPagar < montoMinimo) {
      nuevosErrores.monto = `El monto mínimo es Bs ${montoMinimo.toFixed(2)}`;
    }

    setErrors(nuevosErrores);

    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || loadingCobros) return;

    if (!validarFormulario()) return;

    const payload = {
      metodo_pago: form.metodo_pago,
      monto: montoPagar,
      cobros: form.cobros,
    };
    openModal(MODALS.CONFIRM, payload);
  };

  const handlePagar = async () => {
    try {
      setLoadingPagar(true);
      const response = await CobrosServices.PagarCobro({
        payload: modalState.data,
      });
      if (!response.ok) {
        throw new Error(response.message || 'No se pudo realizar el pago');
      }
      // Limpiar formulario
      setForm(initialForm());
      setErrors({});
      // Limpiar y actualizar los cobros
      setOptionCobro([]);
      setLoadingCobros(true);
      setRefreshCobros((prev) => prev + 1);
      notify.success('Pago registrado correctamente');

      closeModal();

      try {
        imprimirRecibo(response.data);
      } catch (error) {
        notify.error('El pago se registró, pero no se pudo abrir el recibo');
      }
    } catch (e) {
      notify.error(
        e instanceof Error ? e.message : 'Algo salio mal, intentelo mas tarde',
      );
    } finally {
      setLoadingPagar(false);
    }
  };

  return (
    <>
      <div className="space-y-5">
        <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)_300px]">
          <SocioSelector
            loading={loadingSocio}
            socioSeleccionado={selectSocio}
            search={searchSocio}
            setSearch={setSearhSocio}
            setSocioSeleccionado={handleSelectSocio}
            socios={optionSocio}
            disabled={loading}
          />

          <CobrosPendientes
            socio={selectSocio}
            cobros={optionCobro}
            selectedIds={form.cobros}
            loading={loadingCobros}
            error={errors.cobros}
            onToggle={handleToggleCobro}
          />

          <div className="space-y-5">
            <FormularioPago
              form={form}
              errors={errors}
              saving={loading}
              disabled={!selectSocio || loadingCobros}
              totalSeleccionado={totalSeleccionado}
              montoMinimo={montoMinimo}
              onChange={handleChange}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </div>
      <ConfirmEstadoModal
        onClose={closeModal}
        open={isModalOpen(MODALS.CONFIRM)}
        loading={loadingPagar}
        type="pagar"
        onConfirm={handlePagar}
      />
    </>
  );
}

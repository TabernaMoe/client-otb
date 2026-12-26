import {
  BanknotesIcon,
  QrCodeIcon,
  LockClosedIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';

import ElegantInput from '../../../components/ElegantInput';
import SelectComponent from '../../../components/Select';

import { formatMoney } from '../utils/cobros.utils';

const metodos = [
  {
    value: 'EFECTIVO',
    label: 'Efectivo',
    icon: BanknotesIcon,
  },
  {
    value: 'QR',
    label: 'QR',
    icon: QrCodeIcon,
  },
];

export default function FormularioPago({
  form,
  errors = {},
  saving = false,
  disabled = false,
  totalSeleccionado = 0,
  montoMinimo = 0,
  onChange,
  onSubmit,
}) {
  const cantidadCobros = form.cobros.length;

  const permitePagoParcial = cantidadCobros === 1;

  const monto = Number(form.monto);

  const saldoRestante = Math.max(
    0,
    totalSeleccionado - (Number.isFinite(monto) ? monto : 0),
  );

  const montoValido =
    cantidadCobros > 0 &&
    Number.isFinite(monto) &&
    monto > 0 &&
    monto >= montoMinimo &&
    monto <= totalSeleccionado &&
    (permitePagoParcial || monto === totalSeleccionado);

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      {/* ENCABEZADO */}
      <h3 className="font-bold text-slate-900">3. Registrar pago</h3>

      <p className="mt-1 text-xs text-slate-500">
        Completa la información del pago.
      </p>

      {/* RESUMEN */}
      <div className="mt-5 space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Cobros seleccionados</span>

          <span className="text-sm font-semibold text-slate-700">
            {cantidadCobros}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">Total deuda a pagar</span>

          <span className="text-lg font-bold text-slate-900">
            {formatMoney(totalSeleccionado)}
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {/* MÉTODO DE PAGO */}

        {/* MÉTODO DE PAGO */}
        <fieldset
          disabled={disabled || saving || cantidadCobros === 0}
          className="disabled:opacity-50"
        >
          <legend className="mb-3 text-sm font-medium text-slate-700">
            Método de pago
          </legend>

          <div className="flex flex-wrap items-center gap-5">
            {metodos.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2
          text-sm text-slate-700 transition-colors
          hover:text-emerald-700
          has-disabled:cursor-not-allowed"
              >
                <input
                  type="radio"
                  name="metodo_pago"
                  value={value}
                  checked={form.metodo_pago === value}
                  onChange={onChange}
                  className="h-5 w-5 cursor-pointer accent-emerald-700
            disabled:cursor-not-allowed"
                />

                <Icon className="h-5 w-5 shrink-0" />

                <span className="font-medium">{label}</span>
              </label>
            ))}
          </div>

          {errors.metodo_pago && (
            <p className="mt-2 text-xs font-medium text-red-500">
              {errors.metodo_pago}
            </p>
          )}
        </fieldset>

        {/* MONTO */}
        <div>
          <ElegantInput
            label="Monto a pagar"
            name="monto"
            type="number"
            value={form.monto}
            onChange={onChange}
            error={errors.monto}
            disabled={disabled || saving || !permitePagoParcial}
            placeholder="0.00"
            icon={<BanknotesIcon className="h-5 w-5" />}
            min={montoMinimo}
            max={totalSeleccionado}
            step="0.01"
            required
          />

          {/* INFORMACIÓN DEL PAGO */}
          {cantidadCobros === 1 ? (
            <div className="mt-2 flex items-start gap-2 text-emerald-600">
              <InformationCircleIcon className="h-4 w-4 shrink-0" />

              <p className="text-xs">
                Pago parcial permitido desde {formatMoney(montoMinimo)}.
              </p>
            </div>
          ) : cantidadCobros > 1 ? (
            <div className="mt-2 flex items-start gap-2 text-slate-500">
              <LockClosedIcon className="h-4 w-4 shrink-0" />

              <p className="text-xs">
                Debes pagar el total de los cobros seleccionados.
              </p>
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-400">
              Selecciona al menos un cobro.
            </p>
          )}
        </div>

        {/* SALDO RESTANTE */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-500">Saldo restante</span>

          <span
            className={`text-sm font-semibold ${
              saldoRestante > 0 ? 'text-amber-600' : 'text-emerald-600'
            }`}
          >
            {formatMoney(saldoRestante)}
          </span>
        </div>

        {errors.socio_id && (
          <p className="text-sm font-medium text-red-500">{errors.socio_id}</p>
        )}

        {errors.cobros && (
          <p className="text-sm font-medium text-red-500">{errors.cobros}</p>
        )}

        {/* BOTÓN */}
        <button
          type="submit"
          disabled={disabled || saving || !montoValido || !form.metodo_pago}
          className="flex w-full items-center justify-center
            gap-2 rounded-xl bg-emerald-700 px-4 py-3
            text-sm font-semibold text-white transition
            hover:bg-emerald-800
            disabled:cursor-not-allowed disabled:opacity-50"
        >
          {form.metodo_pago === 'QR' ? (
            <QrCodeIcon className="h-5 w-5" />
          ) : (
            <BanknotesIcon className="h-5 w-5" />
          )}

          {saving
            ? 'Procesando...'
            : form.metodo_pago === 'QR'
              ? 'Generar QR'
              : 'Registrar pago'}
        </button>
      </div>
    </form>
  );
}

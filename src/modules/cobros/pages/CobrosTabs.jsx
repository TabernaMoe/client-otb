import { useState } from 'react';

import { ReceiptPercentIcon, BanknotesIcon } from '@heroicons/react/24/outline';

import TabsComponent from '../../../components/TabsComponent';
import CobroPage from './CobroPage';

const TABS = [
  {
    value: 'CobroGenerales',
    label: 'COBROS GENERALES',
    icon: ReceiptPercentIcon,
  },
  {
    value: 'multas',
    label: 'MULTAS',
    icon: ReceiptPercentIcon,
  },
  {
    value: 'accion_agua',
    label: 'ACCION AGUA',
    icon: ReceiptPercentIcon,
  },
  {
    value: 'accion_alcantarillado',
    label: 'ACCION ALCANTARILLADO',
    icon: ReceiptPercentIcon,
  },
  {
    value: 'asamblea',
    label: 'ASAMBLEA',
    icon: ReceiptPercentIcon,
  },
  {
    value: 'LECTURA_AGUA',
    label: 'CONSUMO DEL AGUA',
    icon: ReceiptPercentIcon,
  },
  {
    value: 'OTROS',
    label: 'OTROS',
    icon: ReceiptPercentIcon,
  },
];

export default function FinanzasPage() {
  const [activeTab, setActiveTab] = useState('CobroGenerales');

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center
          justify-center rounded-xl bg-emerald-50
          text-emerald-600"
        >
          <BanknotesIcon className="h-7 w-7" />
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            GESTION DE COBROS GENERALES
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Consulta deudas pendientes y registra los pagos de los socios.
          </p>
        </div>
      </div>
      <TabsComponent tabs={TABS} value={activeTab} onChange={setActiveTab} />
      {activeTab === 'CobroGenerales' && <CobroPage tipo_cobro="TODOS" />}
      {activeTab === 'multas' && <CobroPage tipo_cobro="MULTA" />}

      {activeTab === 'accion_agua' && <CobroPage tipo_cobro="ACCION_AGUA" />}
      {activeTab === 'accion_alcantarillado' && (
        <CobroPage tipo_cobro="ACCION_ALCANTARILLADO" />
      )}
      {activeTab === 'asamblea' && <CobroPage tipo_cobro="ASAMBLEA" />}
      {activeTab === 'LECTURA_AGUA' && <CobroPage tipo_cobro="LECTURA_AGUA" />}
      {activeTab === 'OTROS' && <CobroPage tipo_cobro="OTROS" />}
    </div>
  );
}

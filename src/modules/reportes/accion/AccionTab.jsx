import { useState } from 'react';
import { BeakerIcon, FunnelIcon } from '@heroicons/react/24/outline';

import TabsComponent from '../../../components/TabsComponent';
import AccionAguaPage from './agua/page/AccionAguaPage';
import AccionAlcantarilladoPage from './alcantarrillado/page/AccionAlcantarilladoPage';

const TABS = [
  {
    value: 'accionAgua',
    label: 'ACCION AGUA',
    icon: BeakerIcon,
  },
  {
    value: 'accionAlcantarillado',
    label: 'ACCION ALCANTARILALDO',
    icon: FunnelIcon,
  },
];

export default function AccionAguaTab() {
  const [activeTab, setActiveTab] = useState('accionAgua');

  return (
    <div className="space-y-5">
      <TabsComponent tabs={TABS} value={activeTab} onChange={setActiveTab} />

      {activeTab === 'accionAgua' && <AccionAguaPage />}
      {activeTab === 'accionAlcantarillado' && <AccionAlcantarilladoPage />}
    </div>
  );
}

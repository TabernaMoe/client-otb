import { useState } from 'react';
import { BeakerIcon, FunnelIcon } from '@heroicons/react/24/outline';

import TabsComponent from '../../../components/TabsComponent';

import SocioPage from './socio/page/SocioPage';
import AccionPage from './accion/page/AccionPage';

const TABS = [
  {
    value: 'SocioPage',
    label: 'REPORTES POR SOCIO',
    icon: BeakerIcon,
  },
  {
    value: 'AccionPage',
    label: 'REPORTES POR ACCION',
    icon: BeakerIcon,
  },
];

export default function AccionAguaTab() {
  const [activeTab, setActiveTab] = useState('SocioPage');

  return (
    <div className="space-y-5">
      <TabsComponent tabs={TABS} value={activeTab} onChange={setActiveTab} />

      {activeTab === 'SocioPage' && <SocioPage />}

      {activeTab === 'AccionPage' && <AccionPage />}
    </div>
  );
}

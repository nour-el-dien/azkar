/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './state/AppContext';
import { AppShell } from './components/AppShell';
import { OfflineBanner } from './components/OfflineBanner';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './features/home/HomePage';
import { AdhkarPage } from './features/adhkar/AdhkarPage';
import { QuranPage } from './features/quran/QuranPage';
import { PrayerAndQiblaPage } from './features/prayer/PrayerAndQiblaPage';
import { TasbihPage } from './features/tasbih/TasbihPage';
import { ToolsHubPage } from './features/tools/ToolsHubPage';
import { SettingsPage } from './features/settings/SettingsPage';

const ActiveScreen: React.FC = () => {
  const { activeTab } = useApp();

  switch (activeTab) {
    case 'home':
      return <HomePage />;
    case 'adhkar':
      return <AdhkarPage />;
    case 'quran':
      return <QuranPage />;
    case 'prayer':
      return <PrayerAndQiblaPage />;
    case 'tasbih':
      return <TasbihPage />;
    case 'tools':
      return <ToolsHubPage />;
    case 'settings':
      return <SettingsPage />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <ActiveScreen />
      </AppShell>
      <ToastContainer />
      <OfflineBanner />
    </AppProvider>
  );
}

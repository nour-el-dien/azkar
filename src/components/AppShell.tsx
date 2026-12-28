import React from 'react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Clock,
  Fingerprint,
  Home,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import type { NavTab } from '../domain/models';
import { PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const DESKTOP_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'adhkar', label: 'الأذكار', icon: BookOpen },
  { id: 'quran', label: 'القرآن', icon: BookMarked },
  { id: 'prayer', label: 'المواقيت', icon: Clock },
  { id: 'tasbih', label: 'المسبحة', icon: Fingerprint },
  { id: 'tools', label: 'الأسماء والأثر', icon: BarChart3 },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
];

const MOBILE_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'adhkar', label: 'الأذكار', icon: BookOpen },
  { id: 'quran', label: 'القرآن', icon: BookMarked },
  { id: 'prayer', label: 'المواقيت', icon: Clock },
  { id: 'tasbih', label: 'المسبحة', icon: Fingerprint },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeTab, setActiveTab, settings, toggleTheme, openAdhkarCategory } = useApp();

  const handleNavClick = (id: NavTab) => {
    if (id === 'adhkar' && activeTab !== 'adhkar') {
      openAdhkarCategory(null);
    } else {
      setActiveTab(id);
    }
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Navigation Rail */}
      <aside className="hidden lg:flex lg:w-64 xl:w-72 lg:flex-col lg:fixed lg:inset-y-0 lg:start-0 border-e border-outline bg-surface px-5 py-7">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-3 text-start mb-10 rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-emerald-brand"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#0F5132]">
            <img
              src="/src/assets/images/adhkari_emblem_icon_1798314652575.jpg"
              alt="شعار أذكاري"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <span className="font-display text-2xl font-bold tracking-tight text-ink whitespace-nowrap">
            أذكاري
          </span>
        </button>

        <nav className="flex flex-1 flex-col gap-1.5" aria-label="التنقل الرئيسي">
          {DESKTOP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-container text-emerald-brand font-semibold'
                    : 'text-ink-muted hover:bg-surface-tonal hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 flex flex-col gap-3 pt-5 border-t border-outline">
          <PWAInstallButton variant="primary" />
          <button
            type="button"
            onClick={toggleTheme}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-4 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-tonal hover:text-ink"
          >
            <span>{settings.theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
            {settings.theme === 'dark' ? (
              <Sun className="h-4 w-4 text-brass" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top App Bar (<= 56px) */}
      <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-outline bg-surface/90 px-4 backdrop-blur-md pt-safe">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="font-display text-xl font-bold text-ink whitespace-nowrap shrink-0"
        >
          أذكاري
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton variant="subtle" />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={settings.theme === 'dark' ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal"
          >
            {settings.theme === 'dark' ? (
              <Sun className="h-5 w-5 text-brass" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5 text-emerald-brand" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            aria-label="الإعدادات"
            className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition-colors ${
              activeTab === 'settings'
                ? 'bg-emerald-container text-emerald-brand'
                : 'text-ink-muted hover:bg-surface-tonal'
            }`}
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:ps-64 xl:ps-72 pb-24 lg:pb-12">
        <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (5 clean Material 3 destinations) */}
      <nav
        aria-label="التنقل السفلي"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-outline bg-surface/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors"
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-emerald-container text-emerald-brand' : 'text-ink-muted'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[11px] leading-none whitespace-nowrap ${
                    isActive ? 'font-semibold text-emerald-brand' : 'font-medium text-ink-muted'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

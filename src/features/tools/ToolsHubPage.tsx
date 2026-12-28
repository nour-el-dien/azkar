import React from 'react';
import { useApp } from '../../state/AppContext';
import type { ToolsSectionTab } from '../../domain/models';
import { AsmaUlHusnaPanel } from '../names/AsmaUlHusnaPanel';
import { GoodDeedsPanel } from '../deeds/GoodDeedsPanel';
import { MonthlyReportPanel } from '../analytics/MonthlyReportPanel';

const TABS: Array<{ id: ToolsSectionTab; label: string }> = [
  { id: 'names', label: 'أسماء الله' },
  { id: 'deeds', label: 'الصدقات والأعمال' },
  { id: 'report', label: 'التقرير الشهري' },
];

export const ToolsHubPage: React.FC = () => {
  const { toolsSection, openToolsSection } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            {toolsSection === 'names'
              ? 'أسماء الله الحسنى'
              : toolsSection === 'deeds'
                ? 'سجل الصدقات والأعمال الصالحة'
                : 'التقرير الشهري للعبادات'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {toolsSection === 'names'
              ? '99 اسماً حسنى بمعانيها وتأملات يومية ونطق صوتي'
              : toolsSection === 'deeds'
                ? 'دفتر خاص يُحفظ على جهازك فقط لمتابعة أعمال الخير'
                : 'ملخص مرئي حقيقي لالتزامك خلال آخر 30 يوماً'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="أدوات العبادة والتقارير"
          className="inline-flex items-center rounded-2xl border border-outline bg-surface-tonal p-1 overflow-x-auto max-w-full"
        >
          {TABS.map((tab) => {
            const active = toolsSection === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => openToolsSection(tab.id)}
                className={`min-h-[40px] rounded-xl px-3.5 sm:px-4 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-surface text-emerald-brand shadow-sm font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {toolsSection === 'names' && <AsmaUlHusnaPanel />}
      {toolsSection === 'deeds' && <GoodDeedsPanel />}
      {toolsSection === 'report' && <MonthlyReportPanel />}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Clock, Users } from 'lucide-react';
import { PRAYER_LABELS_AR } from '../../core/prayer/prayerCalculator';
import { getTodayDateKey } from '../../core/storage/storageService';
import type { FardPrayerKey, PrayerLogStatus } from '../../domain/models';
import { EMPTY_PRAYER_LOG, useApp } from '../../state/AppContext';
import { ProgressRing } from '../../components/ProgressRing';

const FARD_KEYS: FardPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const STATUS_META: Record<
  PrayerLogStatus,
  { labelAr: string; shortAr: string; cellClass: string; btnActiveClass: string }
> = {
  none: {
    labelAr: 'لم تُسجّل',
    shortAr: '—',
    cellClass: 'bg-surface-tonal',
    btnActiveClass: 'bg-surface-tonal text-ink-muted border-outline',
  },
  prayed: {
    labelAr: 'في وقتها',
    shortAr: 'وقتها',
    cellClass: 'bg-emerald-brand/70',
    btnActiveClass: 'bg-emerald-container text-emerald-brand border-emerald-brand',
  },
  jamaah: {
    labelAr: 'جماعة',
    shortAr: 'جماعة',
    cellClass: 'bg-emerald-brand',
    btnActiveClass: 'bg-emerald-brand text-emerald-ink border-emerald-brand',
  },
  late: {
    labelAr: 'قضاء',
    shortAr: 'قضاء',
    cellClass: 'bg-brass/75',
    btnActiveClass: 'bg-brass-soft text-brass border-brass',
  },
};

export const PrayerTrackerPanel: React.FC = () => {
  const { now, prayerLogs, setPrayerLogStatus, prayerStreakDays } = useApp();
  const todayKey = getTodayDateKey(now);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const selectedLog = useMemo(
    () => prayerLogs[selectedDateKey] ?? EMPTY_PRAYER_LOG,
    [prayerLogs, selectedDateKey]
  );

  const completedToday = FARD_KEYS.filter(
    (k) => selectedLog[k] !== 'none'
  ).length;
  const percentToday = Math.round((completedToday / 5) * 100);

  // Build last 14 days history for consistency grid
  const historyDays = useMemo(() => {
    const list: Array<{ dateKey: string; dayNum: number; label: string; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = getTodayDateKey(d);
      const log = prayerLogs[key];
      const count = log
        ? FARD_KEYS.filter((k) => log[k] && log[k] !== 'none').length
        : 0;
      const dayLabel = new Intl.DateTimeFormat('ar-EG', { weekday: 'narrow' }).format(d);
      list.push({ dateKey: key, dayNum: d.getDate(), label: dayLabel, count });
    }
    return list;
  }, [now, prayerLogs]);

  const weeklyStats = useMemo(() => {
    const last7 = historyDays.slice(-7);
    const total = last7.reduce((sum, d) => sum + d.count, 0);
    const jamaahCount = last7.reduce((sum, d) => {
      const log = prayerLogs[d.dateKey];
      if (!log) return sum;
      return sum + FARD_KEYS.filter((k) => log[k] === 'jamaah').length;
    }, 0);
    return { total, max: 35, percent: Math.round((total / 35) * 100), jamaahCount };
  }, [historyDays, prayerLogs]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Daily Summary & Streak */}
      <section className="lg:col-span-5 space-y-4">
        <div className="rounded-3xl border border-outline bg-surface p-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-ink-muted">
              {selectedDateKey === todayKey ? 'صلوات اليوم' : `سجل يوم ${selectedDateKey}`}
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-ink tabular-nums">
              {completedToday} من 5
            </h2>
            <p className="mt-1 text-xs text-emerald-brand font-medium tabular-nums">
              سلسلة المحافظة: {prayerStreakDays} {prayerStreakDays === 1 ? 'يوم' : 'أيام'}
            </p>
          </div>
          <ProgressRing percent={percentToday} size={90} strokeWidth={8}>
            <span className="text-sm font-bold tabular-nums text-ink">{percentToday}%</span>
          </ProgressRing>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-outline bg-surface p-4">
            <p className="text-xs text-ink-muted">التزام آخر 7 أيام</p>
            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
              {weeklyStats.percent}%
            </p>
            <p className="text-xs text-ink-muted tabular-nums">
              {weeklyStats.total} من {weeklyStats.max} فرضاً
            </p>
          </div>
          <div className="rounded-2xl border border-outline bg-surface p-4">
            <p className="text-xs text-ink-muted">صلوات الجماعة (أسبوع)</p>
            <p className="mt-1.5 text-2xl font-bold text-emerald-brand tabular-nums">
              {weeklyStats.jamaahCount}
            </p>
            <p className="text-xs text-ink-muted">بارك الله في خطاك</p>
          </div>
        </div>

        {/* 14-Day Interactive Consistency Grid */}
        <div className="rounded-3xl border border-outline bg-surface p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-ink">انتظام آخر 14 يوماً</h3>
            {selectedDateKey !== todayKey && (
              <button
                type="button"
                onClick={() => setSelectedDateKey(todayKey)}
                className="text-xs font-medium text-emerald-brand hover:underline"
              >
                العودة لليوم
              </button>
            )}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {historyDays.map((day) => {
              const isSelected = day.dateKey === selectedDateKey;
              const bgClass =
                day.count === 5
                  ? 'bg-emerald-brand text-emerald-ink'
                  : day.count >= 3
                    ? 'bg-emerald-brand/50 text-ink'
                    : day.count >= 1
                      ? 'bg-brass-soft text-brass'
                      : 'bg-surface-tonal text-ink-muted';
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(day.dateKey)}
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl transition-all ${bgClass} ${
                    isSelected ? 'ring-2 ring-emerald-brand ring-offset-2 ring-offset-surface' : ''
                  }`}
                >
                  <span className="text-[10px] opacity-80">{day.label}</span>
                  <span className="text-xs font-bold tabular-nums">{day.dayNum}</span>
                  <span className="text-[10px] tabular-nums">{day.count}/5</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Daily Prayer Status Selector List */}
      <section className="lg:col-span-7 rounded-3xl border border-outline bg-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-outline flex items-center justify-between">
          <h3 className="text-base font-semibold text-ink">
            تسجيل الصلوات المفروضة
          </h3>
          <span className="text-xs text-ink-muted tabular-nums">{selectedDateKey}</span>
        </div>

        <div className="divide-y divide-outline">
          {FARD_KEYS.map((prayerKey) => {
            const status = selectedLog[prayerKey];
            return (
              <div
                key={prayerKey}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
              >
                <div className="flex items-center gap-3">
                  {status === 'jamaah' || status === 'prayed' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-brand shrink-0" aria-hidden="true" />
                  ) : status === 'late' ? (
                    <Clock className="h-5 w-5 text-brass shrink-0" aria-hidden="true" />
                  ) : (
                    <div
                      className="h-5 w-5 rounded-full border-2 border-outline shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="text-base font-semibold text-ink">
                    {PRAYER_LABELS_AR[prayerKey]}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 sm:flex sm:items-center">
                  {(['none', 'prayed', 'jamaah', 'late'] as PrayerLogStatus[]).map((opt) => {
                    const active = status === opt;
                    const meta = STATUS_META[opt];
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPrayerLogStatus(selectedDateKey, prayerKey, opt)}
                        className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border px-2.5 sm:px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? meta.btnActiveClass
                            : 'border-outline bg-canvas text-ink-muted hover:text-ink'
                        }`}
                      >
                        {opt === 'jamaah' && <Users className="h-3 w-3 hidden sm:inline" />}
                        {opt === 'prayed' && <Check className="h-3 w-3 hidden sm:inline" />}
                        <span>{opt === 'none' ? '—' : meta.shortAr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

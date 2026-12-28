import React, { useMemo } from 'react';
import { getTodayDateKey } from '../../core/storage/storageService';
import type { FardPrayerKey } from '../../domain/models';
import { useApp } from '../../state/AppContext';
import { ProgressRing } from '../../components/ProgressRing';

const FARD_KEYS: FardPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const MonthlyReportPanel: React.FC = () => {
  const {
    now,
    prayerLogs,
    fastingDays,
    goodDeeds,
    dailyTasbihHistory,
    dailyAdhkarHistory,
    tasbihTodayTotal,
    totalDailyAdhkarCompleted,
    prayerStreakDays,
    completedSurahsToday,
  } = useApp();

  const report = useMemo(() => {
    const days: Array<{
      dateKey: string;
      dayNum: number;
      prayersDone: number;
      jamaahCount: number;
      tasbihCount: number;
      adhkarDone: number;
      fasted: boolean;
    }> = [];

    const todayKey = getTodayDateKey(now);
    let totalPrayers = 0;
    let totalJamaah = 0;
    let totalFasted = 0;
    let totalTasbih = 0;
    let totalAdhkar = 0;

    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = getTodayDateKey(d);
      const log = prayerLogs[key];
      const prayersDone = log
        ? FARD_KEYS.filter((k) => log[k] && log[k] !== 'none').length
        : 0;
      const jamaahCount = log
        ? FARD_KEYS.filter((k) => log[k] === 'jamaah').length
        : 0;
      const tasbihCount = Math.max(
        dailyTasbihHistory[key] ?? 0,
        key === todayKey ? tasbihTodayTotal : 0
      );
      const adhkarDone = Math.max(
        dailyAdhkarHistory[key] ?? 0,
        key === todayKey ? totalDailyAdhkarCompleted : 0
      );
      const fasted = Boolean(fastingDays[key]);

      totalPrayers += prayersDone;
      totalJamaah += jamaahCount;
      totalTasbih += tasbihCount;
      totalAdhkar += adhkarDone;
      if (fasted) totalFasted++;

      days.push({
        dateKey: key,
        dayNum: d.getDate(),
        prayersDone,
        jamaahCount,
        tasbihCount,
        adhkarDone,
        fasted,
      });
    }

    const thirtyDayCutoff = days[0]?.dateKey ?? todayKey;
    const deedsCount = goodDeeds.filter((g) => g.dateKey >= thirtyDayCutoff).length;
    const prayerRate = Math.round((totalPrayers / 150) * 100);
    const last14 = days.slice(-14);
    const maxTasbih = Math.max(10, ...last14.map((d) => d.tasbihCount));
    const maxAdhkar = Math.max(5, ...last14.map((d) => d.adhkarDone));

    return {
      days,
      last14,
      totalPrayers,
      totalJamaah,
      prayerRate,
      totalFasted,
      totalTasbih,
      totalAdhkar,
      deedsCount,
      maxTasbih,
      maxAdhkar,
    };
  }, [
    now,
    prayerLogs,
    fastingDays,
    goodDeeds,
    dailyTasbihHistory,
    dailyAdhkarHistory,
    tasbihTodayTotal,
    totalDailyAdhkarCompleted,
  ]);

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-3xl border border-outline bg-surface p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-ink-muted">الالتزام بالصلاة (30 يوم)</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-ink tabular-nums">
              {report.totalPrayers}
            </p>
            <p className="text-xs text-ink-muted tabular-nums">من أصل 150 فرضاً</p>
          </div>
          <ProgressRing percent={report.prayerRate} size={58} strokeWidth={6}>
            <span className="text-xs font-semibold tabular-nums text-ink">
              {report.prayerRate}%
            </span>
          </ProgressRing>
        </div>

        <div className="rounded-3xl border border-outline bg-surface p-5">
          <p className="text-xs text-ink-muted">إجمالي التسبيحات (30 يوم)</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-emerald-brand tabular-nums">
            {report.totalTasbih.toLocaleString('ar-EG')}
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            أذكار مكتملة: {report.totalAdhkar}
          </p>
        </div>

        <div className="rounded-3xl border border-outline bg-surface p-5">
          <p className="text-xs text-ink-muted">الصيام والأعمال الصالحة</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-brass tabular-nums">
            {report.deedsCount}
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            أيام الصيام: {report.totalFasted} · جماعة: {report.totalJamaah}
          </p>
        </div>

        <div className="rounded-3xl border border-outline bg-surface p-5">
          <p className="text-xs text-ink-muted">أطول استمرارية</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-ink tabular-nums">
            {prayerStreakDays} {prayerStreakDays === 1 ? 'يوم' : 'أيام'}
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            سور مقروءة اليوم: {completedSurahsToday.length}
          </p>
        </div>
      </div>

      {/* 30-Day Prayer Consistency Bar Chart */}
      <section className="rounded-3xl border border-outline bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-semibold text-ink">
              اتجاه الصلوات اليومية (آخر 30 يوماً)
            </h2>
            <p className="text-xs text-ink-muted">
              ارتفاع العمود يمثل عدد الفروض المسجلة يومياً من 0 إلى 5
            </p>
          </div>
          <span className="text-xs font-medium text-emerald-brand tabular-nums">
            المتوسط اليومي: {(report.totalPrayers / 30).toFixed(1)} صلاة
          </span>
        </div>

        <div className="flex items-end gap-1 sm:gap-1.5 h-36 pt-2">
          {report.days.map((day, idx) => {
            const heightPct = day.prayersDone > 0 ? Math.max(14, (day.prayersDone / 5) * 100) : 6;
            const barClass =
              day.prayersDone === 5
                ? 'bg-emerald-brand'
                : day.prayersDone >= 3
                  ? 'bg-emerald-brand/60'
                  : day.prayersDone >= 1
                    ? 'bg-brass'
                    : 'bg-surface-tonal';
            return (
              <div
                key={day.dateKey}
                className="flex flex-1 flex-col items-center justify-end h-full gap-1.5"
                title={`${day.dateKey}: ${day.prayersDone}/5 صلوات`}
              >
                <div
                  className={`w-full rounded-t-md transition-all duration-300 ${barClass}`}
                  style={{ height: `${heightPct}%` }}
                />
                {idx % 5 === 0 || idx === 29 ? (
                  <span className="text-[9px] text-ink-muted tabular-nums leading-none">
                    {day.dayNum}
                  </span>
                ) : (
                  <span className="text-[9px] opacity-0 leading-none">0</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 14-Day Tasbih & Adhkar Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-3xl border border-outline bg-surface p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-ink mb-4">
            نشاط التسبيح (آخر 14 يوماً)
          </h3>
          <div className="flex items-end gap-1.5 h-32">
            {report.last14.map((day) => {
              const pct =
                day.tasbihCount > 0
                  ? Math.max(10, Math.round((day.tasbihCount / report.maxTasbih) * 100))
                  : 5;
              return (
                <div
                  key={day.dateKey}
                  className="flex flex-1 flex-col items-center justify-end h-full gap-1"
                  title={`${day.dateKey}: ${day.tasbihCount} تسبيحة`}
                >
                  <div
                    className={`w-full rounded-t-md ${
                      day.tasbihCount > 0 ? 'bg-emerald-brand' : 'bg-surface-tonal'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-[9px] text-ink-muted tabular-nums">{day.dayNum}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-outline bg-surface p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-ink mb-4">
            الأذكار المكتملة (آخر 14 يوماً)
          </h3>
          <div className="flex items-end gap-1.5 h-32">
            {report.last14.map((day) => {
              const pct =
                day.adhkarDone > 0
                  ? Math.max(10, Math.round((day.adhkarDone / report.maxAdhkar) * 100))
                  : 5;
              return (
                <div
                  key={day.dateKey}
                  className="flex flex-1 flex-col items-center justify-end h-full gap-1"
                  title={`${day.dateKey}: ${day.adhkarDone} ذكر مكتمل`}
                >
                  <div
                    className={`w-full rounded-t-md ${
                      day.adhkarDone > 0 ? 'bg-brass' : 'bg-surface-tonal'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-[9px] text-ink-muted tabular-nums">{day.dayNum}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Moon } from 'lucide-react';
import { buildHijriMonth, type HijriCalendarDay } from '../../core/date/hijriCalendar';
import { useApp } from '../../state/AppContext';

const WEEKDAYS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

export const HijriCalendarPanel: React.FC = () => {
  const { now, fastingDays, toggleFastingDay } = useApp();
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date(now.getTime()));
  const [selectedDay, setSelectedDay] = useState<HijriCalendarDay | null>(null);

  const monthData = useMemo(() => buildHijriMonth(anchorDate), [anchorDate]);

  const activeDay =
    selectedDay && monthData.days.some((d) => d.dateKey === selectedDay.dateKey)
      ? selectedDay
      : monthData.days.find((d) => d.isToday) ?? monthData.days[0];

  const leadingBlanks = monthData.days[0]?.weekdayIndex ?? 0;

  const shiftMonth = (direction: -1 | 1) => {
    const base = direction === 1 ? monthData.endDate : monthData.startDate;
    const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + direction * 5);
    setAnchorDate(next);
    setSelectedDay(null);
  };

  const fastedCountInMonth = monthData.days.filter((d) => fastingDays[d.dateKey]).length;
  const recommendedEvents = monthData.days.filter(
    (d) => d.specialEventAr || d.isWhiteDay
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Hijri Month Grid */}
      <section className="lg:col-span-8 rounded-3xl border border-outline bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              {monthData.monthNameAr} {monthData.year} هـ
            </h2>
            <p className="text-xs text-ink-muted tabular-nums mt-0.5">
              أيام صمتها هذا الشهر: {fastedCountInMonth}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="الشهر السابق"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-outline bg-canvas text-ink hover:bg-surface-tonal"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setAnchorDate(new Date());
                setSelectedDay(null);
              }}
              className="min-h-[42px] rounded-xl border border-outline bg-canvas px-3 text-xs font-medium text-ink hover:bg-surface-tonal"
            >
              اليوم
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="الشهر التالي"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-outline bg-canvas text-ink hover:bg-surface-tonal"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1.5 mb-2 text-center text-xs font-medium text-ink-muted">
          {WEEKDAYS_AR.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>

        {/* Calendar Cells */}
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: leadingBlanks }).map((_, idx) => (
            <div key={`blank-${idx}`} aria-hidden="true" />
          ))}
          {monthData.days.map((day) => {
            const isSelected = activeDay?.dateKey === day.dateKey;
            const fasted = Boolean(fastingDays[day.dateKey]);
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`relative flex min-h-[56px] sm:min-h-[64px] flex-col items-center justify-center rounded-2xl border transition-colors ${
                  isSelected
                    ? 'border-emerald-brand bg-emerald-container text-emerald-brand'
                    : fasted
                      ? 'border-emerald-brand/40 bg-emerald-brand/15 text-ink'
                      : day.isWhiteDay
                        ? 'border-brass/40 bg-brass-soft/60 text-ink'
                        : day.specialEventAr && !day.fastingForbidden
                          ? 'border-brass/45 bg-brass-soft/40 text-ink'
                          : 'border-transparent bg-surface-tonal/50 text-ink hover:bg-surface-tonal'
                }`}
              >
                <span
                  className={`text-base font-bold tabular-nums leading-none ${
                    day.isToday ? 'underline decoration-2 underline-offset-4' : ''
                  }`}
                >
                  {day.hijriDay}
                </span>
                <span className="mt-1 text-[10px] text-ink-muted tabular-nums leading-none">
                  {day.gregorian.getDate()}/{day.gregorian.getMonth() + 1}
                </span>
                {(fasted || day.fastingRecommended) && (
                  <span className="mt-1 text-[9px] font-semibold leading-none text-emerald-brand">
                    {fasted ? 'صائم' : day.isWhiteDay ? 'أبيض' : day.isMondayOrThursday ? 'سُنّة' : 'فضل'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Clean Unboxed Legend */}
        <div className="mt-5 pt-4 border-t border-outline flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
          <span>أيام البيض: 13 و14 و15</span>
          <span aria-hidden="true">·</span>
          <span>صيام السُنّة: الإثنين والخميس</span>
          <span aria-hidden="true">·</span>
          <span>اضغط على أي يوم لتسجيل الصيام</span>
        </div>
      </section>

      {/* Selected Day Details & Upcoming Events */}
      <section className="lg:col-span-4 space-y-4">
        {activeDay && (
          <div className="rounded-3xl border border-outline bg-surface p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-ink-muted">
                  {new Intl.DateTimeFormat('ar-EG', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }).format(activeDay.gregorian)}
                </p>
                <h3 className="mt-1 font-display text-3xl font-bold text-ink">
                  {activeDay.hijriDay} {monthData.monthNameAr}
                </h3>
              </div>
              <Moon className="h-6 w-6 text-brass shrink-0" aria-hidden="true" />
            </div>

            {activeDay.specialEventAr && (
              <p className="rounded-2xl bg-brass-soft px-4 py-2.5 text-sm font-medium text-ink">
                {activeDay.specialEventAr}
              </p>
            )}

            <div className="text-xs sm:text-sm text-ink-muted leading-relaxed space-y-1">
              {activeDay.fastingForbidden ? (
                <p>يحرم الصيام في هذا اليوم المبارك.</p>
              ) : (
                <>
                  {activeDay.isWhiteDay && (
                    <p>• من الأيام البيض التي أوصى النبي ﷺ بصيامها.</p>
                  )}
                  {activeDay.isMondayOrThursday && (
                    <p>• يوم تُعرض فيه الأعمال ويُسنّ صيامه.</p>
                  )}
                  {!activeDay.isWhiteDay &&
                    !activeDay.isMondayOrThursday &&
                    !activeDay.specialEventAr && (
                      <p>يمكنك تسجيل صيام التطوع أو القضاء لهذا اليوم.</p>
                    )}
                </>
              )}
            </div>

            {!activeDay.fastingForbidden && (
              <button
                type="button"
                onClick={() => toggleFastingDay(activeDay.dateKey)}
                className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-colors ${
                  fastingDays[activeDay.dateKey]
                    ? 'bg-emerald-container text-emerald-brand'
                    : 'bg-emerald-brand text-emerald-ink hover:opacity-92'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {fastingDays[activeDay.dateKey] ? 'تم تسجيل صيام هذا اليوم' : 'سجّل صيام هذا اليوم'}
                </span>
              </button>
            )}
          </div>
        )}

        <div className="rounded-3xl border border-outline bg-surface p-5">
          <h3 className="text-sm font-semibold text-ink mb-3">
            أبرز أيام هذا الشهر
          </h3>
          {recommendedEvents.length === 0 ? (
            <p className="text-xs text-ink-muted">لا توجد مناسبات خاصة هذا الشهر.</p>
          ) : (
            <div className="divide-y divide-outline">
              {recommendedEvents.slice(0, 6).map((ev) => (
                <button
                  key={ev.dateKey}
                  type="button"
                  onClick={() => setSelectedDay(ev)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-3 py-2 text-start text-xs hover:text-emerald-brand"
                >
                  <span className="font-medium text-ink truncate">
                    {ev.specialEventAr ?? 'الأيام البيض'}
                  </span>
                  <span className="text-ink-muted tabular-nums shrink-0">
                    {ev.hijriDay} {monthData.monthNameAr}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

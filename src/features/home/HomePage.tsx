import React, { useMemo } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookMarked,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Fingerprint,
  Heart,
  MapPin,
} from 'lucide-react';
import {
  formatGregorianDateAr,
  formatHijriDateAr,
  getGreetingByHour,
} from '../../core/date/hijriDate';
import { getTodayFastingNoticeAr } from '../../core/date/hijriCalendar';
import { getTodayDateKey } from '../../core/storage/storageService';
import {
  formatCountdown,
  formatPrayerClock,
  PRAYER_LABELS_AR,
} from '../../core/prayer/prayerCalculator';
import { ADHKAR_CATEGORIES } from '../../data/adhkarCatalog';
import type { FardPrayerKey } from '../../domain/models';
import { useApp } from '../../state/AppContext';
import { CategoryIcon } from '../../components/CategoryIcon';
import { ProgressRing } from '../../components/ProgressRing';

const FARD_KEYS: FardPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const HomePage: React.FC = () => {
  const {
    now,
    settings,
    prayerTimes,
    nextPrayer,
    getCategoryProgress,
    openAdhkarCategory,
    openPrayerSection,
    openToolsSection,
    setActiveTab,
    tasbihTodayTotal,
    streakDays,
    favorites,
    prayerLogs,
    todayPrayerLog,
    cycleTodayPrayerStatus,
    prayerStreakDays,
    completedSurahsToday,
    goodDeeds,
  } = useApp();

  const last7Prayers = useMemo(() => {
    const arr: Array<{ key: string; count: number; label: string }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = getTodayDateKey(d);
      const log = prayerLogs[key];
      const count = log
        ? FARD_KEYS.filter((k) => log[k] && log[k] !== 'none').length
        : 0;
      const label = new Intl.DateTimeFormat('ar-EG', { weekday: 'narrow' }).format(d);
      arr.push({ key, count, label });
    }
    return arr;
  }, [now, prayerLogs]);

  const hijri = formatHijriDateAr(now);
  const gregorian = formatGregorianDateAr(now);
  const greeting = getGreetingByHour(now.getHours());
  const fastingNotice = useMemo(
    () => getTodayFastingNoticeAr(now),
    [now.getFullYear(), now.getMonth(), now.getDate()]
  );

  const morningProgress = getCategoryProgress('morning');
  const eveningProgress = getCategoryProgress('evening');

  const loggedTodayCount = FARD_KEYS.filter((k) => todayPrayerLog[k] !== 'none').length;

  const prayerList: Array<{
    key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
    time: Date;
  }> = [
    { key: 'fajr', time: prayerTimes.fajr },
    { key: 'sunrise', time: prayerTimes.sunrise },
    { key: 'dhuhr', time: prayerTimes.dhuhr },
    { key: 'asr', time: prayerTimes.asr },
    { key: 'maghrib', time: prayerTimes.maghrib },
    { key: 'isha', time: prayerTimes.isha },
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Top Contextual Date & Location Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-ink-muted">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-ink">{hijri}</span>
          <span aria-hidden="true">·</span>
          <span>{gregorian}</span>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 py-1 text-xs sm:text-sm font-medium text-emerald-brand transition-colors hover:bg-emerald-container/60"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{settings.location.nameAr}</span>
        </button>
      </div>

      {/* Sunnah Fasting Notice */}
      {fastingNotice && (
        <button
          type="button"
          onClick={() => openPrayerSection('calendar')}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-brass/30 bg-brass-soft/65 px-4 py-3 text-start transition-colors hover:bg-brass-soft"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Calendar className="h-4 w-4 text-brass shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium text-ink truncate">
              {fastingNotice}
            </span>
          </div>
          <span className="text-xs font-semibold text-brass shrink-0 whitespace-nowrap">
            التقويم الهجري
          </span>
        </button>
      )}

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        <div className="relative lg:col-span-7 overflow-hidden rounded-3xl bg-[#0F5132] min-h-[240px] sm:min-h-[270px] flex flex-col justify-end">
          <img
            src="/src/assets/images/hero_mosque_courtyard_1798314653442.jpg"
            alt="فناء معماري إسلامي هادئ في ضوء الفجر"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#092919]/92 via-[#092919]/52 to-[#092919]/15"
            aria-hidden="true"
          />
          <div className="relative z-10 p-6 sm:p-8 text-white">
            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-snug text-balance">
              {greeting.titleAr}
            </h1>
            <p className="mt-2 max-w-xl text-sm sm:text-base leading-relaxed text-white/85">
              {greeting.subtitleAr}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openAdhkarCategory(greeting.suggestedCategory)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#0F5132] transition-opacity hover:opacity-95 whitespace-nowrap"
              >
                <span>ابدأ الأذكار الآن</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quran')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 whitespace-nowrap"
              >
                <BookMarked className="h-4 w-4" aria-hidden="true" />
                <span>الورد والسور</span>
              </button>
            </div>
          </div>
        </div>

        {/* Next Prayer Countdown Card */}
        <div className="lg:col-span-5 rounded-3xl border border-outline bg-surface p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-ink-muted">الصلاة القادمة</p>
              <h2 className="mt-1 font-display text-3xl font-bold text-ink">
                {nextPrayer.labelAr}
              </h2>
              <p className="mt-1 text-sm font-medium text-emerald-brand tabular-nums">
                {formatPrayerClock(nextPrayer.time, settings.use24HourClock)}
              </p>
            </div>
            <ProgressRing
              percent={nextPrayer.progressPercent}
              size={84}
              strokeWidth={7}
              trackClassName="stroke-surface-tonal"
              progressClassName="stroke-brass"
            >
              <span className="text-xs font-semibold text-ink tabular-nums">
                {nextPrayer.progressPercent}%
              </span>
            </ProgressRing>
          </div>

          <div className="mt-5 rounded-2xl bg-surface-tonal px-4 py-3.5 flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm text-ink-muted">الوقت المتبقي</span>
            <span dir="ltr" className="text-2xl font-bold tracking-tight text-ink tabular-nums">
              {formatCountdown(nextPrayer.remainingMs)}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-ink-muted">
            <button
              type="button"
              onClick={() => openPrayerSection('times')}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-emerald-brand hover:underline"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>جدول المواقيت</span>
            </button>
            <button
              type="button"
              onClick={() => openPrayerSection('qibla')}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-ink-muted hover:text-ink"
            >
              <Compass className="h-4 w-4 text-brass" aria-hidden="true" />
              <span>القبلة</span>
            </button>
          </div>
        </div>
      </section>

      {/* Daily Prayer Strip */}
      <section aria-label="مواقيت الصلاة اليوم" className="rounded-3xl border border-outline bg-surface p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
          {prayerList.map((entry) => {
            const isNext = nextPrayer.key === entry.key;
            return (
              <button
                key={entry.key}
                type="button"
                onClick={() => openPrayerSection('times')}
                className={`flex min-h-[66px] flex-col items-center justify-center rounded-2xl px-2 py-2 transition-colors ${
                  isNext
                    ? 'bg-emerald-container text-emerald-brand'
                    : 'bg-surface-tonal/60 text-ink hover:bg-surface-tonal'
                }`}
              >
                <span className={`text-xs ${isNext ? 'font-semibold' : 'text-ink-muted'}`}>
                  {PRAYER_LABELS_AR[entry.key]}
                </span>
                <span className="mt-1 text-sm sm:text-base font-semibold tabular-nums whitespace-nowrap">
                  {formatPrayerClock(entry.time, settings.use24HourClock)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Prayer Log Check-off Strip */}
        <div className="pt-3 border-t border-outline/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => openPrayerSection('tracker')}
            className="text-xs font-medium text-ink-muted hover:text-emerald-brand text-start tabular-nums whitespace-nowrap"
          >
            سجل صلواتك اليوم ({loggedTodayCount}/5) · اضغط للتغيير
          </button>
          <div className="grid grid-cols-5 gap-1.5 sm:flex sm:items-center">
            {FARD_KEYS.map((key) => {
              const status = todayPrayerLog[key];
              const isDone = status !== 'none';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => cycleTodayPrayerStatus(key)}
                  title={`${PRAYER_LABELS_AR[key]} — اضغط لتبديل الحالة`}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    status === 'jamaah'
                      ? 'border-emerald-brand bg-emerald-brand text-emerald-ink'
                      : status === 'prayed'
                        ? 'border-emerald-brand/50 bg-emerald-container text-emerald-brand'
                        : status === 'late'
                          ? 'border-brass/50 bg-brass-soft text-brass'
                          : 'border-outline bg-canvas text-ink-muted hover:text-ink'
                  }`}
                >
                  {isDone && <CheckCircle2 className="h-3.5 w-3.5 hidden sm:inline" />}
                  <span>{PRAYER_LABELS_AR[key]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Daily Progress Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => openAdhkarCategory('morning')}
          className="rounded-3xl border border-outline bg-surface p-4 sm:p-5 text-start transition-colors hover:border-emerald-brand/40"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink">أذكار الصباح</span>
            <ProgressRing percent={morningProgress.percent} size={46} strokeWidth={5}>
              <span className="text-[11px] font-semibold tabular-nums">
                {morningProgress.percent}%
              </span>
            </ProgressRing>
          </div>
          <p className="mt-3 text-xs text-ink-muted tabular-nums">
            {morningProgress.completedItems} من {morningProgress.totalItems} ذكراً
          </p>
        </button>

        <button
          type="button"
          onClick={() => openAdhkarCategory('evening')}
          className="rounded-3xl border border-outline bg-surface p-4 sm:p-5 text-start transition-colors hover:border-emerald-brand/40"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink">أذكار المساء</span>
            <ProgressRing percent={eveningProgress.percent} size={46} strokeWidth={5}>
              <span className="text-[11px] font-semibold tabular-nums">
                {eveningProgress.percent}%
              </span>
            </ProgressRing>
          </div>
          <p className="mt-3 text-xs text-ink-muted tabular-nums">
            {eveningProgress.completedItems} من {eveningProgress.totalItems} ذكراً
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tasbih')}
          className="rounded-3xl border border-outline bg-surface p-4 sm:p-5 text-start transition-colors hover:border-emerald-brand/40"
        >
          <span className="text-xs font-medium text-ink-muted">تسبيحات اليوم</span>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-ink tabular-nums">
            {tasbihTodayTotal}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-brand font-medium">
            <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
            <span>المسبحة الإلكترونية</span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => openPrayerSection('tracker')}
          className="rounded-3xl border border-outline bg-surface p-4 sm:p-5 text-start transition-colors hover:border-emerald-brand/40"
        >
          <span className="text-xs font-medium text-ink-muted">سلسلة المداومة</span>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-brass tabular-nums">
            {Math.max(streakDays, prayerStreakDays)} أيام
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            {completedSurahsToday.length} سور مقروءة اليوم
          </p>
        </button>
      </section>

      {/* Featured Categories + Lantern Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        <div className="lg:col-span-8 rounded-3xl border border-outline bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-semibold text-ink">أبواب الأذكار</h2>
            <button
              type="button"
              onClick={() => openAdhkarCategory(null)}
              className="text-xs sm:text-sm font-medium text-emerald-brand hover:underline whitespace-nowrap"
            >
              عرض الكل
            </button>
          </div>
          <div className="divide-y divide-outline">
            {ADHKAR_CATEGORIES.slice(0, 5).map((cat) => {
              const prog = getCategoryProgress(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => openAdhkarCategory(cat.id)}
                  className="flex min-h-[64px] w-full items-center gap-4 py-3 text-start transition-colors hover:bg-surface-tonal/40 rounded-xl px-2 -mx-2"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-container text-emerald-brand">
                    <CategoryIcon name={cat.iconName} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm sm:text-base font-semibold text-ink truncate">
                      {cat.titleAr}
                    </p>
                    <p className="text-xs text-ink-muted truncate">{cat.recommendedTimeAr}</p>
                  </div>
                  <div className="text-xs font-medium text-ink-muted tabular-nums shrink-0">
                    {prog.completedItems}/{prog.totalItems}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-3xl border border-outline bg-surface overflow-hidden flex flex-col">
          <div className="relative h-48 lg:h-52 w-full bg-[#0F271D]">
            <img
              src="/src/assets/images/evening_prayer_lantern_1798314652926.jpg"
              alt="فانوس نحاسي هادئ بجوار سجادة صلاة"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-1 flex-col justify-between p-5">
            <div>
              <h3 className="font-display text-2xl font-bold text-ink">مختاراتك المفضلة</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                احتفظ بالأذكار والأدعية الأقرب إلى قلبك وشاركها كبطاقات مصوّرة جميلة في أي وقت.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAdhkarCategory('favorites')}
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-surface-tonal px-4 text-sm font-medium text-ink transition-colors hover:bg-emerald-container hover:text-emerald-brand"
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">عرض المفضلة ({favorites.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Companion Worship Tools & Monthly Insights Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => openToolsSection('report')}
          className="rounded-3xl border border-outline bg-surface p-5 text-start transition-colors hover:border-emerald-brand/45 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-ink">التقرير الشهري</h3>
              <p className="text-xs text-ink-muted">نشاط آخر 7 أيام</p>
            </div>
            <BarChart3 className="h-5 w-5 text-emerald-brand shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-end gap-1.5 h-12">
            {last7Prayers.map((d) => (
              <div key={d.key} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
                <div
                  className={`w-full rounded-t-sm ${
                    d.count === 5
                      ? 'bg-emerald-brand'
                      : d.count >= 1
                        ? 'bg-emerald-brand/55'
                        : 'bg-surface-tonal'
                  }`}
                  style={{ height: d.count > 0 ? `${Math.max(20, (d.count / 5) * 100)}%` : '12%' }}
                />
                <span className="text-[9px] text-ink-muted leading-none">{d.label}</span>
              </div>
            ))}
          </div>
        </button>

        <button
          type="button"
          onClick={() => openToolsSection('names')}
          className="rounded-3xl border border-outline bg-surface p-5 text-start transition-colors hover:border-emerald-brand/45 flex flex-col justify-between gap-3"
        >
          <p className="text-xs font-medium text-brass">تأمل يومي</p>
          <div>
            <h3 className="font-display text-2xl font-bold text-ink">أسماء الله الحسنى</h3>
            <p className="mt-1 text-xs text-ink-muted">
              تصفّح 99 اسماً بمعانيها ونطقها الصوتي وشاركها
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openToolsSection('deeds')}
          className="rounded-3xl border border-outline bg-surface p-5 text-start transition-colors hover:border-emerald-brand/45 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted tabular-nums">
              {goodDeeds.length} عمل مسجّل
            </span>
            <Heart className="h-4 w-4 text-emerald-brand shrink-0" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-ink">الصدقات والأعمال</h3>
            <p className="mt-1 text-xs text-ink-muted">
              سجل خاص محلي للصدقات وأبواب الخير اليومية
            </p>
          </div>
        </button>
      </section>
    </div>
  );
};

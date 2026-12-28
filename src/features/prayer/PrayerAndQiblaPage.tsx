import React, { useEffect, useMemo, useState } from 'react';
import { Bell, BellOff, Compass, MapPin, Navigation } from 'lucide-react';
import {
  CALCULATION_METHODS,
  formatCountdown,
  formatPrayerClock,
  PRAYER_LABELS_AR,
} from '../../core/prayer/prayerCalculator';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  getCardinalDirectionAr,
} from '../../core/qibla/qiblaMath';
import { formatGregorianDateAr, formatHijriDateAr } from '../../core/date/hijriDate';
import { useApp, type PrayerSectionTab } from '../../state/AppContext';
import { ProgressRing } from '../../components/ProgressRing';
import { PrayerTrackerPanel } from './PrayerTrackerPanel';
import { HijriCalendarPanel } from './HijriCalendarPanel';

const SECTION_TABS: Array<{ id: PrayerSectionTab; label: string }> = [
  { id: 'times', label: 'المواقيت' },
  { id: 'tracker', label: 'السجل' },
  { id: 'calendar', label: 'التقويم' },
  { id: 'qibla', label: 'القبلة' },
];

export const PrayerAndQiblaPage: React.FC = () => {
  const {
    now,
    settings,
    updateSettings,
    prayerTimes,
    nextPrayer,
    prayerSection,
    openPrayerSection,
    setActiveTab,
    pushToast,
  } = useApp();

  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState(false);

  const qiblaBearing = useMemo(
    () =>
      calculateQiblaBearing(
        settings.location.latitude,
        settings.location.longitude
      ),
    [settings.location.latitude, settings.location.longitude]
  );

  const distanceKm = useMemo(
    () =>
      calculateDistanceToKaabaKm(
        settings.location.latitude,
        settings.location.longitude
      ),
    [settings.location.latitude, settings.location.longitude]
  );

  const relativeAngle = ((qiblaBearing - deviceHeading) % 360 + 360) % 360;
  const isAligned = relativeAngle < 6 || relativeAngle > 354;

  useEffect(() => {
    if (!sensorActive || prayerSection !== 'qibla') return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitEvent = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof webkitEvent.webkitCompassHeading === 'number') {
        setDeviceHeading(webkitEvent.webkitCompassHeading);
      } else if (typeof e.alpha === 'number') {
        setDeviceHeading((360 - e.alpha) % 360);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [sensorActive, prayerSection]);

  const enableCompassSensor = async () => {
    const orientationCtor = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof orientationCtor?.requestPermission === 'function') {
      try {
        const res = await orientationCtor.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
          pushToast('تم تفعيل البوصلة', 'وجّه جهازك أفقياً للعثور على اتجاه القبلة.');
        } else {
          pushToast('لم يُمنح الإذن', 'يمكنك استخدام مؤشر الدوران يدوياً لمعرفة الاتجاه.');
        }
      } catch {
        pushToast('البوصلة غير متاحة', 'يمكنك تحريك المؤشر يدوياً أدناه.');
      }
    } else if ('DeviceOrientationEvent' in window) {
      setSensorActive(true);
      pushToast('تم تفعيل مستشعر الاتجاه', 'حرّك هاتفك بشكل أفقي للمعايرة.');
    } else {
      pushToast('غير مدعوم', 'استخدم الدرجة الجغرافية أو مؤشر الدوران.');
    }
  };

  const togglePrayerAlert = (key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha') => {
    updateSettings({
      prayerAlerts: {
        ...settings.prayerAlerts,
        [key]: !settings.prayerAlerts[key],
      },
    });
  };

  const prayerRows: Array<{
    key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
    time: Date;
    alertable: boolean;
  }> = [
    { key: 'fajr', time: prayerTimes.fajr, alertable: true },
    { key: 'sunrise', time: prayerTimes.sunrise, alertable: false },
    { key: 'dhuhr', time: prayerTimes.dhuhr, alertable: true },
    { key: 'asr', time: prayerTimes.asr, alertable: true },
    { key: 'maghrib', time: prayerTimes.maghrib, alertable: true },
    { key: 'isha', time: prayerTimes.isha, alertable: true },
  ];

  const method = CALCULATION_METHODS[settings.calculationMethod];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            الصلاة والتقويم والقبلة
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-ink-muted">
            <span>{formatHijriDateAr(now)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatGregorianDateAr(now)}</span>
          </div>
        </div>

        {/* 4-Tab Segmented Control */}
        <div
          role="tablist"
          aria-label="أقسام الصلاة والتقويم"
          className="inline-flex items-center rounded-2xl border border-outline bg-surface-tonal p-1 overflow-x-auto max-w-full"
        >
          {SECTION_TABS.map((tab) => {
            const active = prayerSection === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => openPrayerSection(tab.id)}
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

      {prayerSection === 'times' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Next Prayer Summary */}
          <section className="lg:col-span-5 rounded-3xl border border-outline bg-surface p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-ink-muted">الصلاة القادمة</p>
                <h2 className="mt-1 font-display text-4xl font-bold text-ink">
                  {nextPrayer.labelAr}
                </h2>
                <p className="mt-1 text-base font-semibold text-emerald-brand tabular-nums">
                  {formatPrayerClock(nextPrayer.time, settings.use24HourClock)}
                </p>
              </div>
              <ProgressRing
                percent={nextPrayer.progressPercent}
                size={96}
                strokeWidth={8}
                progressClassName="stroke-brass"
              >
                <span className="text-sm font-semibold tabular-nums text-ink">
                  {nextPrayer.progressPercent}%
                </span>
              </ProgressRing>
            </div>

            <div className="rounded-2xl bg-surface-tonal p-4 flex items-center justify-between">
              <span className="text-sm text-ink-muted">الوقت المتبقي</span>
              <span dir="ltr" className="text-2xl font-bold text-ink tabular-nums">
                {formatCountdown(nextPrayer.remainingMs)}
              </span>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-outline text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">منتصف الليل الشرعي</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatPrayerClock(prayerTimes.midnight, settings.use24HourClock)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">بداية الثلث الأخير من الليل</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatPrayerClock(prayerTimes.lastThirdStart, settings.use24HourClock)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">طريقة الحساب</span>
                <span className="font-medium text-ink truncate">{method.nameAr}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">الموقع</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="inline-flex items-center gap-1 font-medium text-emerald-brand hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{settings.location.nameAr}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Prayer Times Table */}
          <section className="lg:col-span-7 rounded-3xl border border-outline bg-surface overflow-hidden">
            <div className="px-5 py-4 border-b border-outline flex items-center justify-between">
              <h3 className="text-base font-semibold text-ink">جدول اليوم</h3>
              <span className="text-xs text-ink-muted">
                تنبيه قبل الأذان بـ {settings.prayerAlerts.minutesBefore} دقائق
              </span>
            </div>
            <div className="divide-y divide-outline">
              {prayerRows.map((row) => {
                const isNext = nextPrayer.key === row.key;
                const alertOn =
                  row.alertable &&
                  settings.prayerAlerts[
                    row.key as 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
                  ];
                return (
                  <div
                    key={row.key}
                    className={`flex min-h-[64px] items-center justify-between gap-4 px-5 py-3 transition-colors ${
                      isNext ? 'bg-emerald-container/45' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`text-base font-semibold ${
                          isNext ? 'text-emerald-brand' : 'text-ink'
                        }`}
                      >
                        {PRAYER_LABELS_AR[row.key]}
                      </span>
                      {isNext && (
                        <span className="text-xs font-medium text-emerald-brand">
                          القادمة
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span
                        className={`text-lg font-bold tabular-nums ${
                          isNext ? 'text-emerald-brand' : 'text-ink'
                        }`}
                      >
                        {formatPrayerClock(row.time, settings.use24HourClock)}
                      </span>
                      {row.alertable ? (
                        <button
                          type="button"
                          onClick={() =>
                            togglePrayerAlert(
                              row.key as 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
                            )
                          }
                          aria-label={
                            alertOn
                              ? `إيقاف تنبيه ${PRAYER_LABELS_AR[row.key]}`
                              : `تفعيل تنبيه ${PRAYER_LABELS_AR[row.key]}`
                          }
                          className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition-colors ${
                            alertOn
                              ? 'bg-emerald-container text-emerald-brand'
                              : 'bg-surface-tonal text-ink-muted hover:text-ink'
                          }`}
                        >
                          {alertOn ? (
                            <Bell className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <BellOff className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        <div className="w-10" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {prayerSection === 'tracker' && <PrayerTrackerPanel />}

      {prayerSection === 'calendar' && <HijriCalendarPanel />}

      {prayerSection === 'qibla' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <section className="lg:col-span-7 rounded-3xl border border-outline bg-surface p-6 sm:p-10 flex flex-col items-center">
            <div className="relative w-[280px] h-[280px] sm:w-[320px] sm:h-[320px]">
              <svg
                viewBox="0 0 320 320"
                className="w-full h-full transition-transform duration-150 ease-out"
                style={{ transform: `rotate(${-deviceHeading}deg)` }}
                role="img"
                aria-label={`بوصلة القبلة: ${Math.round(qiblaBearing)} درجة`}
              >
                <circle
                  cx="160"
                  cy="160"
                  r="146"
                  fill="none"
                  className="stroke-outline"
                  strokeWidth="2"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="128"
                  fill="none"
                  className="stroke-surface-tonal"
                  strokeWidth="10"
                />
                {Array.from({ length: 36 }).map((_, idx) => {
                  const angle = idx * 10;
                  const major = idx % 9 === 0;
                  const rad = ((angle - 90) * Math.PI) / 180;
                  const rOuter = 146;
                  const rInner = major ? 132 : 139;
                  return (
                    <line
                      key={angle}
                      x1={160 + rInner * Math.cos(rad)}
                      y1={160 + rInner * Math.sin(rad)}
                      x2={160 + rOuter * Math.cos(rad)}
                      y2={160 + rOuter * Math.sin(rad)}
                      className={major ? 'stroke-ink' : 'stroke-ink-muted/50'}
                      strokeWidth={major ? 2.5 : 1.2}
                    />
                  );
                })}
                <text x="160" y="34" textAnchor="middle" className="fill-ink text-sm font-bold">
                  ش
                </text>
                <text x="292" y="165" textAnchor="middle" className="fill-ink-muted text-sm font-medium">
                  شر
                </text>
                <text x="160" y="297" textAnchor="middle" className="fill-ink-muted text-sm font-medium">
                  ج
                </text>
                <text x="28" y="165" textAnchor="middle" className="fill-ink-muted text-sm font-medium">
                  غ
                </text>

                <g transform={`rotate(${qiblaBearing} 160 160)`}>
                  <polygon
                    points="160,42 149,160 171,160"
                    className={isAligned ? 'fill-emerald-brand' : 'fill-brass'}
                  />
                  <polygon
                    points="160,248 153,160 167,160"
                    className="fill-ink-muted/35"
                  />
                  <rect
                    x="151"
                    y="28"
                    width="18"
                    height="18"
                    rx="3"
                    fill="#121D17"
                    stroke="#D4B26C"
                    strokeWidth="2"
                  />
                </g>
                <circle cx="160" cy="160" r="11" className="fill-surface stroke-brass" strokeWidth="3" />
              </svg>
            </div>

            <p
              className={`mt-5 text-sm font-semibold ${
                isAligned ? 'text-emerald-brand' : 'text-ink-muted'
              }`}
            >
              {isAligned
                ? 'أنت الآن متجه نحو الكعبة المشرفة مباشرة'
                : 'حرّك جهازك أو المؤشر حتى يشير رمز الكعبة إلى الأعلى'}
            </p>
          </section>

          <section className="lg:col-span-5 rounded-3xl border border-outline bg-surface p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-ink-muted">زاوية القبلة من الشمال الحقيقي</p>
              <p className="mt-1 text-4xl font-bold text-ink tabular-nums">
                {Math.round(qiblaBearing)}°
              </p>
              <p className="mt-1 text-sm text-emerald-brand font-medium">
                باتجاه {getCardinalDirectionAr(qiblaBearing)}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-outline text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">المسافة إلى مكة المكرمة</span>
                <span className="font-semibold text-ink tabular-nums">
                  {distanceKm.toLocaleString('ar-EG')} كم
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">موقعك المعتمد</span>
                <span className="font-medium text-ink">{settings.location.nameAr}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label
                htmlFor="compass-heading-slider"
                className="flex items-center justify-between text-xs text-ink-muted"
              >
                <span>تدوير البوصلة يدوياً للتجربة</span>
                <span className="tabular-nums">{Math.round(deviceHeading)}°</span>
              </label>
              <input
                id="compass-heading-slider"
                type="range"
                min={0}
                max={360}
                value={Math.round(deviceHeading)}
                onChange={(e) => {
                  setSensorActive(false);
                  setDeviceHeading(Number(e.target.value));
                }}
                className="w-full accent-emerald-brand"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={enableCompassSensor}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-brand px-4 text-sm font-medium text-emerald-ink hover:opacity-92"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>{sensorActive ? 'البوصلة الحية مفعّلة' : 'تفعيل بوصلة الجهاز'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-outline bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-tonal"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>تغيير الموقع</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

import React, { useRef, useState } from 'react';
import {
  Bell,
  Clock,
  Crosshair,
  Database,
  Download,
  MapPin,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Square,
  Sun,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { CALCULATION_METHODS } from '../../core/prayer/prayerCalculator';
import { requestCurrentLocation } from '../../core/location/locationService';
import {
  getNotificationPermission,
  requestNotificationPermission,
  showLocalNotification,
} from '../../core/notifications/notificationService';
import {
  ADHAN_TONES,
  playAdhanChime,
  stopAdhanChime,
} from '../../core/audio/adhanAudio';
import { CITIES_CATALOG } from '../../data/citiesCatalog';
import type { AdhanToneId, AsrSchool, CalculationMethodId } from '../../domain/models';
import { useApp } from '../../state/AppContext';
import { PWAInstallButton } from '../../components/PWAInstallButton';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    toggleTheme,
    updateReminder,
    addReminder,
    deleteReminder,
    pushToast,
    exportBackupJson,
    importBackupJson,
    resetAllLocalData,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [notifPerm, setNotifPerm] = useState(getNotificationPermission());
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const [showAddRem, setShowAddRem] = useState(false);
  const [remTitle, setRemTitle] = useState('');
  const [remDesc, setRemDesc] = useState('');
  const [remTime, setRemTime] = useState('07:00');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleUseGPS = async () => {
    setLocLoading(true);
    setLocError(null);
    const result = await requestCurrentLocation();
    setLocLoading(false);
    if (result.ok && result.location) {
      updateSettings({ location: result.location });
      pushToast('تم تحديث الموقع', 'حُسبت مواقيت الصلاة والقبلة لإحداثياتك الحالية.');
    } else if (result.errorAr) {
      setLocError(result.errorAr);
    }
  };

  const handleCityChange = (cityId: string) => {
    const found = CITIES_CATALOG.find((c) => c.id === cityId);
    if (found) {
      setLocError(null);
      updateSettings({ location: found });
      pushToast(`تم اختيار ${found.nameAr}`, 'تحديث مواقيت الصلاة والقبلة تم فوراً.');
    }
  };

  const handleEnableNotifications = async () => {
    const status = await requestNotificationPermission();
    setNotifPerm(status);
    if (status === 'granted') {
      showLocalNotification('أذكاري', 'تم تفعيل الإشعارات اليومية بنجاح.');
      pushToast('تم تفعيل الإشعارات', 'ستصلك تنبيهات الأذكار والصلوات عند حلول وقتها.');
    } else if (status === 'denied') {
      pushToast('الإشعارات محظورة', 'يمكنك السماح بالإشعارات من إعدادات المتصفح.');
    }
  };

  const handleTestNotification = () => {
    const sent = showLocalNotification(
      'أذكاري · تجربة التنبيه',
      'سبحان الله وبحمده، سبحان الله العظيم.'
    );
    if (settings.adhanTone !== 'silent') {
      playAdhanChime(settings.adhanTone, settings.adhanVolume);
    }
    pushToast(
      sent ? 'أُرسل إشعار المتصفح' : 'تنبيه تجريبي',
      'سبحان الله وبحمده، سبحان الله العظيم.'
    );
  };

  const handlePreviewTone = () => {
    if (previewPlaying) {
      stopAdhanChime();
      setPreviewPlaying(false);
      return;
    }
    setPreviewPlaying(true);
    playAdhanChime(settings.adhanTone, settings.adhanVolume, () =>
      setPreviewPlaying(false)
    );
  };

  const handleExportBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `adhkari-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage({ ok: true, text: 'تم تصدير النسخة الاحتياطية بنجاح.' });
    pushToast('تم حفظ النسخة الاحتياطية', 'احتفظ بالملف لاستعادة سجلاتك في أي وقت.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const result = importBackupJson(content);
      setBackupMessage({ ok: result.ok, text: result.messageAr });
    };
    reader.onerror = () => {
      setBackupMessage({ ok: false, text: 'تعذر قراءة الملف المحدد.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    addReminder(remTitle, remDesc, remTime);
    setRemTitle('');
    setRemDesc('');
    setRemTime('07:00');
    setShowAddRem(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          الإعدادات والتنبيهات
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          الموقع، طريقة الحساب، صوت الأذان، التذكيرات، والنسخ الاحتياطي المحلي
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Location & Calculation Method */}
        <section className="rounded-3xl border border-outline bg-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-5 w-5 text-emerald-brand" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink">الموقع وحساب المواقيت</h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleUseGPS}
              disabled={locLoading}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-brand px-4 text-sm font-medium text-emerald-ink transition-opacity hover:opacity-92 disabled:opacity-60 whitespace-nowrap"
            >
              <Crosshair className="h-4 w-4" aria-hidden="true" />
              <span>{locLoading ? 'جاري التحديد...' : 'تحديد موقعي تلقائياً'}</span>
            </button>

            <select
              aria-label="اختيار المدينة"
              value={settings.location.isGPS ? '' : settings.location.id}
              onChange={(e) => handleCityChange(e.target.value)}
              className="flex-1 min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink focus:border-emerald-brand focus:outline-none"
            >
              {settings.location.isGPS && (
                <option value="">موقعي الحالي ({settings.location.countryAr})</option>
              )}
              {CITIES_CATALOG.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.nameAr} — {city.countryAr}
                </option>
              ))}
            </select>
          </div>

          {locError && (
            <p className="text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 rounded-xl px-3.5 py-2.5">
              {locError}
            </p>
          )}

          <div className="space-y-4 pt-3 border-t border-outline">
            <div>
              <label
                htmlFor="calc-method"
                className="block text-xs font-medium text-ink-muted mb-1.5"
              >
                طريقة حساب مواقيت الصلاة
              </label>
              <select
                id="calc-method"
                value={settings.calculationMethod}
                onChange={(e) =>
                  updateSettings({
                    calculationMethod: e.target.value as CalculationMethodId,
                  })
                }
                className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink focus:border-emerald-brand focus:outline-none"
              >
                {Object.values(CALCULATION_METHODS).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nameAr} ({m.regionAr})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-ink-muted mb-2">
                مذهب حساب صلاة العصر
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'shafi', label: 'الجمهور (شافعي · مالكي · حنبلي)' },
                    { id: 'hanafi', label: 'الحنفي' },
                  ] as Array<{ id: AsrSchool; label: string }>
                ).map((school) => (
                  <button
                    key={school.id}
                    type="button"
                    onClick={() => updateSettings({ asrSchool: school.id })}
                    className={`min-h-[44px] rounded-xl border px-3 text-xs sm:text-sm font-medium transition-colors ${
                      settings.asrSchool === school.id
                        ? 'border-emerald-brand bg-emerald-container text-emerald-brand'
                        : 'border-outline bg-canvas text-ink-muted hover:text-ink'
                    }`}
                  >
                    {school.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="alert-minutes"
                className="flex items-center justify-between text-xs font-medium text-ink-muted mb-1.5"
              >
                <span>التنبيه قبل وقت الصلاة بـ</span>
                <span className="text-ink tabular-nums">
                  {settings.prayerAlerts.minutesBefore === 0
                    ? 'عند الأذان مباشرة'
                    : `${settings.prayerAlerts.minutesBefore} دقائق`}
                </span>
              </label>
              <input
                id="alert-minutes"
                type="range"
                min={0}
                max={30}
                step={5}
                value={settings.prayerAlerts.minutesBefore}
                onChange={(e) =>
                  updateSettings({
                    prayerAlerts: {
                      ...settings.prayerAlerts,
                      minutesBefore: Number(e.target.value),
                    },
                  })
                }
                className="w-full accent-emerald-brand"
              />
            </div>
          </div>
        </section>

        {/* Audio Adhan Chime & Recitation */}
        <section className="rounded-3xl border border-outline bg-surface p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Volume2 className="h-5 w-5 text-emerald-brand" aria-hidden="true" />
              <h2 className="text-base font-semibold text-ink">صوت الأذان والقراءة الصوتية</h2>
            </div>
            <button
              type="button"
              onClick={handlePreviewTone}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-container px-3 text-xs font-semibold text-emerald-brand"
            >
              {previewPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>إيقاف</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>معاينة</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-2">
            {ADHAN_TONES.map((tone) => {
              const active = settings.adhanTone === tone.id;
              return (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => updateSettings({ adhanTone: tone.id as AdhanToneId })}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start transition-colors ${
                    active
                      ? 'border-emerald-brand bg-emerald-container/60 text-emerald-brand'
                      : 'border-outline bg-canvas text-ink hover:bg-surface-tonal'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold">{tone.nameAr}</p>
                    <p
                      className={`text-xs ${
                        active ? 'text-emerald-brand/80' : 'text-ink-muted'
                      }`}
                    >
                      {tone.descriptionAr}
                    </p>
                  </div>
                  <span
                    className={`h-4 w-4 rounded-full border-2 shrink-0 ${
                      active
                        ? 'border-emerald-brand bg-emerald-brand'
                        : 'border-outline bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-outline">
            <div>
              <label
                htmlFor="adhan-vol"
                className="flex items-center justify-between text-xs text-ink-muted mb-1.5"
              >
                <span>مستوى صوت التنبيه</span>
                <span className="tabular-nums text-ink">
                  {Math.round(settings.adhanVolume * 100)}%
                </span>
              </label>
              <input
                id="adhan-vol"
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={settings.adhanVolume}
                onChange={(e) => updateSettings({ adhanVolume: Number(e.target.value) })}
                className="w-full accent-emerald-brand"
              />
            </div>

            <div>
              <label
                htmlFor="recite-rate"
                className="flex items-center justify-between text-xs text-ink-muted mb-1.5"
              >
                <span>سرعة القراءة الصوتية</span>
                <span className="tabular-nums text-ink">
                  {settings.recitationRate.toFixed(2)}×
                </span>
              </label>
              <input
                id="recite-rate"
                type="range"
                min={0.7}
                max={1.2}
                step={0.05}
                value={settings.recitationRate}
                onChange={(e) => updateSettings({ recitationRate: Number(e.target.value) })}
                className="w-full accent-emerald-brand"
              />
            </div>
          </div>
        </section>

        {/* Appearance & Preferences */}
        <section className="rounded-3xl border border-outline bg-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Clock className="h-5 w-5 text-emerald-brand" aria-hidden="true" />
            <h2 className="text-base font-semibold text-ink">المظهر وتجربة القراءة</h2>
          </div>

          <div className="flex items-center justify-between gap-4 py-1">
            <div>
              <p className="text-sm font-medium text-ink">الوضع الليلي</p>
              <p className="text-xs text-ink-muted">تباين مريح للقراءة في المساء والتهجّد</p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-outline bg-canvas px-4 text-xs font-medium text-ink hover:bg-surface-tonal"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-brass" />
                  <span>التبديل للنهاري</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-emerald-brand" />
                  <span>التبديل لليلي</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-3 border-t border-outline space-y-2">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>حجم خط الأذكار والقرآن</span>
              <span className="tabular-nums font-medium text-ink">
                {Math.round(settings.fontScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.9}
              max={1.4}
              step={0.05}
              value={settings.fontScale}
              onChange={(e) => updateSettings({ fontScale: Number(e.target.value) })}
              className="w-full accent-emerald-brand"
            />
            <p
              className="font-dhikr rounded-2xl bg-surface-tonal/70 px-4 py-3 text-ink"
              style={{ fontSize: `${1.15 * settings.fontScale}rem` }}
            >
              أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
            </p>
          </div>

          <div className="divide-y divide-outline border-t border-outline">
            <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4">
              <span className="text-sm text-ink">نظام 24 ساعة في عرض المواقيت</span>
              <input
                type="checkbox"
                checked={settings.use24HourClock}
                onChange={(e) => updateSettings({ use24HourClock: e.target.checked })}
                className="h-5 w-5 accent-emerald-brand"
              />
            </label>
            <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4">
              <span className="text-sm text-ink">صوت نقرة خفيف عند التسبيح</span>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                className="h-5 w-5 accent-emerald-brand"
              />
            </label>
            <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4">
              <span className="text-sm text-ink">اهتزاز خفيف أثناء العدّ (على الهاتف)</span>
              <input
                type="checkbox"
                checked={settings.hapticsEnabled}
                onChange={(e) => updateSettings({ hapticsEnabled: e.target.checked })}
                className="h-5 w-5 accent-emerald-brand"
              />
            </label>
          </div>

          <div className="pt-2">
            <PWAInstallButton variant="primary" />
          </div>
        </section>

        {/* JSON Backup & Restore */}
        <section className="rounded-3xl border border-outline bg-surface p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-emerald-brand" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-ink">النسخ الاحتياطي والاستعادة</h2>
              <p className="text-xs text-ink-muted">
                جميع بياناتك محفوظة محلياً؛ احفظ نسخة JSON لنقلها أو تأمينها
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-brand px-4 text-sm font-medium text-emerald-ink hover:opacity-92"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>تصدير نسخة JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-outline bg-canvas px-4 text-sm font-medium text-ink hover:bg-surface-tonal"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>استعادة من ملف JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>

          {backupMessage && (
            <p
              className={`rounded-xl px-4 py-2.5 text-xs font-medium ${
                backupMessage.ok
                  ? 'bg-emerald-container text-emerald-brand'
                  : 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400'
              }`}
            >
              {backupMessage.text}
            </p>
          )}

          <div className="pt-4 border-t border-outline flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-ink-muted">مسح السجلات والإعدادات المحلية</p>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إعادة ضبط البيانات</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAllLocalData();
                    setConfirmReset(false);
                  }}
                  className="min-h-[38px] rounded-xl bg-red-600 px-3 text-xs font-semibold text-white"
                >
                  تأكيد المسح
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] rounded-xl bg-surface-tonal px-3 text-xs font-medium text-ink"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Daily Reminders & Local Notifications */}
        <section className="lg:col-span-2 rounded-3xl border border-outline bg-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Bell className="h-5 w-5 text-emerald-brand" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-ink">التذكيرات اليومية والإشعارات</h2>
                <p className="text-xs text-ink-muted">
                  تعمل الإشعارات والصوت محلياً عند بقاء التطبيق مفتوحاً أو مثبّتاً
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {notifPerm !== 'granted' && notifPerm !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="min-h-[42px] rounded-xl bg-emerald-brand px-4 text-xs sm:text-sm font-medium text-emerald-ink hover:opacity-92"
                >
                  تفعيل إشعارات المتصفح
                </button>
              )}
              <button
                type="button"
                onClick={handleTestNotification}
                className="min-h-[42px] rounded-xl border border-outline bg-canvas px-4 text-xs sm:text-sm font-medium text-ink hover:bg-surface-tonal"
              >
                تجربة تنبيه وصوت
              </button>
              <button
                type="button"
                onClick={() => setShowAddRem(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-container px-4 text-xs sm:text-sm font-semibold text-emerald-brand"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>إضافة تذكير</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-outline">
            {settings.reminders.map((rem) => (
              <div
                key={rem.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 py-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{rem.titleAr}</p>
                  <p className="text-xs text-ink-muted">{rem.descriptionAr}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <input
                    type="time"
                    value={rem.time}
                    onChange={(e) => updateReminder(rem.id, { time: e.target.value })}
                    aria-label={`وقت تذكير ${rem.titleAr}`}
                    className="min-h-[40px] rounded-xl border border-outline bg-canvas px-2.5 text-sm text-ink tabular-nums"
                  />
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-ink-muted">
                    <input
                      type="checkbox"
                      checked={rem.enabled}
                      onChange={(e) => updateReminder(rem.id, { enabled: e.target.checked })}
                      className="h-5 w-5 accent-emerald-brand"
                    />
                    <span className="hidden sm:inline">{rem.enabled ? 'مفعّل' : 'متوقف'}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteReminder(rem.id)}
                    aria-label={`حذف تذكير ${rem.titleAr}`}
                    className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-ink-muted hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Add Reminder Modal */}
      {showAddRem && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAddReminder}
            className="w-full max-w-md rounded-3xl border border-outline bg-surface p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold text-ink">إضافة تذكير جديد</h2>
              <button
                type="button"
                onClick={() => setShowAddRem(false)}
                aria-label="إغلاق"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  عنوان التذكير
                </label>
                <input
                  type="text"
                  required
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  placeholder="مثال: قراءة الورد اليومي"
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink focus:border-emerald-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  وصف قصير (اختياري)
                </label>
                <input
                  type="text"
                  value={remDesc}
                  onChange={(e) => setRemDesc(e.target.value)}
                  placeholder="مثال: صفحة من القرآن الكريم"
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink focus:border-emerald-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  الوقت
                </label>
                <input
                  type="time"
                  required
                  value={remTime}
                  onChange={(e) => setRemTime(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-emerald-brand focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddRem(false)}
                className="min-h-[44px] rounded-xl px-4 text-sm font-medium text-ink-muted hover:bg-surface-tonal"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-emerald-brand px-6 text-sm font-semibold text-emerald-ink"
              >
                حفظ التذكير
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

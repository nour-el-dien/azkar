import React, { useEffect, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  Vibrate,
  X,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { ProgressRing } from '../../components/ProgressRing';

export const TasbihPage: React.FC = () => {
  const {
    allTasbihPresets,
    activeTasbihPreset,
    tasbihSessionCount,
    tasbihRoundsCompleted,
    tasbihTodayTotal,
    tasbihLifetimeTotal,
    selectTasbihPreset,
    tapTasbih,
    resetTasbihSession,
    addCustomTasbihPreset,
    deleteCustomTasbihPreset,
    settings,
    updateSettings,
  } = useApp();

  const [justPressed, setJustPressed] = useState(false);
  const [roundFlash, setRoundFlash] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [customTarget, setCustomTarget] = useState(33);

  const percent = Math.min(
    100,
    Math.round((tasbihSessionCount / Math.max(1, activeTasbihPreset.targetCount)) * 100)
  );

  const handleTap = () => {
    setJustPressed(true);
    window.setTimeout(() => setJustPressed(false), 120);
    const completed = tapTasbih();
    if (completed) {
      setRoundFlash(true);
      window.setTimeout(() => setRoundFlash(false), 700);
    }
  };

  // Keyboard support (Space / Enter) when not typing inside an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLabel.trim()) return;
    addCustomTasbihPreset(customLabel, customTarget);
    setCustomLabel('');
    setCustomTarget(33);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            المسبحة الإلكترونية
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            اضغط على الدائرة أو مفتاح المسافة للتسبيح؛ تُحفظ أعدادك تلقائياً
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFocusMode(true)}
            aria-label="وضع التسبيح بملء الشاشة"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-outline bg-surface px-3.5 text-xs font-medium text-ink hover:bg-surface-tonal whitespace-nowrap"
          >
            <Maximize2 className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
            <span className="hidden sm:inline">ملء الشاشة</span>
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            aria-label={settings.soundEnabled ? 'كتم صوت النقر' : 'تفعيل صوت النقر'}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors ${
              settings.soundEnabled
                ? 'border-emerald-brand/30 bg-emerald-container text-emerald-brand'
                : 'border-outline bg-surface text-ink-muted'
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
            aria-label={settings.hapticsEnabled ? 'إيقاف الاهتزاز' : 'تفعيل الاهتزاز'}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors ${
              settings.hapticsEnabled
                ? 'border-emerald-brand/30 bg-emerald-container text-emerald-brand'
                : 'border-outline bg-surface text-ink-muted'
            }`}
          >
            <Vibrate className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-outline bg-surface px-4 text-xs sm:text-sm font-medium text-ink hover:bg-surface-tonal whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>تسبيح مخصص</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Counter Canvas */}
        <section className="lg:col-span-7 rounded-3xl border border-outline bg-surface p-6 sm:p-10 flex flex-col items-center text-center">
          <h2 className="font-dhikr text-2xl sm:text-3xl font-bold text-ink max-w-lg leading-relaxed">
            {activeTasbihPreset.label}
          </h2>
          {activeTasbihPreset.sublabel && (
            <p className="mt-1 text-xs sm:text-sm text-ink-muted">{activeTasbihPreset.sublabel}</p>
          )}

          {/* Tactile Tap Ring */}
          <button
            type="button"
            onClick={handleTap}
            aria-label={`سبّح: ${activeTasbihPreset.label}`}
            className={`mt-8 rounded-full p-3 transition-transform duration-100 select-none focus-visible:outline-2 focus-visible:outline-emerald-brand ${
              justPressed ? 'scale-[0.96]' : 'scale-100'
            }`}
          >
            <div
              className={`rounded-full p-4 transition-colors duration-300 ${
                roundFlash ? 'bg-brass-soft' : 'bg-surface-tonal/70'
              }`}
            >
              <ProgressRing
                percent={percent}
                size={220}
                strokeWidth={12}
                trackClassName="stroke-outline"
                progressClassName={roundFlash ? 'stroke-brass' : 'stroke-emerald-brand'}
              >
                <span className="text-6xl font-bold text-ink tabular-nums leading-none">
                  {tasbihSessionCount}
                </span>
                <span className="mt-2 text-sm font-medium text-ink-muted tabular-nums">
                  من {activeTasbihPreset.targetCount}
                </span>
              </ProgressRing>
            </div>
          </button>

          <p className="mt-4 text-xs text-ink-muted h-5">
            {roundFlash ? 'ما شاء الله، أتممت دورة كاملة!' : 'المس الدائرة للتسبيح'}
          </p>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={resetTasbihSession}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-outline bg-surface px-5 text-sm font-medium text-ink-muted hover:bg-surface-tonal hover:text-ink"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>تصفير العدّاد الحالي</span>
            </button>
          </div>
        </section>

        {/* Stats + Presets Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-outline bg-surface p-4 text-center">
              <p className="text-xs text-ink-muted">اليوم</p>
              <p className="mt-1 text-2xl font-bold text-emerald-brand tabular-nums">
                {tasbihTodayTotal}
              </p>
            </div>
            <div className="rounded-2xl border border-outline bg-surface p-4 text-center">
              <p className="text-xs text-ink-muted">الدورات</p>
              <p className="mt-1 text-2xl font-bold text-brass tabular-nums">
                {tasbihRoundsCompleted}
              </p>
            </div>
            <div className="rounded-2xl border border-outline bg-surface p-4 text-center">
              <p className="text-xs text-ink-muted">الإجمالي</p>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
                {tasbihLifetimeTotal}
              </p>
            </div>
          </div>

          <section className="rounded-3xl border border-outline bg-surface p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-ink mb-3 px-1">اختر صيغة التسبيح</h3>
            <div className="space-y-1.5 max-h-[380px] overflow-y-auto pe-1">
              {allTasbihPresets.map((preset) => {
                const isSelected = preset.id === activeTasbihPreset.id;
                return (
                  <div
                    key={preset.id}
                    className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 transition-colors ${
                      isSelected
                        ? 'bg-emerald-container text-emerald-brand'
                        : 'hover:bg-surface-tonal text-ink'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectTasbihPreset(preset.id)}
                      className="flex-1 text-start min-h-[36px]"
                    >
                      <p className="font-dhikr text-lg font-bold leading-snug">{preset.label}</p>
                      <p
                        className={`text-xs tabular-nums ${
                          isSelected ? 'text-emerald-brand/80' : 'text-ink-muted'
                        }`}
                      >
                        الهدف: {preset.targetCount}
                      </p>
                    </button>
                    {preset.isCustom && (
                      <button
                        type="button"
                        onClick={() => deleteCustomTasbihPreset(preset.id)}
                        aria-label="حذف التسبيح المخصص"
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Tap-Anywhere Full-Screen Tasbih Overlay */}
      {focusMode && (
        <div
          role="dialog"
          aria-label="وضع التسبيح بملء الشاشة"
          className={`fixed inset-0 z-50 flex flex-col justify-between p-6 pt-safe pb-safe transition-colors duration-300 ${
            roundFlash ? 'bg-[#173E2B]' : 'bg-[#0C1913]'
          } text-[#EDF4F0]`}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-[#9DB5A9] tabular-nums">
              اليوم: {tasbihTodayTotal} · الدورات: {tasbihRoundsCompleted}
            </span>
            <button
              type="button"
              onClick={() => setFocusMode(false)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-medium text-white backdrop-blur-sm"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
              <span>خروج</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleTap}
            className="flex-1 flex flex-col items-center justify-center w-full text-center select-none focus-visible:outline-none active:scale-[0.985] transition-transform"
          >
            <p className="font-dhikr text-2xl sm:text-4xl font-bold text-[#E6DFCA] max-w-xl leading-relaxed px-4">
              {activeTasbihPreset.label}
            </p>
            <span className="mt-8 text-8xl sm:text-9xl font-bold tabular-nums text-white leading-none">
              {tasbihSessionCount}
            </span>
            <span className="mt-4 text-sm text-[#9DB5A9] tabular-nums">
              {roundFlash
                ? 'ما شاء الله، اكتملت الدورة!'
                : `من ${activeTasbihPreset.targetCount} · اضغط في أي مكان`}
            </span>
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={resetTasbihSession}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-xs font-medium text-[#C5D8CE] hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>تصفير الدورة الحالية</span>
            </button>
          </div>
        </div>
      )}

      {/* Custom Tasbih Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveCustom}
            className="w-full max-w-md rounded-3xl border border-outline bg-surface p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold text-ink">إضافة تسبيح مخصص</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="إغلاق"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  نص الذكر
                </label>
                <input
                  type="text"
                  required
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="مثال: رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ"
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink focus:border-emerald-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  عدد التسبيحات في الدورة الواحدة
                </label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={customTarget}
                  onChange={(e) => setCustomTarget(Number(e.target.value) || 33)}
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-emerald-brand focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-[44px] rounded-xl px-4 text-sm font-medium text-ink-muted hover:bg-surface-tonal"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-emerald-brand px-6 text-sm font-semibold text-emerald-ink hover:opacity-92"
              >
                حفظ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

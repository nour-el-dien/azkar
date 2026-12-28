import React, { useMemo, useState } from 'react';
import { Heart, Plus, Trash2, X } from 'lucide-react';
import { getTodayDateKey } from '../../core/storage/storageService';
import type { GoodDeedCategory } from '../../domain/models';
import { useApp } from '../../state/AppContext';

const DEED_CATEGORIES: Record<GoodDeedCategory, { labelAr: string }> = {
  sadaqah: { labelAr: 'صدقة مالية' },
  feeding: { labelAr: 'إطعام وسُقيا' },
  parents: { labelAr: 'برّ الوالدين وصلة رحم' },
  helping: { labelAr: 'مساعدة محتاج' },
  kind_word: { labelAr: 'كلمة طيبة وابتسامة' },
  quran_teaching: { labelAr: 'نشر علم أو قرآن' },
  other: { labelAr: 'عمل صالح آخر' },
};

const QUICK_PRESETS: Array<{ category: GoodDeedCategory; titleAr: string }> = [
  { category: 'sadaqah', titleAr: 'صدقة اليوم' },
  { category: 'parents', titleAr: 'الاطمئنان على الوالدين' },
  { category: 'feeding', titleAr: 'إطعام أو سُقيا ماء' },
  { category: 'helping', titleAr: 'قضاء حاجة مسلم' },
  { category: 'kind_word', titleAr: 'إدخال سرور على قلب' },
];

export const GoodDeedsPanel: React.FC = () => {
  const { now, goodDeeds, addGoodDeed, deleteGoodDeed } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [category, setCategory] = useState<GoodDeedCategory>('sadaqah');
  const [titleAr, setTitleAr] = useState('');
  const [noteAr, setNoteAr] = useState('');
  const [amountLabel, setAmountLabel] = useState('');

  const todayKey = getTodayDateKey(now);
  const monthPrefix = todayKey.slice(0, 7);

  const stats = useMemo(() => {
    const todayCount = goodDeeds.filter((d) => d.dateKey === todayKey).length;
    const monthCount = goodDeeds.filter((d) => d.dateKey.startsWith(monthPrefix)).length;
    const sadaqahCount = goodDeeds.filter(
      (d) =>
        d.dateKey.startsWith(monthPrefix) &&
        (d.category === 'sadaqah' || d.category === 'feeding')
    ).length;
    return { todayCount, monthCount, sadaqahCount, total: goodDeeds.length };
  }, [goodDeeds, todayKey, monthPrefix]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim()) return;
    addGoodDeed({
      category,
      titleAr,
      noteAr,
      amountLabel,
      dateKey: todayKey,
    });
    setTitleAr('');
    setNoteAr('');
    setAmountLabel('');
    setCategory('sadaqah');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      {/* Privacy Note + Summary Cards */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-ink-muted">
          سجلٌ خاص يُحفظ على جهازك فقط للمداومة على الأعمال الصالحة والصدقات خفيةً لله تعالى.
        </p>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-brand px-4 text-sm font-medium text-emerald-ink hover:opacity-92 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>تسجيل عمل صالح</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-outline bg-surface p-4 sm:p-5 text-center">
          <p className="text-xs text-ink-muted">اليوم</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-brand tabular-nums">
            {stats.todayCount}
          </p>
        </div>
        <div className="rounded-2xl border border-outline bg-surface p-4 sm:p-5 text-center">
          <p className="text-xs text-ink-muted">هذا الشهر</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-ink tabular-nums">
            {stats.monthCount}
          </p>
        </div>
        <div className="rounded-2xl border border-outline bg-surface p-4 sm:p-5 text-center">
          <p className="text-xs text-ink-muted">الصدقات والإطعام</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-brass tabular-nums">
            {stats.sadaqahCount}
          </p>
        </div>
      </div>

      {/* Quick One-Tap Presets */}
      <section className="rounded-3xl border border-outline bg-surface p-5">
        <h2 className="text-sm font-semibold text-ink mb-3">تسجيل سريع لليوم</h2>
        <div className="flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.titleAr}
              type="button"
              onClick={() =>
                addGoodDeed({
                  category: preset.category,
                  titleAr: preset.titleAr,
                  dateKey: todayKey,
                })
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-outline bg-canvas px-3.5 text-xs font-medium text-ink transition-colors hover:border-emerald-brand/50 hover:bg-emerald-container hover:text-emerald-brand"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{preset.titleAr}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Journal Timeline */}
      <section className="rounded-3xl border border-outline bg-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-outline flex items-center justify-between">
          <h3 className="text-base font-semibold text-ink">سجل الأعمال</h3>
          <span className="text-xs text-ink-muted tabular-nums">الإجمالي: {stats.total}</span>
        </div>

        {goodDeeds.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Heart className="mx-auto h-10 w-10 text-ink-muted/50" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-ink">لم تسجّل أعمالاً بعد</p>
            <p className="mt-1 text-xs text-ink-muted">
              لا تحقرنّ من المعروف شيئاً؛ ابدأ بتسجيل خطوة طيبة واحدة اليوم.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-outline">
            {goodDeeds.map((deed) => (
              <div
                key={deed.id}
                className="flex items-start justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm sm:text-base font-semibold text-ink">
                    {deed.titleAr}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    <span className="text-emerald-brand font-medium">
                      {DEED_CATEGORIES[deed.category]?.labelAr}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{deed.dateKey}</span>
                    {deed.amountLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-brass font-medium">{deed.amountLabel}</span>
                      </>
                    )}
                  </div>
                  {deed.noteAr && (
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                      {deed.noteAr}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => deleteGoodDeed(deed.id)}
                  aria-label={`حذف ${deed.titleAr}`}
                  className="flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl text-ink-muted hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add Good Deed Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-3xl border border-outline bg-surface p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-bold text-ink">تسجيل عمل صالح</h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                aria-label="إغلاق"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  النوع
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GoodDeedCategory)}
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink"
                >
                  {Object.entries(DEED_CATEGORIES).map(([id, meta]) => (
                    <option key={id} value={id}>
                      {meta.labelAr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  وصف مختصر
                </label>
                <input
                  type="text"
                  required
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  placeholder="مثال: مساهمة في سقيا ماء"
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  مبلغ أو مقدار (اختياري)
                </label>
                <input
                  type="text"
                  value={amountLabel}
                  onChange={(e) => setAmountLabel(e.target.value)}
                  placeholder="مثال: 50 ريال أو وجبتان"
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  ملاحظة خاصة (اختياري)
                </label>
                <textarea
                  rows={2}
                  value={noteAr}
                  onChange={(e) => setNoteAr(e.target.value)}
                  placeholder="نية أو تذكير شخصي..."
                  className="w-full rounded-xl border border-outline bg-canvas p-3 text-sm text-ink"
                />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="min-h-[44px] rounded-xl px-4 text-sm font-medium text-ink-muted hover:bg-surface-tonal"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-emerald-brand px-6 text-sm font-semibold text-emerald-ink"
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

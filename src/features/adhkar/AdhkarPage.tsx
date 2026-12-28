import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Share2,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { ADHKAR_CATEGORIES } from '../../data/adhkarCatalog';
import { speakArabicText, stopArabicSpeech } from '../../core/audio/adhanAudio';
import type { AdhkarCategoryId, DhikrItem } from '../../domain/models';
import { useApp } from '../../state/AppContext';
import { CategoryIcon } from '../../components/CategoryIcon';
import { ProgressRing } from '../../components/ProgressRing';
import { ShareCardModal } from '../../components/ShareCardModal';

export const AdhkarPage: React.FC = () => {
  const {
    selectedCategory,
    openAdhkarCategory,
    allAdhkar,
    favorites,
    toggleFavorite,
    dhikrCounts,
    incrementDhikr,
    resetDhikr,
    resetCategoryProgress,
    getCategoryProgress,
    settings,
    updateSettings,
    addCustomDhikr,
    deleteCustomDhikr,
    pushToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [focusIndex, setFocusIndex] = useState(0);
  const [calmMode, setCalmMode] = useState(false);
  const [shareItem, setShareItem] = useState<{ text: string; reference: string } | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newText, setNewText] = useState('');
  const [newReference, setNewReference] = useState('');
  const [newTarget, setNewTarget] = useState(3);
  const [newCategory, setNewCategory] = useState<AdhkarCategoryId>('morning');

  // Stop speech when leaving or switching category
  useEffect(() => {
    stopArabicSpeech();
    setSpeakingId(null);
    return () => stopArabicSpeech();
  }, [selectedCategory, focusIndex]);

  const activeCategoryMeta = useMemo(() => {
    if (!selectedCategory || selectedCategory === 'favorites') return null;
    return ADHKAR_CATEGORIES.find((c) => c.id === selectedCategory) ?? null;
  }, [selectedCategory]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allAdhkar.filter((item) => {
      if (selectedCategory === 'favorites' && !favorites.includes(item.id)) return false;
      if (
        selectedCategory &&
        selectedCategory !== 'favorites' &&
        item.categoryId !== selectedCategory
      ) {
        return false;
      }
      if (
        settings.quickAdhkarMode &&
        selectedCategory &&
        selectedCategory !== 'favorites' &&
        ['morning', 'evening', 'after_prayer', 'sleep'].includes(selectedCategory) &&
        !item.essential &&
        !item.isCustom
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.text.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        (item.virtue ?? '').toLowerCase().includes(q)
      );
    });
  }, [allAdhkar, selectedCategory, favorites, searchQuery, settings.quickAdhkarMode]);

  // Jump to first incomplete item when opening a category
  useEffect(() => {
    if (!selectedCategory) return;
    const firstIncomplete = filteredItems.findIndex(
      (i) => (dhikrCounts[i.id] ?? 0) < i.targetCount
    );
    setFocusIndex(firstIncomplete >= 0 ? firstIncomplete : 0);
    // Only run when category switches
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory]);

  const safeIndex =
    filteredItems.length > 0 ? Math.min(focusIndex, filteredItems.length - 1) : 0;
  const activeItem = filteredItems[safeIndex] ?? null;

  const handleToggleRecite = (item: DhikrItem) => {
    if (speakingId === item.id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(item.id);
    const started = speakArabicText(
      item.text,
      settings.recitationRate,
      () => setSpeakingId(null),
      () => {
        setSpeakingId(null);
        pushToast('الصوت غير متاح', 'جهازك لا يحتوي على صوت عربي للقراءة التلقائية.');
      }
    );
    if (!started) {
      setSpeakingId(null);
    }
  };

  const handleTapFocusCard = (item: DhikrItem) => {
    const justCompleted = incrementDhikr(item);
    if (justCompleted && settings.autoAdvanceDhikr && safeIndex < filteredItems.length - 1) {
      window.setTimeout(() => {
        setFocusIndex((prev) => Math.min(filteredItems.length - 1, prev + 1));
      }, 360);
    }
  };

  // Keyboard support in focus reader (Space to count, ArrowLeft/Right to navigate)
  useEffect(() => {
    if (!selectedCategory || !activeItem || shareItem || showAddForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setFocusIndex((i) => Math.min(filteredItems.length - 1, i + 1));
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setFocusIndex((i) => Math.max(0, i - 1));
      } else if (e.code === 'Escape' && calmMode) {
        setCalmMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCategory, activeItem, filteredItems.length, shareItem, showAddForm, calmMode]);

  const handleCopy = async (item: DhikrItem) => {
    try {
      await navigator.clipboard.writeText(`${item.text}\n(${item.reference})`);
      pushToast('تم النسخ', 'نُسخ نص الذكر إلى الحافظة.');
    } catch {
      pushToast('تعذر النسخ', 'يمكنك تحديد النص ونسخه يدوياً.');
    }
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    addCustomDhikr({
      categoryId: newCategory,
      text: newText.trim(),
      reference: newReference.trim() || 'ذكر مضاف شخصياً',
      targetCount: Math.max(1, Math.min(1000, newTarget)),
    });
    setNewText('');
    setNewReference('');
    setNewTarget(3);
    setShowAddForm(false);
    openAdhkarCategory(newCategory);
  };

  const adjustFontScale = (delta: number) => {
    const next = Math.max(0.9, Math.min(1.4, Number((settings.fontScale + delta).toFixed(2))));
    updateSettings({ fontScale: next });
  };

  // ==================== Single-Card Focus Reader with Auto-Advance ====================
  if (selectedCategory) {
    const categoryTitle =
      selectedCategory === 'favorites'
        ? 'المفضلة'
        : activeCategoryMeta?.titleAr ?? 'الأذكار';
    const categorySubtitle =
      selectedCategory === 'favorites'
        ? 'الأذكار والأدعية التي قمت بحفظها'
        : activeCategoryMeta?.recommendedTimeAr ?? '';

    const completedCount = filteredItems.filter(
      (i) => (dhikrCounts[i.id] ?? 0) >= i.targetCount
    ).length;
    const allCompleted = filteredItems.length > 0 && completedCount === filteredItems.length;
    const overallPercent =
      filteredItems.length > 0 ? Math.round((completedCount / filteredItems.length) * 100) : 0;

    return (
      <div className="space-y-5">
        {/* Reader Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                openAdhkarCategory(null);
              }}
              aria-label="العودة إلى التصنيفات"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-outline bg-surface text-ink hover:bg-surface-tonal"
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink truncate">
                {categoryTitle}
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted truncate">{categorySubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeCategoryMeta &&
              ['morning', 'evening', 'after_prayer', 'sleep'].includes(activeCategoryMeta.id) && (
                <div className="inline-flex items-center rounded-xl border border-outline bg-surface-tonal p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      updateSettings({ quickAdhkarMode: false });
                      setFocusIndex(0);
                    }}
                    className={`min-h-[34px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      !settings.quickAdhkarMode
                        ? 'bg-surface text-emerald-brand shadow-sm font-semibold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    كامل
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateSettings({ quickAdhkarMode: true });
                      setFocusIndex(0);
                    }}
                    className={`min-h-[34px] rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      settings.quickAdhkarMode
                        ? 'bg-surface text-emerald-brand shadow-sm font-semibold'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    مختصر
                  </button>
                </div>
              )}

            <button
              type="button"
              onClick={() => setCalmMode(true)}
              aria-label="وضع القراءة الهادئ بملء الشاشة"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-outline bg-surface text-ink-muted hover:bg-surface-tonal hover:text-ink"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="inline-flex items-center rounded-xl border border-outline bg-surface p-0.5">
              <button
                type="button"
                onClick={() => adjustFontScale(-0.08)}
                aria-label="تصغير الخط"
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink hover:bg-surface-tonal"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-2 text-xs font-medium text-ink-muted select-none">الخط</span>
              <button
                type="button"
                onClick={() => adjustFontScale(0.08)}
                aria-label="تكبير الخط"
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink hover:bg-surface-tonal"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {activeCategoryMeta && (
              <button
                type="button"
                onClick={() => {
                  resetCategoryProgress(activeCategoryMeta.id);
                  setFocusIndex(0);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-outline bg-surface px-3 text-xs font-medium text-ink-muted hover:bg-surface-tonal hover:text-ink whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تصفير</span>
              </button>
            )}
          </div>
        </div>

        {/* Step Progress Indicator */}
        {filteredItems.length > 0 && (
          <div className="rounded-2xl border border-outline bg-surface px-5 py-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="font-medium text-ink tabular-nums">
                ذكر {safeIndex + 1} من {filteredItems.length}
              </span>
              <span className="tabular-nums text-emerald-brand font-medium">
                مكتمل {completedCount} / {filteredItems.length} ({overallPercent}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-tonal">
              <div
                className="h-full rounded-full bg-emerald-brand transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            {/* Quick jump dots for small/medium sets */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
              {filteredItems.map((it, idx) => {
                const done = (dhikrCounts[it.id] ?? 0) >= it.targetCount;
                const isCurrent = idx === safeIndex;
                return (
                  <button
                    key={it.id}
                    type="button"
                    aria-label={`الانتقال إلى الذكر ${idx + 1}`}
                    onClick={() => setFocusIndex(idx)}
                    className={`h-2.5 rounded-full transition-all shrink-0 ${
                      isCurrent
                        ? 'w-8 bg-emerald-brand'
                        : done
                          ? 'w-2.5 bg-emerald-brand/55'
                          : 'w-2.5 bg-outline hover:bg-ink-muted/50'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredItems.length === 0 || !activeItem ? (
          <div className="rounded-3xl border border-outline bg-surface px-6 py-14 text-center">
            <Bookmark className="mx-auto h-10 w-10 text-ink-muted/60" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-ink">لا توجد أذكار هنا بعد</p>
            <p className="mt-1 text-sm text-ink-muted">
              {selectedCategory === 'favorites'
                ? 'اضغط على أيقونة الحفظ بجانب أي ذكر لإضافته إلى مفضلتك.'
                : 'جرّب إضافة ذكر مخصص لهذا الباب.'}
            </p>
          </div>
        ) : allCompleted && (dhikrCounts[activeItem.id] ?? 0) >= activeItem.targetCount ? (
          <div className="space-y-4">
            <div className="rounded-3xl border border-emerald-brand/35 bg-emerald-container/35 px-6 py-10 text-center">
              <CheckCircle2
                className="mx-auto h-14 w-14 text-emerald-brand"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-display text-3xl font-bold text-ink">
                تقبّل الله طاعتك وذكرك
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                أتممت جميع {categoryTitle} لهذا اليوم بنجاح ({completedCount} ذكراً).
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => openAdhkarCategory(null)}
                  className="min-h-[46px] rounded-2xl bg-emerald-brand px-6 text-sm font-semibold text-emerald-ink"
                >
                  العودة إلى التصنيفات
                </button>
                {activeCategoryMeta && (
                  <button
                    type="button"
                    onClick={() => {
                      resetCategoryProgress(activeCategoryMeta.id);
                      setFocusIndex(0);
                    }}
                    className="min-h-[46px] rounded-2xl border border-outline bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-tonal"
                  >
                    إعادة القراءة من البداية
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Single Focus Dhikr Card */
          (() => {
            const currentCount = dhikrCounts[activeItem.id] ?? 0;
            const isCompleted = currentCount >= activeItem.targetCount;
            const remaining = Math.max(0, activeItem.targetCount - currentCount);
            const isFav = favorites.includes(activeItem.id);
            const isSpeaking = speakingId === activeItem.id;
            const itemPercent = Math.min(
              100,
              Math.round((currentCount / activeItem.targetCount) * 100)
            );

            return (
              <div className="max-w-3xl mx-auto space-y-4">
                <article
                  className={`rounded-3xl border bg-surface p-6 sm:p-9 transition-colors ${
                    isCompleted ? 'border-emerald-brand/45' : 'border-outline'
                  }`}
                >
                  {/* Card Top Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-outline/70">
                    <span className="text-xs sm:text-sm font-medium text-emerald-brand truncate max-w-[60%]">
                      {activeItem.reference}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleRecite(activeItem)}
                        aria-label={isSpeaking ? 'إيقاف القراءة الصوتية' : 'استماع للذكر'}
                        className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition-colors ${
                          isSpeaking
                            ? 'bg-emerald-container text-emerald-brand'
                            : 'text-ink-muted hover:bg-surface-tonal hover:text-ink'
                        }`}
                      >
                        {isSpeaking ? (
                          <Square className="h-4 w-4 fill-current" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setShareItem({
                            text: activeItem.text,
                            reference: activeItem.reference,
                          })
                        }
                        aria-label="مشاركة كبطاقة صورة"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal hover:text-ink"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeItem)}
                        aria-label="نسخ الذكر"
                        className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal hover:text-ink"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(activeItem.id)}
                        aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                        className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl transition-colors ${
                          isFav
                            ? 'text-brass bg-brass-soft'
                            : 'text-ink-muted hover:bg-surface-tonal hover:text-ink'
                        }`}
                      >
                        <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                      {activeItem.isCustom && (
                        <button
                          type="button"
                          onClick={() => {
                            deleteCustomDhikr(activeItem.id);
                            setFocusIndex((i) => Math.max(0, i - 1));
                          }}
                          aria-label="حذف الذكر المخصص"
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tap-to-count Arabic Dhikr Body */}
                  <button
                    type="button"
                    onClick={() => handleTapFocusCard(activeItem)}
                    className="w-full py-7 text-center sm:text-start focus-visible:outline-2 focus-visible:outline-emerald-brand rounded-2xl active:scale-[0.996] transition-transform"
                  >
                    <p
                      className="font-dhikr whitespace-pre-line text-ink leading-[2.15]"
                      style={{ fontSize: `${1.45 * settings.fontScale}rem` }}
                    >
                      {activeItem.text}
                    </p>
                  </button>

                  {activeItem.virtue && (
                    <p className="mb-6 rounded-2xl bg-surface-tonal/70 px-4 py-3 text-xs sm:text-sm leading-relaxed text-ink-muted">
                      <span className="font-semibold text-emerald-brand">الفضل: </span>
                      {activeItem.virtue}
                    </p>
                  )}

                  {/* Big Thumb-Zone Counter Action */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-outline/70">
                    <div className="flex items-center gap-4">
                      <ProgressRing percent={itemPercent} size={64} strokeWidth={6}>
                        <span className="text-sm font-bold tabular-nums text-ink">
                          {currentCount}
                        </span>
                      </ProgressRing>
                      <div>
                        <p className="text-sm font-semibold text-ink tabular-nums">
                          {isCompleted
                            ? 'اكتمل هذا الذكر'
                            : `المتبقي ${remaining} من ${activeItem.targetCount}`}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {settings.autoAdvanceDhikr
                            ? 'ينتقل تلقائياً للذكر التالي عند الاكتمال'
                            : 'الانتقال التلقائي متوقف'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {currentCount > 0 && (
                        <button
                          type="button"
                          onClick={() => resetDhikr(activeItem.id)}
                          aria-label="تصفير هذا الذكر"
                          className="flex min-h-[52px] min-w-[52px] items-center justify-center rounded-2xl border border-outline bg-canvas text-ink-muted hover:text-ink"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleTapFocusCard(activeItem)}
                        disabled={isCompleted}
                        className={`inline-flex min-h-[52px] flex-1 sm:min-w-[180px] items-center justify-center gap-2 rounded-2xl px-6 text-base font-semibold transition-all tabular-nums ${
                          isCompleted
                            ? 'bg-emerald-container text-emerald-brand cursor-default'
                            : 'bg-emerald-brand text-emerald-ink hover:opacity-92 active:scale-[0.98]'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <Check className="h-5 w-5" aria-hidden="true" />
                            <span>مكتمل</span>
                          </>
                        ) : (
                          <span>تسبيح ({remaining})</span>
                        )}
                      </button>
                    </div>
                  </div>
                </article>

                {/* Prev / Next Navigation Controls */}
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => setFocusIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-outline bg-surface px-5 text-sm font-medium text-ink transition-colors hover:bg-surface-tonal disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    <span>السابق</span>
                  </button>

                  <label className="inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.autoAdvanceDhikr}
                      onChange={(e) =>
                        updateSettings({ autoAdvanceDhikr: e.target.checked })
                      }
                      className="h-4 w-4 accent-emerald-brand"
                    />
                    <span>انتقال تلقائي</span>
                  </label>

                  <button
                    type="button"
                    disabled={safeIndex >= filteredItems.length - 1}
                    onClick={() =>
                      setFocusIndex((i) => Math.min(filteredItems.length - 1, i + 1))
                    }
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-outline bg-surface px-5 text-sm font-medium text-ink transition-colors hover:bg-surface-tonal disabled:opacity-40"
                  >
                    <span>التالي</span>
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })()
        )}

        {shareItem && (
          <ShareCardModal
            text={shareItem.text}
            reference={shareItem.reference}
            onClose={() => setShareItem(null)}
          />
        )}

        {/* Calm Full-Screen Zen Reading Overlay */}
        {calmMode && activeItem && (() => {
          const currentCount = dhikrCounts[activeItem.id] ?? 0;
          const isCompleted = currentCount >= activeItem.targetCount;
          const remaining = Math.max(0, activeItem.targetCount - currentCount);
          return (
            <div className="fixed inset-0 z-50 bg-canvas flex flex-col justify-between p-5 sm:p-8 pt-safe pb-safe">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm font-medium text-ink-muted tabular-nums">
                  {categoryTitle} · {safeIndex + 1} / {filteredItems.length}
                </span>
                <button
                  type="button"
                  onClick={() => setCalmMode(false)}
                  aria-label="الخروج من الوضع الهادئ"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-outline bg-surface px-4 text-xs font-medium text-ink hover:bg-surface-tonal"
                >
                  <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  <span>خروج</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleTapFocusCard(activeItem)}
                className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full py-6 text-center focus-visible:outline-none active:scale-[0.99] transition-transform"
              >
                <p
                  className="font-dhikr whitespace-pre-line text-ink leading-[2.2]"
                  style={{ fontSize: `${1.55 * settings.fontScale}rem` }}
                >
                  {activeItem.text}
                </p>
                <p className="mt-6 text-xs sm:text-sm text-emerald-brand font-medium">
                  {activeItem.reference}
                </p>
              </button>

              <div className="flex items-center justify-between gap-4 max-w-3xl mx-auto w-full">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => setFocusIndex((i) => Math.max(0, i - 1))}
                  className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-outline bg-surface text-ink disabled:opacity-35"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleTapFocusCard(activeItem)}
                  disabled={isCompleted}
                  className={`min-h-[54px] flex-1 max-w-xs rounded-2xl text-base font-semibold tabular-nums transition-colors ${
                    isCompleted
                      ? 'bg-emerald-container text-emerald-brand'
                      : 'bg-emerald-brand text-emerald-ink'
                  }`}
                >
                  {isCompleted ? 'مكتمل' : `اضغط للعدّ (${remaining})`}
                </button>

                <button
                  type="button"
                  disabled={safeIndex >= filteredItems.length - 1}
                  onClick={() =>
                    setFocusIndex((i) => Math.min(filteredItems.length - 1, i + 1))
                  }
                  className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-outline bg-surface text-ink disabled:opacity-35"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    );
  }

  // ==================== Categories Overview View ====================
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">الأذكار اليومية</h1>
          <p className="mt-1 text-sm text-ink-muted">
            أذكار وأدعية صحيحة مع وضع تركيز ببطاقة واحدة وانتقال تلقائي
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-brand px-4 py-2 text-sm font-medium text-emerald-ink transition-opacity hover:opacity-92 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>إضافة ذكر</span>
        </button>
      </div>

      {/* Search & Favorites Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 start-4 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في الأذكار أو الأدعية أو المصدر..."
            className="w-full min-h-[48px] rounded-2xl border border-outline bg-surface ps-11 pe-4 text-sm text-ink placeholder:text-ink-muted focus:border-emerald-brand focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => openAdhkarCategory('favorites')}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-outline bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-tonal whitespace-nowrap"
        >
          <Bookmark className="h-4 w-4 text-brass" aria-hidden="true" />
          <span className="tabular-nums">المفضلة ({favorites.length})</span>
        </button>
      </div>

      {/* Instant Search Results */}
      {searchQuery.trim() ? (
        <div className="space-y-3">
          <p className="text-xs font-medium text-ink-muted tabular-nums">
            نتائج البحث: {filteredItems.length}
          </p>
          {filteredItems.length === 0 ? (
            <div className="rounded-3xl border border-outline bg-surface p-10 text-center text-sm text-ink-muted">
              لم يتم العثور على أذكار مطابقة لعبارة البحث.
            </div>
          ) : (
            filteredItems.map((item) => {
              const cat = ADHKAR_CATEGORIES.find((c) => c.id === item.categoryId);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    openAdhkarCategory(item.categoryId);
                  }}
                  className="block w-full rounded-2xl border border-outline bg-surface p-5 text-start transition-colors hover:border-emerald-brand/40"
                >
                  <p className="text-xs text-emerald-brand font-medium mb-2">
                    {cat?.titleAr} · {item.reference}
                  </p>
                  <p className="font-dhikr text-lg text-ink line-clamp-3">{item.text}</p>
                </button>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {ADHKAR_CATEGORIES.map((category) => {
            const prog = getCategoryProgress(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => openAdhkarCategory(category.id)}
                className="flex flex-col justify-between rounded-3xl border border-outline bg-surface p-5 text-start transition-colors hover:border-emerald-brand/45"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-container text-emerald-brand">
                    <CategoryIcon name={category.iconName} className="h-6 w-6" />
                  </div>
                  <ProgressRing percent={prog.percent} size={50} strokeWidth={5}>
                    <span className="text-[11px] font-semibold tabular-nums text-ink">
                      {prog.percent}%
                    </span>
                  </ProgressRing>
                </div>

                <div className="mt-5">
                  <h2 className="font-display text-2xl font-bold text-ink">
                    {category.titleAr}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {category.subtitleAr}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between pt-3 border-t border-outline/70 text-xs text-ink-muted">
                  <span>{category.recommendedTimeAr}</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {prog.completedItems}/{prog.totalItems}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Add Custom Dhikr Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateCustom}
            className="w-full max-w-lg rounded-3xl border border-outline bg-surface p-6 shadow-xl"
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="font-display text-2xl font-bold text-ink">إضافة ذكر شخصي</h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                aria-label="إغلاق"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  نص الذكر أو الدعاء
                </label>
                <textarea
                  required
                  rows={3}
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="اكتب الذكر هنا..."
                  className="w-full rounded-2xl border border-outline bg-canvas p-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-emerald-brand focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    التصنيف
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as AdhkarCategoryId)}
                    className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink focus:border-emerald-brand focus:outline-none"
                  >
                    {ADHKAR_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.titleAr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    عدد التكرار المطلوب
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={newTarget}
                    onChange={(e) => setNewTarget(Number(e.target.value) || 1)}
                    className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink tabular-nums focus:border-emerald-brand focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-muted mb-1.5">
                  المصدر أو ملاحظة (اختياري)
                </label>
                <input
                  type="text"
                  value={newReference}
                  onChange={(e) => setNewReference(e.target.value)}
                  placeholder="مثال: دعاء خاص، أو رواه مسلم"
                  className="w-full min-h-[44px] rounded-xl border border-outline bg-canvas px-3 text-sm text-ink placeholder:text-ink-muted focus:border-emerald-brand focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="min-h-[44px] rounded-xl px-4 text-sm font-medium text-ink-muted hover:bg-surface-tonal"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-emerald-brand px-6 text-sm font-semibold text-emerald-ink hover:opacity-92"
              >
                حفظ الذكر
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

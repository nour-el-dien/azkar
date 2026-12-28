import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Search,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import { BISMILLAH_TEXT, SURAHS_CATALOG } from '../../data/surahsCatalog';
import { speakArabicText, stopArabicSpeech } from '../../core/audio/adhanAudio';
import type { SurahItem } from '../../domain/models';
import { useApp } from '../../state/AppContext';
import { ShareCardModal } from '../../components/ShareCardModal';

export const QuranPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    bookmarkedSurahs,
    toggleSurahBookmark,
    completedSurahsToday,
    toggleSurahCompletedToday,
    pushToast,
  } = useApp();

  const [selectedSurahId, setSelectedSurahId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBookmarked, setFilterBookmarked] = useState(false);
  const [calmMode, setCalmMode] = useState(false);
  const [isReciting, setIsReciting] = useState(false);
  const [sharePayload, setSharePayload] = useState<{ text: string; reference: string } | null>(
    null
  );

  useEffect(() => {
    stopArabicSpeech();
    setIsReciting(false);
    setCalmMode(false);
    return () => stopArabicSpeech();
  }, [selectedSurahId]);

  const activeSurah: SurahItem | null = useMemo(
    () => SURAHS_CATALOG.find((s) => s.id === selectedSurahId) ?? null,
    [selectedSurahId]
  );

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SURAHS_CATALOG.filter((s) => {
      if (filterBookmarked && !bookmarkedSurahs.includes(s.id)) return false;
      if (!q) return true;
      return (
        s.nameAr.toLowerCase().includes(q) ||
        s.subtitleAr.toLowerCase().includes(q) ||
        (s.recommendedTag ?? '').toLowerCase().includes(q)
      );
    });
  }, [searchQuery, filterBookmarked, bookmarkedSurahs]);

  const adjustFontScale = (delta: number) => {
    const next = Math.max(0.9, Math.min(1.4, Number((settings.fontScale + delta).toFixed(2))));
    updateSettings({ fontScale: next });
  };

  const handleToggleRecite = (surah: SurahItem) => {
    if (isReciting) {
      stopArabicSpeech();
      setIsReciting(false);
      return;
    }
    const fullText = surah.ayahs.map((a) => a.text).join(' ');
    setIsReciting(true);
    const ok = speakArabicText(
      fullText,
      settings.recitationRate,
      () => setIsReciting(false),
      () => {
        setIsReciting(false);
        pushToast('الصوت غير متاح', 'جهازك لا يحتوي على صوت عربي للقراءة التلقائية.');
      }
    );
    if (!ok) setIsReciting(false);
  };

  if (activeSurah) {
    const isBookmarked = bookmarkedSurahs.includes(activeSurah.id);
    const isDoneToday = completedSurahsToday.includes(activeSurah.id);

    return (
      <div className="space-y-5 max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSelectedSurahId(null)}
              aria-label="العودة إلى قائمة السور"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border border-outline bg-surface text-ink hover:bg-surface-tonal"
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink truncate">
                {activeSurah.nameAr}
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted truncate">
                {activeSurah.revelationAr} · {activeSurah.subtitleAr}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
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
              <span className="px-2 text-xs text-ink-muted select-none">الخط</span>
              <button
                type="button"
                onClick={() => adjustFontScale(0.08)}
                aria-label="تكبير الخط"
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-ink hover:bg-surface-tonal"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleToggleRecite(activeSurah)}
              aria-label={isReciting ? 'إيقاف القراءة' : 'استماع للسورة'}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-colors ${
                isReciting
                  ? 'bg-emerald-brand text-emerald-ink'
                  : 'border border-outline bg-surface text-ink hover:bg-surface-tonal'
              }`}
            >
              {isReciting ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>إيقاف</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>استماع</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleSurahBookmark(activeSurah.id)}
              aria-label={isBookmarked ? 'إزالة العلامة' : 'حفظ علامة'}
              className={`flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border transition-colors ${
                isBookmarked
                  ? 'border-brass/40 bg-brass-soft text-brass'
                  : 'border-outline bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        {activeSurah.virtueAr && (
          <p className="rounded-2xl border border-outline bg-surface-tonal/60 px-5 py-3 text-xs sm:text-sm leading-relaxed text-ink-muted">
            <span className="font-semibold text-emerald-brand">الفضل: </span>
            {activeSurah.virtueAr}
          </p>
        )}

        {/* Mushaf-inspired Reading Surface */}
        <article className="rounded-3xl border border-outline bg-surface p-6 sm:p-10">
          {activeSurah.showBismillah && (
            <p className="font-dhikr text-center text-2xl sm:text-3xl font-bold text-emerald-brand mb-7 pb-5 border-b border-outline/70">
              {BISMILLAH_TEXT}
            </p>
          )}

          <div
            className="font-dhikr text-justify text-ink leading-[2.35]"
            style={{ fontSize: `${1.45 * settings.fontScale}rem` }}
          >
            {activeSurah.ayahs.map((ayah) => (
              <span key={ayah.number} className="inline">
                {ayah.text}{' '}
                <button
                  type="button"
                  onClick={() =>
                    setSharePayload({
                      text: ayah.text,
                      reference: `${activeSurah.nameAr} · آية ${ayah.number}`,
                    })
                  }
                  title="مشاركة هذه الآية كبطاقة صورة"
                  className="inline-flex h-7 min-w-[28px] mx-1.5 items-center justify-center rounded-full border border-brass/50 bg-brass-soft/60 px-1.5 font-sans text-[11px] font-semibold text-brass align-middle tabular-nums hover:bg-brass-soft transition-colors"
                >
                  {ayah.number}
                </button>{' '}
              </span>
            ))}
          </div>

          <p className="mt-6 text-center text-xs text-ink-muted">
            اضغط على رقم أي آية لمشاركتها كبطاقة مصوّرة
          </p>

          <div className="mt-7 pt-5 border-t border-outline flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => toggleSurahCompletedToday(activeSurah.id)}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-5 text-sm font-semibold transition-colors ${
                isDoneToday
                  ? 'bg-emerald-container text-emerald-brand'
                  : 'bg-emerald-brand text-emerald-ink hover:opacity-92'
              }`}
            >
              {isDoneToday ? (
                <>
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <span>قرأتها اليوم</span>
                </>
              ) : (
                <>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  <span>تحديد كمقروءة اليوم</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setSharePayload({
                  text: activeSurah.ayahs
                    .slice(0, 4)
                    .map((a) => `${a.text} ﴿${a.number}﴾`)
                    .join(' '),
                  reference: activeSurah.nameAr,
                })
              }
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-outline bg-canvas px-4 text-sm font-medium text-ink hover:bg-surface-tonal"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>مشاركة بطاقة</span>
            </button>
          </div>
        </article>

        {sharePayload && (
          <ShareCardModal
            text={sharePayload.text}
            reference={sharePayload.reference}
            onClose={() => setSharePayload(null)}
          />
        )}

        {/* Calm Full-Screen Quran Reading Mode */}
        {calmMode && (
          <div className="fixed inset-0 z-50 bg-canvas overflow-y-auto pt-safe pb-safe">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-canvas/95 backdrop-blur-md px-5 py-4 border-b border-outline/60">
              <span className="font-display text-xl font-bold text-ink">
                {activeSurah.nameAr}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustFontScale(-0.08)}
                  aria-label="تصغير الخط"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-outline bg-surface text-ink"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => adjustFontScale(0.08)}
                  aria-label="تكبير الخط"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-outline bg-surface text-ink"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalmMode(false)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-outline bg-surface px-3.5 text-xs font-medium text-ink"
                >
                  <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  <span>خروج</span>
                </button>
              </div>
            </div>

            <div className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
              {activeSurah.showBismillah && (
                <p className="font-dhikr text-center text-2xl sm:text-3xl font-bold text-emerald-brand mb-8">
                  {BISMILLAH_TEXT}
                </p>
              )}
              <div
                className="font-dhikr text-justify text-ink leading-[2.45]"
                style={{ fontSize: `${1.55 * settings.fontScale}rem` }}
              >
                {activeSurah.ayahs.map((ayah) => (
                  <span key={ayah.number} className="inline">
                    {ayah.text}{' '}
                    <span className="inline-flex h-7 min-w-[28px] mx-1.5 items-center justify-center rounded-full border border-brass/50 bg-brass-soft/60 px-1.5 font-sans text-[11px] font-semibold text-brass align-middle tabular-nums">
                      {ayah.number}
                    </span>{' '}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            السور القصيرة والورد اليومي
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            سورة الملك كاملةً، فواتح الكهف، خواتيم البقرة، وقصار السور متاحة دون إنترنت
          </p>
        </div>
        <span className="text-xs font-medium text-emerald-brand tabular-nums">
          قرأت اليوم: {completedSurahsToday.length} من {SURAHS_CATALOG.length}
        </span>
      </div>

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
            placeholder="ابحث باسم السورة..."
            className="w-full min-h-[48px] rounded-2xl border border-outline bg-surface ps-11 pe-4 text-sm text-ink placeholder:text-ink-muted focus:border-emerald-brand focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setFilterBookmarked((v) => !v)}
          className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-5 text-sm font-medium transition-colors whitespace-nowrap ${
            filterBookmarked
              ? 'border-brass bg-brass-soft text-brass'
              : 'border-outline bg-surface text-ink hover:bg-surface-tonal'
          }`}
        >
          <Bookmark className="h-4 w-4" fill={filterBookmarked ? 'currentColor' : 'none'} />
          <span className="tabular-nums">المحفوظة ({bookmarkedSurahs.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSurahs.map((surah) => {
          const isDone = completedSurahsToday.includes(surah.id);
          const isSaved = bookmarkedSurahs.includes(surah.id);
          return (
            <button
              key={surah.id}
              type="button"
              onClick={() => setSelectedSurahId(surah.id)}
              className={`flex flex-col justify-between rounded-3xl border bg-surface p-5 text-start transition-colors hover:border-emerald-brand/45 ${
                isDone ? 'border-emerald-brand/40 bg-emerald-container/15' : 'border-outline'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">{surah.nameAr}</h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {surah.revelationAr} · {surah.ayahs.length} آيات
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isSaved && (
                    <Bookmark className="h-4 w-4 text-brass" fill="currentColor" aria-hidden="true" />
                  )}
                  {isDone && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-brand" aria-hidden="true" />
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-outline/70 flex items-center justify-between gap-2 text-xs text-ink-muted">
                <span className="truncate">{surah.recommendedTag ?? surah.subtitleAr}</span>
                <span className="font-medium text-emerald-brand shrink-0">قراءة</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

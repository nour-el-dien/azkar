import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Search,
  Share2,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { ASMA_UL_HUSNA } from '../../data/asmaUlHusna';
import { speakArabicText, stopArabicSpeech } from '../../core/audio/adhanAudio';
import type { AllahNameItem } from '../../domain/models';
import { useApp } from '../../state/AppContext';
import { ShareCardModal } from '../../components/ShareCardModal';

export const AsmaUlHusnaPanel: React.FC = () => {
  const { favoriteNames, toggleFavoriteName, settings, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [selectedName, setSelectedName] = useState<AllahNameItem | null>(null);
  const [speakingNum, setSpeakingNum] = useState<number | null>(null);
  const [sharePayload, setSharePayload] = useState<{ text: string; reference: string } | null>(
    null
  );

  useEffect(() => {
    return () => stopArabicSpeech();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ASMA_UL_HUSNA.filter((item) => {
      if (onlyFavs && !favoriteNames.includes(item.number)) return false;
      if (!q) return true;
      return (
        item.nameAr.includes(q) ||
        item.meaningAr.toLowerCase().includes(q) ||
        item.reflectionAr.toLowerCase().includes(q) ||
        String(item.number) === q
      );
    });
  }, [search, onlyFavs, favoriteNames]);

  const handleSpeak = (item: AllahNameItem) => {
    if (speakingNum === item.number) {
      stopArabicSpeech();
      setSpeakingNum(null);
      return;
    }
    setSpeakingNum(item.number);
    const ok = speakArabicText(
      `${item.nameAr}. ${item.meaningAr}.`,
      settings.recitationRate,
      () => setSpeakingNum(null),
      () => {
        setSpeakingNum(null);
        pushToast('الصوت غير متاح', 'جهازك لا يحتوي على صوت عربي للقراءة التلقائية.');
      }
    );
    if (!ok) setSpeakingNum(null);
  };

  const navigateModal = (delta: -1 | 1) => {
    if (!selectedName) return;
    stopArabicSpeech();
    setSpeakingNum(null);
    const idx = ASMA_UL_HUSNA.findIndex((n) => n.number === selectedName.number);
    const nextIdx = (idx + delta + ASMA_UL_HUSNA.length) % ASMA_UL_HUSNA.length;
    setSelectedName(ASMA_UL_HUSNA[nextIdx]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 start-4 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث في أسماء الله الحسنى أو معانيها..."
            className="w-full min-h-[48px] rounded-2xl border border-outline bg-surface ps-11 pe-4 text-sm text-ink placeholder:text-ink-muted focus:border-emerald-brand focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyFavs((v) => !v)}
          className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-5 text-sm font-medium transition-colors whitespace-nowrap ${
            onlyFavs
              ? 'border-brass bg-brass-soft text-brass'
              : 'border-outline bg-surface text-ink hover:bg-surface-tonal'
          }`}
        >
          <Bookmark className="h-4 w-4" fill={onlyFavs ? 'currentColor' : 'none'} />
          <span className="tabular-nums">المحفوظة ({favoriteNames.length})</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-outline bg-surface p-12 text-center text-sm text-ink-muted">
          لا توجد أسماء مطابقة لبحثك.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filtered.map((item) => {
            const isFav = favoriteNames.includes(item.number);
            return (
              <button
                key={item.number}
                type="button"
                onClick={() => setSelectedName(item)}
                className="flex flex-col justify-between rounded-3xl border border-outline bg-surface p-4 sm:p-5 text-start transition-colors hover:border-emerald-brand/45"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-xs font-semibold text-brass tabular-nums">
                    {item.number}
                  </span>
                  {isFav && (
                    <Bookmark
                      className="h-3.5 w-3.5 text-brass shrink-0"
                      fill="currentColor"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-ink text-center leading-snug">
                  {item.nameAr}
                </p>
                <p className="mt-2 text-xs text-ink-muted text-center line-clamp-2 leading-relaxed">
                  {item.meaningAr}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedName && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-outline bg-surface p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-brass tabular-nums">
                الاسم {selectedName.number} من 99
              </span>
              <button
                type="button"
                onClick={() => {
                  stopArabicSpeech();
                  setSpeakingNum(null);
                  setSelectedName(null);
                }}
                aria-label="إغلاق"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="my-6 text-center">
              <h2 className="font-display text-5xl font-bold text-emerald-brand leading-tight">
                {selectedName.nameAr}
              </h2>
              <p className="mt-4 text-base font-semibold text-ink">
                {selectedName.meaningAr}
              </p>
              <p className="mt-3 rounded-2xl bg-surface-tonal px-4 py-3.5 text-sm leading-relaxed text-ink-muted">
                {selectedName.reflectionAr}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleSpeak(selectedName)}
                className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold transition-colors ${
                  speakingNum === selectedName.number
                    ? 'bg-emerald-brand text-emerald-ink'
                    : 'bg-emerald-container text-emerald-brand'
                }`}
              >
                {speakingNum === selectedName.number ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    <span>إيقاف الصوت</span>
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
                onClick={() =>
                  setSharePayload({
                    text: `${selectedName.nameAr}\n${selectedName.meaningAr}\n${selectedName.reflectionAr}`,
                    reference: `أسماء الله الحسنى · ${selectedName.number}`,
                  })
                }
                aria-label="مشاركة كبطاقة صورة"
                className="flex min-h-[46px] min-w-[46px] items-center justify-center rounded-2xl border border-outline bg-canvas text-ink hover:bg-surface-tonal"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleFavoriteName(selectedName.number)}
                aria-label="حفظ في المفضلة"
                className={`flex min-h-[46px] min-w-[46px] items-center justify-center rounded-2xl border transition-colors ${
                  favoriteNames.includes(selectedName.number)
                    ? 'border-brass bg-brass-soft text-brass'
                    : 'border-outline bg-canvas text-ink-muted hover:text-ink'
                }`}
              >
                <Bookmark
                  className="h-4 w-4"
                  fill={favoriteNames.includes(selectedName.number) ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            <div className="mt-5 pt-4 border-t border-outline flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigateModal(-1)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 text-xs font-medium text-ink-muted hover:bg-surface-tonal hover:text-ink"
              >
                <ChevronRight className="h-4 w-4" />
                <span>السابق</span>
              </button>
              <button
                type="button"
                onClick={() => navigateModal(1)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 text-xs font-medium text-ink-muted hover:bg-surface-tonal hover:text-ink"
              >
                <span>التالي</span>
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {sharePayload && (
        <ShareCardModal
          text={sharePayload.text}
          reference={sharePayload.reference}
          onClose={() => setSharePayload(null)}
        />
      )}
    </div>
  );
};

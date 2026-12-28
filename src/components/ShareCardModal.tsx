import React, { useEffect, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import {
  renderDhikrCardCanvas,
  SHARE_CARD_STYLES,
  type ShareCardFormat,
  type ShareCardStyleId,
} from '../core/share/dhikrCardGenerator';
import { useApp } from '../state/AppContext';

interface Props {
  text: string;
  reference: string;
  onClose: () => void;
}

export const ShareCardModal: React.FC<Props> = ({ text, reference, onClose }) => {
  const { pushToast } = useApp();
  const [styleId, setStyleId] = useState<ShareCardStyleId>('emerald');
  const [format, setFormat] = useState<ShareCardFormat>('square');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const draw = async () => {
      const canvas = await renderDhikrCardCanvas({ text, reference, styleId, format });
      if (!active) return;
      setPreviewUrl(canvas.toDataURL('image/png'));
    };
    draw();
    return () => {
      active = false;
    };
  }, [text, reference, styleId, format]);

  const handleDownload = async () => {
    setBusy(true);
    try {
      const canvas = await renderDhikrCardCanvas({ text, reference, styleId, format });
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `adhkari-${Date.now()}.png`;
      link.href = url;
      link.click();
      pushToast('تم حفظ الصورة', 'بطاقة الذكر جاهزة للمشاركة من جهازك.');
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    setBusy(true);
    try {
      const canvas = await renderDhikrCardCanvas({ text, reference, styleId, format });
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (blob && navigator.canShare) {
        const file = new File([blob], 'adhkari-card.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'أذكاري',
            text: `${text}\n(${reference})`,
            files: [file],
          });
          setBusy(false);
          return;
        }
      }
      await handleDownload();
    } catch {
      // User dismissed native share sheet
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl border border-outline bg-surface p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-2xl font-bold text-ink">مشاركة بطاقة الذكر</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Rendered Preview */}
        <div className="flex items-center justify-center rounded-2xl bg-surface-tonal p-3">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="معاينة بطاقة الذكر"
              className={`rounded-xl shadow-md object-contain ${
                format === 'story' ? 'max-h-[340px]' : 'max-h-[300px]'
              }`}
            />
          ) : (
            <div className="flex h-64 w-64 items-center justify-center text-sm text-ink-muted">
              جاري تجهيز البطاقة...
            </div>
          )}
        </div>

        {/* Style Selector */}
        <div className="mt-5 space-y-4">
          <div>
            <p className="text-xs font-medium text-ink-muted mb-2">تصميم البطاقة</p>
            <div className="grid grid-cols-3 gap-2">
              {SHARE_CARD_STYLES.map((style) => {
                const active = style.id === styleId;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setStyleId(style.id)}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-emerald-brand bg-emerald-container text-emerald-brand'
                        : 'border-outline bg-canvas text-ink-muted hover:text-ink'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/10 shrink-0"
                      style={{ background: style.bgStart }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{style.nameAr}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-ink-muted mb-2">الأبعاد</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormat('square')}
                className={`min-h-[42px] rounded-xl border text-xs font-medium ${
                  format === 'square'
                    ? 'border-emerald-brand bg-emerald-container text-emerald-brand'
                    : 'border-outline bg-canvas text-ink-muted hover:text-ink'
                }`}
              >
                مربّعة (1:1)
              </button>
              <button
                type="button"
                onClick={() => setFormat('story')}
                className={`min-h-[42px] rounded-xl border text-xs font-medium ${
                  format === 'story'
                    ? 'border-emerald-brand bg-emerald-container text-emerald-brand'
                    : 'border-outline bg-canvas text-ink-muted hover:text-ink'
                }`}
              >
                عمودية للقصص (4:5)
              </button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={handleNativeShare}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-brand px-4 text-sm font-semibold text-emerald-ink transition-opacity hover:opacity-92 disabled:opacity-60"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>مشاركة الصورة</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleDownload}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-outline bg-canvas px-4 text-sm font-medium text-ink hover:bg-surface-tonal disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>تحميل PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
};

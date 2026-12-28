import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from './usePWAInstall';

interface Props {
  variant?: 'primary' | 'subtle';
}

export const PWAInstallButton: React.FC<Props> = ({ variant = 'primary' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [guideTab, setGuideTab] = useState<'android' | 'ios'>(isIOS ? 'ios' : 'android');

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideTab(isIOS ? 'ios' : 'android');
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'primary'
            ? 'inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-brand px-4 py-2 text-sm font-medium text-emerald-ink transition-opacity hover:opacity-90 whitespace-nowrap shrink-0'
            : 'inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-outline bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-tonal whitespace-nowrap shrink-0'
        }
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{isInstallable ? 'تثبيت التطبيق' : 'تثبيت على الهاتف'}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="خطوات تثبيت أذكاري على الهاتف"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-outline bg-surface p-6 text-ink shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-container text-emerald-brand">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold leading-tight">
                    تثبيت أذكاري على هاتفك
                  </h3>
                  <p className="text-xs text-ink-muted">يعمل مثل تطبيق أصلي ودون إنترنت</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-ink-muted hover:bg-surface-tonal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Platform Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-outline bg-surface-tonal p-1">
              <button
                type="button"
                onClick={() => setGuideTab('android')}
                className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                  guideTab === 'android'
                    ? 'bg-surface text-emerald-brand shadow-sm font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                أندرويد (Chrome)
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('ios')}
                className={`min-h-[38px] rounded-lg text-xs font-medium transition-colors ${
                  guideTab === 'ios'
                    ? 'bg-surface text-emerald-brand shadow-sm font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                آيفون (Safari)
              </button>
            </div>

            {guideTab === 'android' ? (
              <ol className="mt-4 space-y-3 text-sm leading-7 text-ink-muted">
                <li>
                  <span className="font-semibold text-ink">1.</span> افتح رابط التطبيق المنشور في متصفح{' '}
                  <span className="font-semibold text-ink">Google Chrome</span> على هاتفك الأندرويد.
                </li>
                <li>
                  <span className="font-semibold text-ink">2.</span> اضغط على زر القائمة{' '}
                  <span className="font-semibold text-ink">(⋮)</span> أعلى المتصفح.
                </li>
                <li>
                  <span className="font-semibold text-ink">3.</span> اختر{' '}
                  <span className="font-semibold text-emerald-brand">
                    «تثبيت التطبيق»
                  </span>{' '}
                  أو «الإضافة إلى الشاشة الرئيسية»، ثم أكّد التثبيت.
                </li>
                <li>
                  <span className="font-semibold text-ink">4.</span> سيظهر رمز{' '}
                  <span className="font-semibold text-ink">أذكاري</span> بين تطبيقاتك ويعمل بملء الشاشة ودون إنترنت.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm leading-7 text-ink-muted">
                <li>
                  <span className="font-semibold text-ink">1.</span> افتح رابط التطبيق في متصفح{' '}
                  <span className="font-semibold text-ink">Safari</span>.
                </li>
                <li>
                  <span className="font-semibold text-ink">2.</span> اضغط على زر{' '}
                  <span className="font-semibold text-ink">المشاركة</span> في أسفل الشاشة.
                </li>
                <li>
                  <span className="font-semibold text-ink">3.</span> مرّر للأسفل واختر{' '}
                  <span className="font-semibold text-emerald-brand">
                    «إضافة إلى الشاشة الرئيسية»
                  </span>
                  ، ثم اضغط «إضافة».
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[46px] rounded-xl bg-emerald-brand text-sm font-semibold text-emerald-ink"
            >
              فهمت، شكراً
            </button>
          </div>
        </div>
      )}
    </>
  );
};

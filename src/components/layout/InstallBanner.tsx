import React from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const InstallBanner: React.FC = () => {
  const { canPromptInstall, isIOS, isInstalled, dismissed, dismiss, promptInstall } =
    usePWAInstall();

  if (isInstalled || dismissed) return null;
  if (!canPromptInstall && !isIOS) return null;

  return (
    <div className="mb-4 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 text-white p-3.5 shadow-md flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          {isIOS ? <Share className="w-4 h-4" /> : <Download className="w-4 h-4" />}
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-semibold leading-tight">
            LingoFlow’u Ana Ekrana Ekle
          </p>
          <p className="text-[11px] text-indigo-100 leading-snug mt-0.5">
            {isIOS
              ? 'Safari’de Paylaş simgesine dokunup "Ana Ekrana Ekle" seçeneğini seçin.'
              : 'İnternetsiz tam ekran uygulama deneyimi için tek dokunuşla yükleyin.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {canPromptInstall && (
          <button
            type="button"
            onClick={() => void promptInstall()}
            className="px-3 py-1.5 rounded-xl bg-white text-brand-700 font-semibold text-xs hover:bg-indigo-50 active:scale-95 transition"
          >
            Yükle
          </button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Kapat"
          className="p-1.5 rounded-lg text-indigo-100 hover:bg-white/15"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

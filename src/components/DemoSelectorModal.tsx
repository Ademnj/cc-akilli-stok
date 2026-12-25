import React, { useEffect } from 'react';
import {
  ArrowRight,
  Building2,
  PackageSearch,
  ShoppingBag,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { BUSINESS_SEGMENTS, SEGMENT_CONFIG } from '../config/segments';
import type { BusinessSegment } from '../types/domain';

interface DemoSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSegment: (segment: BusinessSegment) => void;
}

const SEGMENT_ICONS: Record<BusinessSegment, React.ComponentType<{ className?: string }>> = {
  dropshipping: Truck,
  eticaret: ShoppingBag,
  kucuk_market: Store,
  orta_market: PackageSearch,
  zincir_market: Building2,
};

export function DemoSelectorModal({
  isOpen,
  onClose,
  onSelectSegment,
}: DemoSelectorModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-modal-title"
        aria-describedby="demo-modal-desc"
        className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <h2
              id="demo-modal-title"
              className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
            >
              Hangi işletme tipini denemek istersiniz?
            </h2>
            <p
              id="demo-modal-desc"
              className="mt-1 text-sm text-slate-600 dark:text-slate-400"
            >
              Seçtiğiniz iş modeline özel menü, karar önerileri ve örnek verilerle canlı paneli hemen açın.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5 Business Options */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-2.5">
          {BUSINESS_SEGMENTS.map((segmentId) => {
            const cfg = SEGMENT_CONFIG[segmentId];
            const Icon = SEGMENT_ICONS[segmentId];
            return (
              <button
                key={segmentId}
                type="button"
                onClick={() => onSelectSegment(segmentId)}
                className="group w-full text-left rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 hover:border-[#165DFF] dark:hover:border-blue-500 p-4 flex items-center gap-4 transition-all cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 group-hover:border-[#165DFF]/40 group-hover:bg-[#165DFF]/5 flex items-center justify-center shrink-0 transition-colors">
                  <Icon className="w-5 h-5 text-[#165DFF] dark:text-blue-400" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#165DFF] dark:group-hover:text-blue-400 transition-colors">
                    {cfg.title}
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {cfg.demoSubtitle}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline-block text-xs font-semibold text-[#0F766E] dark:text-teal-400 text-right">
                    {cfg.demoCompanyName}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#165DFF] dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#F8FAFC] dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>Kayıt veya kredi kartı gerekmez. İstediğiniz zaman model değiştirebilirsiniz.</span>
          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
          >
            Vazgeç
          </button>
        </div>
      </div>
    </div>
  );
}

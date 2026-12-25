import React from 'react';
import { CloudRain, Cpu } from 'lucide-react';
import type { MlModelProfile } from '../../data/mlEngineData';

interface ActiveModelBadgeProps {
  model: MlModelProfile;
  weatherImpactLabel?: string;
}

export function ActiveModelBadge({
  model,
  weatherImpactLabel = 'Hava & Tatil Etkisi: +%14 Yağışlı Hafta Sonu',
}: ActiveModelBadgeProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 text-xs font-medium text-slate-800 dark:text-slate-200">
        <Cpu className="w-3.5 h-3.5 text-[#165DFF] dark:text-blue-400 shrink-0" />
        <span className="font-semibold text-[#165DFF] dark:text-blue-400">
          Aktif Model: {model.name}
        </span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
          |
        </span>
        <span className="font-mono-num">
          %{model.accuracyPct.toFixed(1)} Doğruluk
        </span>
        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
          |
        </span>
        <span className="font-mono-num">
          WAPE: %{model.wapePct.toFixed(1)}
        </span>
      </div>

      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 dark:border-teal-900/70 bg-teal-50/70 dark:bg-teal-950/30 text-xs font-medium text-[#0F766E] dark:text-teal-300">
        <CloudRain className="w-3.5 h-3.5 shrink-0" />
        <span>{weatherImpactLabel}</span>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

interface DecisionTradeoffPanelProps {
  stockoutLossTl: number;
  tiedCashTl: number;
  netAdvantageTl: number;
  reasons: string[];
  formatMoney?: (value: number) => string;
  defaultExpanded?: boolean;
}

const defaultFormatTl = (value: number) =>
  `₺${Math.round(Math.abs(value)).toLocaleString('tr-TR')}`;

export function DecisionTradeoffPanel({
  stockoutLossTl,
  tiedCashTl,
  netAdvantageTl,
  reasons,
  formatMoney = defaultFormatTl,
  defaultExpanded = false,
}: DecisionTradeoffPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const safeLeft = Math.max(0, stockoutLossTl);
  const safeRight = Math.max(0, tiedCashTl);
  const total = safeLeft + safeRight || 1;
  const leftPct = Math.min(82, Math.max(18, Math.round((safeLeft / total) * 100)));
  const rightPct = 100 - leftPct;

  const visibleReasons = reasons.slice(0, 3);

  return (
    <div className="mt-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-slate-800/45 p-3 space-y-2.5">
      {/* Labels above balance bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
          <span className="text-slate-600 dark:text-slate-300">
            Almazsan Tahmini Ciro Kaybı:{' '}
            <strong className="font-mono-num text-red-600 dark:text-red-400">
              {formatMoney(safeLeft)}
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#165DFF] shrink-0" />
          <span className="text-slate-600 dark:text-slate-300">
            Fazla Alırsan Rafta Bağlanacak Nakit:{' '}
            <strong className="font-mono-num text-[#165DFF] dark:text-blue-400">
              {formatMoney(safeRight)}
            </strong>
          </span>
        </div>
      </div>

      {/* Dual-tone proportional progress bar */}
      <div
        role="img"
        aria-label={`Yok satma maliyeti ${formatMoney(safeLeft)}, bağlı nakit maliyeti ${formatMoney(safeRight)}`}
        className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700 gap-0.5"
      >
        <div
          className="h-full bg-red-500 dark:bg-red-500/90 transition-all duration-300 rounded-l-full"
          style={{ width: `${leftPct}%` }}
        />
        <div
          className="h-full bg-[#165DFF] dark:bg-blue-500 transition-all duration-300 rounded-r-full"
          style={{ width: `${rightPct}%` }}
        />
      </div>

      {/* Bottom single-line net advantage + clickable Neden? badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
          Optimum sipariş miktarı ile{' '}
          <strong className="font-mono-num text-[#0F766E] dark:text-teal-400">
            +{formatMoney(netAdvantageTl)}
          </strong>{' '}
          net kâr avantajı.
        </p>

        {visibleReasons.length > 0 && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 text-[11px] font-semibold text-[#165DFF] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-3 h-3" />
            <span>Neden?</span>
            {expanded ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>
        )}
      </div>

      {/* Expandable plain-Turkish explanation drawer */}
      {expanded && visibleReasons.length > 0 && (
        <ul className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5 text-[11px] text-slate-700 dark:text-slate-300">
          {visibleReasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#165DFF] dark:bg-blue-400 shrink-0 mt-1.5"
                aria-hidden="true"
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

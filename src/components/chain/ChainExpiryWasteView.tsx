import React, { useMemo } from 'react';
import { ArrowLeftRight, Check, Percent } from 'lucide-react';
import {
  formatChainTl,
  type ChainExpiryLot,
} from '../../data/chainMarketData';

interface ChainExpiryWasteViewProps {
  lots: ChainExpiryLot[];
  preventedWasteBaseTl: number;
  onApplyDiscount: (lotId: string) => void;
  onShiftToBranch: (lotId: string) => void;
}

export function ChainExpiryWasteView({
  lots,
  preventedWasteBaseTl,
  onApplyDiscount,
  onShiftToBranch,
}: ChainExpiryWasteViewProps) {
  const summary = useMemo(() => {
    const sevenDayValue = lots
      .filter((l) => l.status === 'open' && l.daysRemaining <= 7)
      .reduce((sum, l) => sum + l.riskValueTl, 0);

    const savedThisSession = lots
      .filter((l) => l.status !== 'open')
      .reduce((sum, l) => sum + Math.round(l.riskValueTl * 0.72), 0);

    const byCategory = new Map<string, number>();
    lots
      .filter((l) => l.status === 'open')
      .forEach((l) => {
        byCategory.set(l.category, (byCategory.get(l.category) || 0) + l.riskValueTl);
      });

    let topCategory = 'Süt Ürünleri';
    let topVal = -1;
    byCategory.forEach((val, cat) => {
      if (val > topVal) {
        topVal = val;
        topCategory = cat;
      }
    });

    return {
      sevenDayValue,
      preventedTotal: preventedWasteBaseTl + savedThisSession,
      topCategory,
      topVal: Math.max(0, topVal),
    };
  }, [lots, preventedWasteBaseTl]);

  return (
    <div className="space-y-5">
      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            7 Gün İçinde SKT&apos;si Dolacak Değer
          </p>
          <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400 font-mono-num">
            {formatChainTl(summary.sevenDayValue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {lots.filter((l) => l.status === 'open').length} aktif riskli parti
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Önlenen Fire (Bu Ay)
          </p>
          <p className="mt-2 text-2xl font-bold text-[#0F766E] dark:text-teal-400 font-mono-num">
            {formatChainTl(summary.preventedTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            İndirim ve şube kaydırma ile kurtarılan
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            En Yüksek Fireli Kategori
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {summary.topCategory}
          </p>
          <p className="mt-1 text-xs text-amber-600 dark:text-amber-400 font-semibold font-mono-num">
            {formatChainTl(summary.topVal)} açık risk tutarı
          </p>
        </div>
      </div>

      {/* FEFO / Expiry Risk Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              SKT Risk ve Dinamik İndirim Tablosu (FEFO)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              0–3 gün kalan partiler kırmızı, 4–7 gün kalanlar sarı önceliklidir.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[940px]">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Ürün &amp; Parti No (Lot)</th>
                <th className="py-3.5 px-3">Şube</th>
                <th className="py-3.5 px-3 text-center">Kalan Gün</th>
                <th className="py-3.5 px-3 text-right">Eldeki Adet</th>
                <th className="py-3.5 px-3 text-right">Risk Tutarı</th>
                <th className="py-3.5 px-3 text-center">Önerilen İndirim</th>
                <th className="py-3.5 px-4 text-right">Aksiyon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {lots.map((lot) => {
                const isUrgent = lot.daysRemaining <= 3;
                return (
                  <tr
                    key={lot.id}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {lot.productName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        Lot #{lot.lotNo} · {lot.category}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {lot.branchName}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-bold font-mono-num ${
                          isUrgent
                            ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                            : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900'
                        }`}
                      >
                        {lot.daysRemaining} gün
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                      {lot.qtyOnHand} adet
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num font-bold text-slate-900 dark:text-slate-100">
                      {formatChainTl(lot.riskValueTl)}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#165DFF] dark:text-blue-400 font-mono-num">
                        %{lot.suggestedDiscountPct}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {lot.status === 'open' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onApplyDiscount(lot.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Percent className="w-3 h-3" />
                            <span>İndirimi Uygula</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onShiftToBranch(lot.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <ArrowLeftRight className="w-3 h-3" />
                            <span>Başka Şubeye Kaydır</span>
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] dark:text-teal-400">
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            {lot.status === 'discounted'
                              ? `%${lot.suggestedDiscountPct} İndirim Aktif`
                              : 'Transfere Alındı'}
                          </span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

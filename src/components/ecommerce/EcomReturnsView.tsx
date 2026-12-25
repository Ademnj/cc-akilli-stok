import React, { useMemo } from 'react';
import { Check, Search } from 'lucide-react';
import { formatEcomTl, type EcomReturnRow } from '../../data/ecommerceData';

interface EcomReturnsViewProps {
  returns: EcomReturnRow[];
  onToggleReview: (id: string) => void;
}

export function EcomReturnsView({ returns, onToggleReview }: EcomReturnsViewProps) {
  const summary = useMemo(() => {
    const totalAmount = returns.reduce((s, r) => s + r.returnAmountTl, 0);
    const totalShippingLoss = returns.reduce((s, r) => s + r.shippingLossTl, 0);

    let worstCategory = 'Dış Giyim';
    let worstRate = -1;
    returns.forEach((r) => {
      const rate = r.soldQty > 0 ? (r.returnedQty / r.soldQty) * 100 : 0;
      if (rate > worstRate) {
        worstRate = rate;
        worstCategory = r.category;
      }
    });

    return { totalAmount, totalShippingLoss, worstCategory, worstRate };
  }, [returns]);

  return (
    <div className="space-y-6">
      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Toplam İade Tutarı
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
            {formatEcomTl(summary.totalAmount)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Son 30 günlük iade cirosu
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Kargo &amp; İşlem Zararı
          </p>
          <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400 font-mono-num">
            {formatEcomTl(summary.totalShippingLoss)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Gidiş–dönüş kargo + paketleme kaybı
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            İade Oranı En Yüksek Kategori
          </p>
          <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {summary.worstCategory}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            En yüksek oran: %{summary.worstRate.toFixed(1).replace('.', ',')}
          </p>
        </div>
      </div>

      {/* Returns Breakdown Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            En Çok İade Edilen Ürünler &amp; Varyantlar
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            İade nedeni ve gerçek net kâr kaybına göre önceliklendirilmiş liste.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Ürün &amp; Beden/Renk</th>
                <th className="py-3.5 px-3 text-right">Satılan</th>
                <th className="py-3.5 px-3 text-right">İade</th>
                <th className="py-3.5 px-3 text-right">İade Oranı</th>
                <th className="py-3.5 px-3">Ana İade Nedeni</th>
                <th className="py-3.5 px-3 text-right">Net Kâr Etkisi</th>
                <th className="py-3.5 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {returns.map((row) => {
                const ratePct = row.soldQty > 0 ? (row.returnedQty / row.soldQty) * 100 : 0;
                return (
                  <tr
                    key={row.id}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {row.productName} — {row.variant}
                      </p>
                      <p className="text-xs text-slate-500 font-mono-num">
                        {row.sku} · {row.category}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                      {row.soldQty}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num font-bold text-slate-900 dark:text-slate-100">
                      {row.returnedQty}
                    </td>
                    <td
                      className={`py-3.5 px-3 text-right font-mono-num font-bold ${
                        ratePct >= 20 ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      %{ratePct.toFixed(1).replace('.', ',')}
                    </td>
                    <td className="py-3.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {row.mainReason}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num font-bold text-red-600 dark:text-red-400">
                      {formatEcomTl(row.netProfitImpactTl)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {row.underReview ? (
                        <button
                          type="button"
                          onClick={() => onToggleReview(row.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-xs font-semibold text-[#0F766E] dark:text-teal-400 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>İncelemede</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onToggleReview(row.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span>Ürünü İncelemeye Al</span>
                        </button>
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

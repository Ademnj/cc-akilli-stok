import React, { useMemo, useState } from 'react';
import { ECOM_ABC_SKUS, formatEcomTl } from '../../data/ecommerceData';

export function EcomAbcXyzView() {
  const [selectedCell, setSelectedCell] = useState<string | null>(null);
  const [productionQty, setProductionQty] = useState(100);

  const matrixCells = useMemo(() => {
    const abcs = ['A', 'B', 'C'] as const;
    const xyzs = ['X', 'Y', 'Z'] as const;
    return abcs.flatMap((abc) =>
      xyzs.map((xyz) => {
        const items = ECOM_ABC_SKUS.filter((s) => s.abc === abc && s.xyz === xyz);
        return {
          key: `${abc}-${xyz}`,
          abc,
          xyz,
          count: items.length,
          tiedValueTl: items.reduce((sum, i) => sum + i.tiedValueTl, 0),
        };
      })
    );
  }, []);

  const filteredSkus = useMemo(() => {
    if (!selectedCell) return ECOM_ABC_SKUS;
    return ECOM_ABC_SKUS.filter((s) => `${s.abc}-${s.xyz}` === selectedCell);
  }, [selectedCell]);

  const sizeCurve = useMemo(() => {
    const ratios = [
      { size: 'S', pct: 20 },
      { size: 'M', pct: 35 },
      { size: 'L', pct: 30 },
      { size: 'XL', pct: 15 },
    ];
    return ratios.map((r) => ({
      ...r,
      qty: Math.round((productionQty * r.pct) / 100),
    }));
  }, [productionQty]);

  const getCellStyle = (val: number, active: boolean) => {
    const base =
      val >= 150000
        ? 'bg-[#165DFF] text-white border-[#165DFF]'
        : val >= 70000
          ? 'bg-blue-100 text-blue-950 border-blue-200 dark:bg-blue-900/60 dark:text-blue-100 dark:border-blue-800'
          : 'bg-[#F8FAFC] text-slate-800 border-slate-200 dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700';
    return `${base} ${active ? 'ring-2 ring-offset-2 ring-[#0F766E] dark:ring-offset-slate-900' : ''}`;
  };

  return (
    <div className="space-y-6">
      {/* Interactive 3x3 ABC-XYZ Matrix */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              İnteraktif ABC-XYZ Stok &amp; Varyant Matrisi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Herhangi bir hücreye tıklayarak alttaki SKU listesini filtreleyebilirsiniz.
            </p>
          </div>
          {selectedCell && (
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Filtreyi Temizle ({selectedCell})
            </button>
          )}
        </div>

        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[580px] grid grid-cols-4 gap-3">
            <div />
            {(['X', 'Y', 'Z'] as const).map((xyz) => (
              <div key={xyz} className="text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                {xyz === 'X' ? 'X · Düzenli Talep' : xyz === 'Y' ? 'Y · Dalgalı Talep' : 'Z · Düzensiz Talep'}
              </div>
            ))}
            {(['A', 'B', 'C'] as const).map((abc) => (
              <React.Fragment key={abc}>
                <div className="flex items-center justify-end pr-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {abc === 'A' ? 'A · Yüksek Ciro' : abc === 'B' ? 'B · Orta Ciro' : 'C · Düşük Ciro'}
                </div>
                {(['X', 'Y', 'Z'] as const).map((xyz) => {
                  const cell = matrixCells.find((c) => c.abc === abc && c.xyz === xyz)!;
                  const active = selectedCell === cell.key;
                  return (
                    <button
                      key={cell.key}
                      type="button"
                      onClick={() => setSelectedCell(active ? null : cell.key)}
                      className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${getCellStyle(
                        cell.tiedValueTl,
                        active
                      )}`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{cell.key}</span>
                        <span className="font-mono-num">{cell.count} SKU</span>
                      </div>
                      <p className="mt-2 text-lg font-bold font-mono-num">
                        {formatEcomTl(cell.tiedValueTl)}
                      </p>
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Filtered SKU Table + Size Curve Side by Side */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              SKU Listesi {selectedCell ? `— ${selectedCell} Grubu` : '(Tümü)'}
            </h3>
            <span className="text-xs font-mono-num text-slate-500">
              {filteredSkus.length} varyant
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Varyant / SKU</th>
                  <th className="py-3 px-3 text-center">Sınıf</th>
                  <th className="py-3 px-3 text-right">Bağlı Tutar</th>
                  <th className="py-3 px-4 text-right">Sell-through</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredSkus.map((sku) => (
                  <tr key={sku.sku} className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{sku.name}</p>
                      <p className="text-xs text-slate-500 font-mono-num">
                        {sku.sku} · {sku.category}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-[#165DFF] dark:text-blue-400">
                      {sku.abc}-{sku.xyz}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                      {formatEcomTl(sku.tiedValueTl)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#0F766E] dark:text-teal-400 font-bold">
                      %{sku.sellThroughPct}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Size Curve Analysis Card */}
        <div className="xl:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Beden / Renk Dağılım Analizi (Size Curve)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Son 90 günlük gerçek beden satış eğrisine göre önerilen üretim dağılımı.
          </p>

          <div className="mt-4">
            <label htmlFor="size-curve-qty" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Üretilecek / Alınacak Toplam Adet
            </label>
            <input
              id="size-curve-qty"
              type="number"
              min={20}
              step={10}
              value={productionQty}
              onChange={(e) => setProductionQty(Math.max(20, Number(e.target.value) || 20))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num font-bold"
            />
          </div>

          <p className="mt-4 text-xs font-semibold text-[#165DFF] dark:text-blue-400">
            {productionQty} adet üreteceksen önerilen dağılım:
          </p>

          <div className="mt-3 space-y-3">
            {sizeCurve.map((s) => (
              <div key={s.size}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-800 dark:text-slate-200">Beden {s.size}</span>
                  <span className="font-mono-num text-slate-900 dark:text-slate-100">
                    {s.qty} adet (%{s.pct})
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#165DFF]"
                    style={{ width: `${s.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

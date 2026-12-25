import React, { useMemo, useState } from 'react';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatChainTl,
  type ChainBranch,
  type ChainExpiryLot,
  type ChainSupplier,
  type ChainTransferItem,
} from '../../data/chainMarketData';

interface ChainOverviewViewProps {
  branches: ChainBranch[];
  transfers: ChainTransferItem[];
  expiryLots: ChainExpiryLot[];
  suppliers: ChainSupplier[];
  theme: 'light' | 'dark';
  onNavigateTab: (tabId: string) => void;
  onSelectBranchOnMap: (branchId: string) => void;
}

const TOP_FIVE_CHAIN_PRODUCTS = [
  { name: 'Günlük Tam Yağlı Süt 1L', qty: '48.420 adet', trend: '+%9,2' },
  { name: 'Soğuk Sıkım Zeytinyağı 2L', qty: '31.180 adet', trend: '+%12,4' },
  { name: 'Rize Siyah Çay 1kg', qty: '24.940 paket', trend: '+%4,8' },
  { name: 'Probiyotik Yoğurt 750g', qty: '21.815 adet', trend: '+%6,1' },
  { name: 'Organik Filtre Kahve 1kg', qty: '16.690 adet', trend: '+%14,7' },
];

export function ChainOverviewView({
  branches,
  transfers,
  expiryLots,
  suppliers,
  theme,
  onNavigateTab,
  onSelectBranchOnMap,
}: ChainOverviewViewProps) {
  const [metricMode, setMetricMode] = useState<'turnover' | 'gmroi'>('gmroi');

  const kpis = useMemo(() => {
    const totalStockValue = branches.reduce((sum, b) => sum + b.stockValueTl, 0);
    const avgOtif =
      suppliers.reduce((sum, s) => sum + s.otifPct, 0) / Math.max(1, suppliers.length);
    const monthlyWasteRisk = expiryLots
      .filter((l) => l.status === 'open')
      .reduce((sum, l) => sum + l.riskValueTl, 0);
    const transferSavings = transfers.reduce((sum, t) => sum + t.netSavingsTl, 0);

    return { totalStockValue, avgOtif, monthlyWasteRisk, transferSavings };
  }, [branches, suppliers, expiryLots, transfers]);

  const branchPerfData = useMemo(
    () =>
      [...branches]
        .sort((a, b) =>
          metricMode === 'gmroi' ? b.gmroi - a.gmroi : b.turnoverRate - a.turnoverRate
        )
        .map((b) => ({
          name: b.city,
          gmroi: b.gmroi,
          turnover: b.turnoverRate,
          fill:
            (metricMode === 'gmroi' ? b.gmroi >= 2.8 : b.turnoverRate >= 8)
              ? '#165DFF'
              : (metricMode === 'gmroi' ? b.gmroi < 2.2 : b.turnoverRate < 6)
                ? '#EF4444'
                : '#F59E0B',
        })),
    [branches, metricMode]
  );

  const regionalDepots = useMemo(
    () =>
      branches.filter((b) =>
        ['br-ist-merkez', 'br-ank-sube', 'br-izm-depo'].includes(b.id)
      ),
    [branches]
  );

  const criticalBranches = useMemo(
    () =>
      branches
        .filter((b) => b.health === 'critical')
        .sort((a, b) => a.occupancyPct - b.occupancyPct)
        .slice(0, 3),
    [branches]
  );

  return (
    <div className="space-y-6">
      {/* 4 Net Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Toplam Ağ Stok Değeri
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono-num">
            {formatChainTl(kpis.totalStockValue)}
          </p>
          <p className="mt-1 text-xs text-[#165DFF] dark:text-blue-400 font-semibold">
            {branches.length} aktif depo ve şube
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ortalama Hizmet Seviyesi / OTIF
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono-num">
            %{kpis.avgOtif.toFixed(1).replace('.', ',')}
          </p>
          <p className="mt-1 text-xs text-[#0F766E] dark:text-teal-400 font-semibold">
            Hedef: %92,0 ve üzeri
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Aylık Fire Risk Tutarı
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-red-600 dark:text-red-400 font-mono-num">
            {formatChainTl(kpis.monthlyWasteRisk)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {expiryLots.filter((l) => l.status === 'open').length} parti SKT riskinde
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Transferden Kazanılan Tasarruf
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#0F766E] dark:text-teal-400 font-mono-num">
            {formatChainTl(kpis.transferSavings)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Yeni satın alma yerine dengeleme
          </p>
        </div>
      </div>

      {/* Main Split: Branch Performance Chart (8 cols) + Top 5 & Depots (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Şube Performans Karşılaştırması
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {metricMode === 'gmroi'
                    ? 'GMROI (Brüt Kâr / Stok Yatırımı) sıralamasına göre en iyi ve en zayıf şubeler'
                    : 'Yıllık Stok Devir Hızı sıralamasına göre şube verimliliği'}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setMetricMode('gmroi')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    metricMode === 'gmroi'
                      ? 'bg-[#165DFF] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  GMROI
                </button>
                <button
                  type="button"
                  onClick={() => setMetricMode('turnover')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    metricMode === 'turnover'
                      ? 'bg-[#165DFF] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Stok Devir Hızı
                </button>
              </div>
            </div>

            <div className="mt-6 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={branchPerfData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={theme === 'dark' ? '#334155' : '#E2E8F0'}
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: theme === 'dark' ? '#94A3B8' : '#475569' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: theme === 'dark' ? '#94A3B8' : '#64748B' }}
                    tickFormatter={(val: number) => (metricMode === 'gmroi' ? `${val}x` : `${val}`)}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(22,93,255,0.06)' }}
                    contentStyle={{
                      backgroundColor: '#0F172A',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                    formatter={(val: unknown) => {
                      const num = Number(val);
                      return metricMode === 'gmroi'
                        ? [`${num.toFixed(1)}x`, 'GMROI']
                        : [`${num.toFixed(1)} devir/yıl`, 'Stok Devir Hızı'];
                    }}
                  />
                  <Bar
                    dataKey={metricMode === 'gmroi' ? 'gmroi' : 'turnover'}
                    fill="#165DFF"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>En yüksek performans: İstanbul Tuzla (GMROI 3.4x · 9.4 devir)</span>
              <span>İyileştirme önceliği: Konya Selçuklu (GMROI 1.7x · 4.4 devir)</span>
            </div>
          </div>

          {/* Bottom: Acil Müdahale Bekleyen 3 Kritik Şube */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Acil Müdahale Bekleyen 3 Kritik Şube
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('map')}
                className="text-xs font-semibold text-[#165DFF] dark:text-blue-400 hover:underline cursor-pointer"
              >
                Tüm Haritayı Gör →
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              {criticalBranches.map((br) => (
                <div
                  key={br.id}
                  className="rounded-xl border border-red-200/80 dark:border-red-900/60 bg-red-50/40 dark:bg-red-950/20 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {br.city}
                      </span>
                      <span className="text-xs font-bold text-red-600 dark:text-red-400 font-mono-num">
                        %{br.occupancyPct} doluluk
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {br.name}
                    </p>
                    <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                      Kritik eksik:{' '}
                      <strong className="font-semibold">
                        {br.criticalMissing[0]?.name}
                      </strong>{' '}
                      ({br.criticalMissing[0]?.missingQty} adet)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectBranchOnMap(br.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-[#165DFF] transition-colors cursor-pointer"
                  >
                    <span>Şube Detayını Aç</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Top 5 Products + Bölge Depo Doluluk Durumu */}
        <div className="xl:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              En Çok Satan 5 Ürün
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tüm şube ağı son 30 günlük satış hacmi
            </p>
            <div className="mt-4 space-y-3">
              {TOP_FIVE_CHAIN_PRODUCTS.map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3 pb-3 last:pb-0 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      0{idx + 1}. {item.name}
                    </p>
                    <p className="text-[11px] font-semibold text-[#0F766E] dark:text-teal-400 font-mono-num">
                      {item.trend}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono-num shrink-0">
                    {item.qty}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Bölge Depo Doluluk Durumu
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ana dağıtım noktaları canlı kapasite özeti
            </p>
            <div className="mt-4 space-y-5">
              {regionalDepots.map((d) => {
                const segs = 16;
                const filled = Math.round((d.occupancyPct / 100) * segs);
                return (
                  <div key={d.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {d.name}
                      </span>
                      <span
                        className={`text-xs font-bold font-mono-num ${
                          d.occupancyPct < 35
                            ? 'text-red-600 dark:text-red-400'
                            : d.occupancyPct > 90
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-[#0F766E] dark:text-teal-400'
                        }`}
                      >
                        %{d.occupancyPct}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {d.type} · Stok Değeri: {formatChainTl(d.stockValueTl)}
                    </p>
                    <div className="mt-2 flex items-center gap-1" aria-hidden="true">
                      {Array.from({ length: segs }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`h-4 flex-1 rounded-[3px] ${
                            idx < filled
                              ? d.occupancyPct < 35
                                ? 'bg-red-500'
                                : d.occupancyPct > 90
                                  ? 'bg-amber-500'
                                  : 'bg-[#0F766E]'
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

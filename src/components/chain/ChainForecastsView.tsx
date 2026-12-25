import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildForecastSeries,
  formatChainTl,
  type ChainBranch,
} from '../../data/chainMarketData';
import type { MlModelProfile } from '../../data/mlEngineData';
import { ActiveModelBadge } from '../ml/ActiveModelBadge';

interface ChainForecastsViewProps {
  branches: ChainBranch[];
  activeModel: MlModelProfile;
  theme: 'light' | 'dark';
}

const CATEGORY_OPTIONS = [
  { id: 'all', label: 'Tüm Kategoriler', mult: 1.0 },
  { id: 'sut', label: 'Süt & Kahvaltılık', mult: 0.42 },
  { id: 'gida', label: 'Temel Gıda & Yağ', mult: 0.35 },
  { id: 'icecek', label: 'İçecek & Çay', mult: 0.28 },
];

export function ChainForecastsView({ branches, activeModel, theme }: ChainForecastsViewProps) {
  const [categoryId, setCategoryId] = useState('all');
  const [branchId, setBranchId] = useState('all');
  const [horizonDays, setHorizonDays] = useState<7 | 30 | 90>(30);

  const [demandBoostPct, setDemandBoostPct] = useState(15);
  const [supplierDelayDays, setSupplierDelayDays] = useState(2);
  const [discountPct, setDiscountPct] = useState(10);

  const catMult = CATEGORY_OPTIONS.find((c) => c.id === categoryId)?.mult || 1.0;
  const brMult = branchId === 'all' ? 1.0 : 0.22;

  const series = useMemo(
    () => buildForecastSeries(horizonDays, catMult, brMult),
    [horizonDays, catMult, brMult]
  );

  const markedEvents = useMemo(
    () => series.filter((pt) => Boolean(pt.etki)),
    [series]
  );

  const simulation = useMemo(() => {
    const baseDemand = Math.round(1200 * catMult * brMult * (horizonDays / 30));
    const effectiveDemandPct = demandBoostPct + discountPct * 1.4;
    const projectedQty = Math.round(
      baseDemand * (1 + effectiveDemandPct / 100) + supplierDelayDays * Math.round(baseDemand * 0.08)
    );
    const unitPrice = 140;
    const unitCost = 96;
    const netSalePrice = unitPrice * (1 - discountPct / 100);
    const estimatedProfit = Math.round(projectedQty * (netSalePrice - unitCost));

    return { projectedQty, estimatedProfit, netSalePrice };
  }, [catMult, brMult, horizonDays, demandBoostPct, supplierDelayDays, discountPct]);

  return (
    <div className="space-y-6">
      <ActiveModelBadge model={activeModel} />

      {/* Top Filters */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-label="Ürün veya kategori seçimi"
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100"
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            aria-label="Şube veya bölge seçimi"
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100"
          >
            <option value="all">Tüm Türkiye Ağı</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          {([7, 30, 90] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setHorizonDays(days)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                horizonDays === days
                  ? 'bg-[#165DFF] text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {days} Gün
            </button>
          ))}
        </div>
      </div>

      {/* Actual vs Forecast Line Chart */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Gerçekleşen vs. Tahmin Edilen Satış
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hava durumu, hafta sonu ve bayram/kampanya etkileri modele otomatik dahil edilmiştir.
            </p>
          </div>
          {markedEvents.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              {markedEvents.map((ev) => (
                <span
                  key={ev.day}
                  className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-300 font-semibold"
                >
                  {ev.day}: {ev.etki}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={theme === 'dark' ? '#334155' : '#E2E8F0'}
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: theme === 'dark' ? '#94A3B8' : '#475569' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: theme === 'dark' ? '#94A3B8' : '#64748B' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="gerceklesen"
                name="Gerçekleşen Satış (Adet)"
                stroke="#0F766E"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="tahmin"
                name="Tahmin Edilen Satış (Adet)"
                stroke="#165DFF"
                strokeWidth={2.5}
                strokeDasharray="5 5"
                dot={{ r: 3.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interactive What-If Scenario Simulator */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            What-If Senaryo Simülatörü
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Kaydırıcıları değiştirin; önerilen sipariş adedi ve tahmini net kâr anında yeniden hesaplansın.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="chain-whatif-demand">Talep Artışı (%)</label>
                <span className="font-mono-num text-[#165DFF] dark:text-blue-400">
                  {demandBoostPct >= 0 ? `+${demandBoostPct}%` : `${demandBoostPct}%`}
                </span>
              </div>
              <input
                id="chain-whatif-demand"
                type="range"
                min={-30}
                max={80}
                step={5}
                value={demandBoostPct}
                onChange={(e) => setDemandBoostPct(Number(e.target.value))}
                className="w-full accent-[#165DFF]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="chain-whatif-delay">Tedarikçi Gecikmesi (+gün)</label>
                <span className="font-mono-num text-amber-600 dark:text-amber-400">
                  +{supplierDelayDays} gün
                </span>
              </div>
              <input
                id="chain-whatif-delay"
                type="range"
                min={0}
                max={10}
                step={1}
                value={supplierDelayDays}
                onChange={(e) => setSupplierDelayDays(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="chain-whatif-discount">İndirim Oranı (%)</label>
                <span className="font-mono-num text-[#0F766E] dark:text-teal-400">
                  %{discountPct}
                </span>
              </div>
              <input
                id="chain-whatif-discount"
                type="range"
                min={0}
                max={35}
                step={5}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                className="w-full accent-[#0F766E]"
              />
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Önerilen Yeni Sipariş Adedi
              </p>
              <p className="mt-1 text-3xl font-bold text-[#165DFF] dark:text-blue-400 font-mono-num">
                {simulation.projectedQty.toLocaleString('tr-TR')} Adet
              </p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tahmini Net Kâr (İndirim Dahil)
              </p>
              <p
                className={`mt-1 text-3xl font-bold font-mono-num ${
                  simulation.estimatedProfit >= 0
                    ? 'text-[#0F766E] dark:text-teal-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {formatChainTl(simulation.estimatedProfit)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

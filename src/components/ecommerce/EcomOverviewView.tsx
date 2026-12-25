import React from 'react';
import { AlertTriangle, Megaphone } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatEcomTl,
  TOP_FIVE_VARIANTS,
  type EcomChannel,
  type EcomReturnRow,
  type EcomSyncRow,
} from '../../data/ecommerceData';

interface EcomOverviewViewProps {
  channels: EcomChannel[];
  syncRows: EcomSyncRow[];
  returns: EcomReturnRow[];
  theme: 'light' | 'dark';
  onNavigateTab: (tabId: string) => void;
}

export function EcomOverviewView({
  channels,
  syncRows,
  returns,
  theme,
  onNavigateTab,
}: EcomOverviewViewProps) {
  const totalNetProfit = channels.reduce((s, c) => s + c.netProfitTl, 0);
  const totalSold = returns.reduce((s, r) => s + r.soldQty, 0);
  const totalReturned = returns.reduce((s, r) => s + r.returnedQty, 0);
  const avgReturnPct = totalSold > 0 ? (totalReturned / totalSold) * 100 : 0;

  const urgentAdAlerts = syncRows.filter((r) => r.adActive && r.daysLeft < 3);

  const chartData = channels.map((c) => ({
    name: c.name,
    ciro: c.revenueTl,
    netKar: c.netProfitTl,
  }));

  return (
    <div className="space-y-6">
      {/* 4 Clear Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Toplam Net Kâr
          </p>
          <p className="mt-2 text-2xl font-bold text-[#0F766E] dark:text-teal-400 font-mono-num">
            {formatEcomTl(totalNetProfit)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Komisyon + kargo + reklam düşülmüş
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Aktif SKU Sayısı
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
            1.428
          </p>
          <p className="mt-1 text-xs text-[#165DFF] dark:text-blue-400 font-semibold">
            4 pazaryeri kanalında yayında
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Ortalama İade Oranı
          </p>
          <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono-num">
            %{avgReturnPct.toFixed(1).replace('.', ',')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Kategori hedefi: %10,0 altı
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Stok Devir Hızı (Sell-through)
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
            %74,2
          </p>
          <p className="mt-1 text-xs text-[#0F766E] dark:text-teal-400 font-semibold">
            Geçen aya göre +4,6 puan
          </p>
        </div>
      </div>

      {/* Main Grid: Chart (8 cols) + Right Top Variants & Ad Stockout Warnings (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Kanal Bazlı Ciro &amp; Net Kâr
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Trendyol, Hepsiburada, Amazon ve Shopify net kârlılık karşılaştırması
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('channels')}
              className="text-xs font-semibold text-[#165DFF] dark:text-blue-400 hover:underline cursor-pointer"
            >
              Kanalları Yönet →
            </button>
          </div>

          <div className="mt-6 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={6} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={theme === 'dark' ? '#334155' : '#E2E8F0'}
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fontWeight: 500, fill: theme === 'dark' ? '#94A3B8' : '#475569' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: theme === 'dark' ? '#94A3B8' : '#64748B' }}
                  tickFormatter={(val: number) => `₺${Math.round(val / 1000)}b`}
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
                  formatter={(val: unknown) => formatEcomTl(Number(val))}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="ciro" name="Brüt Ciro (₺)" fill="#165DFF" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Bar dataKey="netKar" name="Net Kâr (₺)" fill="#0F766E" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              En Çok Satan 5 Varyant
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Renk / beden bazlı son 30 gün liderleri
            </p>
            <div className="mt-4 space-y-3">
              {TOP_FIVE_VARIANTS.map((v, idx) => (
                <div
                  key={v.name}
                  className="flex items-center justify-between gap-3 pb-3 last:pb-0 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      0{idx + 1}. {v.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {v.channel}
                    </p>
                  </div>
                  <span className="text-xs font-semibold font-mono-num text-slate-700 dark:text-slate-300 shrink-0">
                    {v.sold}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/60 p-6">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <h2 className="text-base font-bold">
                Kritik Tükenme Uyarısı
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Reklamı açık olup stoğu 3 günün altına düşen ürünler
            </p>
            <div className="mt-4 space-y-3">
              {urgentAdAlerts.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-red-50/70 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/50 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {item.productName}
                    </span>
                    <span className="text-[11px] font-bold text-red-600 dark:text-red-400 font-mono-num shrink-0">
                      {item.daysLeft} gün
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Megaphone className="w-3 h-3 text-amber-600" />
                      Reklam Aktif
                    </span>
                    <span className="font-mono-num">Depo: {item.warehouseStock} adet</span>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('decisions')}
              className="mt-4 w-full py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors cursor-pointer"
            >
              Karar Kutusunda Reklamı Durdur
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

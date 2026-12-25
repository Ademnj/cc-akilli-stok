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
  buildEcomForecastSeries,
  ECOM_STOCKOUT_ETAS,
} from '../../data/ecommerceData';

interface EcomForecastsViewProps {
  theme: 'light' | 'dark';
}

const CHANNEL_FILTERS = [
  { id: 'all', label: 'Tümü', mult: 1.0 },
  { id: 'trendyol', label: 'Trendyol', mult: 0.45 },
  { id: 'hepsiburada', label: 'Hepsiburada', mult: 0.28 },
  { id: 'shopify', label: 'Shopify', mult: 0.27 },
];

export function EcomForecastsView({ theme }: EcomForecastsViewProps) {
  const [selectedSku, setSelectedSku] = useState('all');
  const [channelId, setChannelId] = useState('all');
  const [horizonDays, setHorizonDays] = useState<7 | 30 | 90>(30);

  const chMult = CHANNEL_FILTERS.find((c) => c.id === channelId)?.mult || 1.0;
  const series = useMemo(
    () => buildEcomForecastSeries(horizonDays, chMult),
    [horizonDays, chMult]
  );

  const markedEvents = series.filter((s) => Boolean(s.note));

  const visibleEtas = useMemo(() => {
    if (selectedSku === 'all') return ECOM_STOCKOUT_ETAS;
    return ECOM_STOCKOUT_ETAS.filter((e) => e.sku === selectedSku);
  }, [selectedSku]);

  return (
    <div className="space-y-6">
      {/* Top Filters */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedSku}
            onChange={(e) => setSelectedSku(e.target.value)}
            aria-label="Ürün veya SKU seç"
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-medium"
          >
            <option value="all">Tüm Aktif Varyantlar</option>
            {ECOM_STOCKOUT_ETAS.map((e) => (
              <option key={e.sku} value={e.sku}>
                {e.productName} ({e.variant})
              </option>
            ))}
          </select>

          <select
            value={channelId}
            onChange={(e) => setChannelId(e.target.value)}
            aria-label="Satış kanalı seç"
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-medium"
          >
            {CHANNEL_FILTERS.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.label}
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

      {/* Actual vs Forecast Chart */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Gerçekleşen vs. Tahmin Edilen Satış
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kampanya pikleri ve stoksuz kalınan günler grafik üzerinde işaretlidir.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {markedEvents.map((ev) => (
              <span
                key={ev.day}
                className={`px-2.5 py-1 rounded-lg border font-semibold ${
                  ev.note?.includes('Stoksuz')
                    ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900'
                    : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900'
                }`}
              >
                {ev.day}: {ev.note}
              </span>
            ))}
          </div>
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
                name="Gerçekleşen Satış"
                stroke="#0F766E"
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="tahmin"
                name="Tahmin Edilen Satış"
                stroke="#165DFF"
                strokeWidth={2.5}
                strokeDasharray="5 5"
                dot={{ r: 3.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stockout ETA Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Tükenme Tarihi Tahmini &amp; En Geç Sipariş Günü
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tedarik süresi (lead time) hesaba katılarak oluşturulan kritik sipariş takvimi.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Varyant / SKU</th>
                <th className="py-3.5 px-3">Kanal</th>
                <th className="py-3.5 px-3 text-right">Mevcut Stok</th>
                <th className="py-3.5 px-3 text-right">Günlük Hız</th>
                <th className="py-3.5 px-3 text-right">Tedarik Süresi</th>
                <th className="py-3.5 px-3 text-center">Tükenme Tarihi</th>
                <th className="py-3.5 px-4 text-right">En Geç Sipariş Tarihi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {visibleEtas.map((row) => (
                <tr key={row.sku} className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {row.productName} — {row.variant}
                    </p>
                    <p className="text-xs text-slate-500 font-mono-num">{row.sku}</p>
                  </td>
                  <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-300">{row.channel}</td>
                  <td className="py-3.5 px-3 text-right font-mono-num font-bold">{row.currentStock}</td>
                  <td className="py-3.5 px-3 text-right font-mono-num text-slate-600 dark:text-slate-300">
                    {row.dailyVelocity}/gün
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono-num text-slate-600 dark:text-slate-300">
                    {row.leadTimeDays} gün
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                    {row.stockoutDate}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-bold ${
                        row.urgent
                          ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                          : 'bg-teal-50 text-[#0F766E] border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900'
                      }`}
                    >
                      {row.latestOrderDate}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

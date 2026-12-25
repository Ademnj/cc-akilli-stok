import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, CheckCircle2, Flame, TrendingUp } from 'lucide-react';
import {
  DROPSHIP_14D_SERIES,
  INITIAL_DROPSHIP_TRENDS,
  type MlModelProfile,
} from '../../data/mlEngineData';
import { ActiveModelBadge } from '../ml/ActiveModelBadge';

interface DropshipTrendsViewProps {
  activeModel: MlModelProfile;
  theme: 'light' | 'dark';
}

export function DropshipTrendsView({ activeModel, theme }: DropshipTrendsViewProps) {
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const gridColor = theme === 'dark' ? '#1E293B' : '#E2E8F0';

  const total14dForecast = INITIAL_DROPSHIP_TRENDS.reduce(
    (sum, item) => sum + item.forecast14dOrders,
    0
  );
  const highRiskCount = INITIAL_DROPSHIP_TRENDS.filter(
    (item) => item.fulfillmentRiskScore >= 70
  ).length;

  return (
    <div className="space-y-6">
      <ActiveModelBadge
        model={activeModel}
        weatherImpactLabel="Reklam & Sosyal Medya Trend Hızı Aktif"
      />

      {/* Top 3 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              14 Günlük Tahmini Sipariş
            </p>
            <TrendingUp className="w-4 h-4 text-[#165DFF] dark:text-blue-400" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
            {total14dForecast.toLocaleString('tr-TR')} adet
          </p>
          <p className="mt-1 text-xs text-[#0F766E] dark:text-teal-400 font-semibold">
            Önceki 14 güne göre +%42 artış
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Ortalama Trend İvmesi
            </p>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
            83 / 100
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            TikTok, Reels ve Meta Ads sinyalleri
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Tedarik Yetişmeme Riski
            </p>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold font-mono-num text-red-600 dark:text-red-400">
            {highRiskCount} ürün
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Yedek tedarikçi veya reklam freni önerildi
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* 14-Day Order Forecast vs Supplier Capacity */}
        <div className="xl:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Önümüzdeki 14 Günlük Tahmini Sipariş vs Tedarikçi Kapasitesi
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Kırmızı kesişim sonrası tedarikçiler reklam hızına yetişmekte zorlanabilir.
          </p>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={DROPSHIP_14D_SERIES} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="day" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: `1px solid ${gridColor}`,
                    backgroundColor: theme === 'dark' ? '#0F172A' : '#FFFFFF',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="tahminiSiparis"
                  name="Tahmini Sipariş (Adet)"
                  stroke="#165DFF"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="tedarikciKapasite"
                  name="Günlük Tedarikçi Kapasitesi"
                  stroke="#DC2626"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Supplier Fulfillment Risk Score Chart */}
        <div className="xl:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            &quot;Tedarikçi Bu Satış Hızına Yetişebilir mi?&quot;
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Risk skoru (0 = Rahat Yetişir, 100 = Kritik Gecikme Riski)
          </p>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={INITIAL_DROPSHIP_TRENDS.map((d) => ({
                  name: d.name.split(' ').slice(0, 2).join(' '),
                  risk: d.fulfillmentRiskScore,
                  tone: d.tone,
                }))}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" width={110} stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(value: unknown) => [`${String(value)} / 100`, 'Risk Skoru']}
                  contentStyle={{
                    borderRadius: 12,
                    border: `1px solid ${gridColor}`,
                    backgroundColor: theme === 'dark' ? '#0F172A' : '#FFFFFF',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="risk" radius={[0, 8, 8, 0]} barSize={22}>
                  {INITIAL_DROPSHIP_TRENDS.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={
                        entry.tone === 'danger'
                          ? '#DC2626'
                          : entry.tone === 'amber'
                            ? '#D97706'
                            : '#0F766E'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Trend Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full min-w-[780px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <th className="py-3.5 px-5">Ürün / Tedarikçi</th>
              <th className="py-3.5 px-4">Trend Kaynağı</th>
              <th className="py-3.5 px-4 text-right">Trend Hızı</th>
              <th className="py-3.5 px-4 text-right">14 Günlük Tahmin</th>
              <th className="py-3.5 px-4 text-right">Risk Skoru</th>
              <th className="py-3.5 px-5">ML Aksiyon Önerisi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {INITIAL_DROPSHIP_TRENDS.map((item) => (
              <tr key={item.id} className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/30">
                <td className="py-3.5 px-5">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{item.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.supplierName}</p>
                </td>
                <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                  {item.trendSource}
                </td>
                <td className="py-3.5 px-4 text-right font-mono-num font-bold text-[#165DFF] dark:text-blue-400">
                  {item.trendVelocityScore}/100
                </td>
                <td className="py-3.5 px-4 text-right font-mono-num text-slate-900 dark:text-slate-100">
                  {item.forecast14dOrders} adet
                </td>
                <td className="py-3.5 px-4 text-right font-mono-num font-bold">
                  <span
                    className={
                      item.tone === 'danger'
                        ? 'text-red-600 dark:text-red-400'
                        : item.tone === 'amber'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-[#0F766E] dark:text-teal-400'
                    }
                  >
                    %{item.fulfillmentRiskScore}
                  </span>
                </td>
                <td className="py-3.5 px-5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      item.tone === 'danger'
                        ? 'text-red-600 dark:text-red-400'
                        : item.tone === 'amber'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-[#0F766E] dark:text-teal-400'
                    }`}
                  >
                    {item.tone === 'teal' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{item.recommendation}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Lock,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  MapPin,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BrandLogo } from './BrandLogo';
import { PricingSection } from './PricingSection';
import { DemoSelectorModal } from './DemoSelectorModal';
import { AiStockAssistantWidget } from './assistant/AiStockAssistantWidget';
import { BUSINESS_SEGMENTS, SEGMENT_CONFIG } from '../config/segments';
import type {
  BillingCycle,
  BusinessSegment,
  CustomerCategory,
  PlanTier,
} from '../types/domain';

interface LandingPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigateAuth: (
    mode: 'login' | 'register',
    defaults?: { category?: CustomerCategory; plan?: PlanTier; cycle?: BillingCycle }
  ) => void;
  onLaunchDemo: (segment: BusinessSegment) => void;
}

interface HeroDecisionRow {
  id: string;
  productName: string;
  action: 'Sipariş Ver' | 'Transfer Et' | 'İndirim Yap';
  actionTone: 'primary' | 'teal' | 'amber';
  quantityLabel: string;
  expectedImpactTl: number;
  reasons: string[];
  status: 'pending' | 'approved' | 'snoozed';
}

const INITIAL_HERO_DECISIONS: HeroDecisionRow[] = [
  {
    id: 'dec-1',
    productName: 'Organik Filtre Kahve 1kg',
    action: 'Sipariş Ver',
    actionTone: 'primary',
    quantityLabel: '240 Adet',
    expectedImpactTl: 48500,
    reasons: ['Hafta sonu talebi yüksek', 'Teslim süresi 4 gün', '3 günlük stok kaldı'],
    status: 'pending',
  },
  {
    id: 'dec-2',
    productName: 'Zeytinyağı Soğuk Sıkım 2L',
    action: 'Transfer Et',
    actionTone: 'teal',
    quantityLabel: '120 Adet · İzmir → Kadıköy',
    expectedImpactTl: 31200,
    reasons: ['Kadıköy rafında azaldı', 'İzmir depoda fazlası var', 'Nakliyede %35 tasarruf'],
    status: 'pending',
  },
  {
    id: 'dec-3',
    productName: 'Probiyotik Yoğurt 750g',
    action: 'İndirim Yap',
    actionTone: 'amber',
    quantityLabel: '%20 İndirim · 85 Adet',
    expectedImpactTl: 12400,
    reasons: ['Son kullanmaya 5 gün kaldı', 'Bozulma riski yüksek', 'Hafta içi satış yavaş'],
    status: 'pending',
  },
];

const HERO_CHART_DATA = [
  { month: 'Oca', fullMonth: 'Ocak', satis: 82000, maliyet: 64000 },
  { month: 'Şub', fullMonth: 'Şubat', satis: 74000, maliyet: 58000 },
  { month: 'Mar', fullMonth: 'Mart', satis: 102000, maliyet: 48000 },
  { month: 'Nis', fullMonth: 'Nisan', satis: 89000, maliyet: 51000 },
  { month: 'May', fullMonth: 'Mayıs', satis: 118000, maliyet: 38000 },
  { month: 'Haz', fullMonth: 'Haziran', satis: 96000, maliyet: 46000 },
];

function formatTl(value: number): string {
  return `₺${value.toLocaleString('tr-TR')}`;
}

interface HeroTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
    payload?: { fullMonth: string; satis: number; maliyet: number };
  }>;
}

function HeroChartTooltip({ active, payload }: HeroTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0].payload;
  if (!row) return null;
  const diff = row.satis - row.maliyet;

  return (
    <div className="rounded-xl bg-slate-900 text-slate-50 border border-slate-700/80 shadow-xl px-3.5 py-2.5 text-xs min-w-[188px]">
      <p className="font-bold text-white pb-1.5 mb-1.5 border-b border-slate-700">
        {row.fullMonth} Özeti
      </p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-[#3B82F6]" aria-hidden="true" />
            <span>Tahmin Edilen Satış</span>
          </span>
          <span className="font-semibold font-mono-num text-white">
            {formatTl(row.satis)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B]" aria-hidden="true" />
            <span>Bağlı Stok Maliyeti</span>
          </span>
          <span className="font-semibold font-mono-num text-amber-300">
            {formatTl(row.maliyet)}
          </span>
        </div>
        <div className="pt-1.5 mt-1.5 border-t border-slate-700/80 flex items-center justify-between gap-4">
          <span className="text-slate-300">Nakit Farkı</span>
          <span
            className={`font-bold font-mono-num ${
              diff >= 0 ? 'text-teal-300' : 'text-red-300'
            }`}
          >
            {diff >= 0 ? `+${formatTl(diff)}` : formatTl(diff)}
          </span>
        </div>
      </div>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    q: 'Geçmiş satış verim azsa veya yeni bir ürün eklersem sistem nasıl çalışır?',
    a: 'Yeni eklenen ürünlerde benzer kategorideki ürünlerin satış hızını baz alır, ilk satışlar geldikçe önerileri hızla günceller. Yoğun dönemlerde sistem kesintisiz çalışması için otomatik güvenli yedek hesaplama kullanır.',
  },
  {
    q: 'Verilerim diğer işletmelerle karışır mı? KVKK uyumlu mu?',
    a: 'Kesinlikle karışmaz. Her işletme tamamen izole ve şifreli kendi hesap alanında çalışır. Satış, maliyet ve tedarikçi bilgileriniz yalnızca size aittir ve başka hiçbir işletmeyle paylaşılmaz.',
  },
  {
    q: 'Hangi dosya formatlarını ve satış kanallarını destekliyorsunuz?',
    a: 'Hazır Türkçe Excel / CSV şablonuyla mevcut ürün ve satış listenizi dakikalar içinde yükleyebilirsiniz. E-ticaret paketlerinde Trendyol, Hepsiburada, Amazon ve Shopify bağlantıları desteklenir.',
  },
  {
    q: 'Dropshipping ve E-Ticaret için neden ayrı modüller var?',
    a: 'Stoksuz satışta (dropshipping) en büyük risk tedarikçi fiyat artışı, stok bitmesi ve yüksek iade kesintileridir. Stoklu e-ticarette ise beden/renk dengesi ve aşırı satış önleme öne çıkar. Her model için yalnızca işinize yarayan ekranlar açılır.',
  },
];

export function LandingPage({
  theme,
  onToggleTheme,
  onNavigateAuth,
  onLaunchDemo,
}: LandingPageProps) {
  const [heroDecisions, setHeroDecisions] = useState<HeroDecisionRow[]>(INITIAL_HERO_DECISIONS);
  const [selectedSegment, setSelectedSegment] = useState<BusinessSegment>('dropshipping');
  const [showcaseTab, setShowcaseTab] = useState<'map' | 'forecast' | 'whatif'>('map');
  const [whatIfDemandPct, setWhatIfDemandPct] = useState(20);
  const [whatIfLeadDays, setWhatIfLeadDays] = useState(2);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  const handleHeroDecision = (id: string, status: 'approved' | 'snoozed') => {
    setHeroDecisions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const activeSegmentConfig = SEGMENT_CONFIG[selectedSegment];
  const simulatedReorderQty = Math.round(180 * (1 + whatIfDemandPct / 100) + whatIfLeadDays * 14);
  const simulatedCoverDays = Math.max(
    2,
    Math.round(18 / (1 + whatIfDemandPct / 100) - whatIfLeadDays * 0.7)
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* 1. Header Navigation with Theme Icon next to "Ücretsiz Dene" */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <a href="#top" aria-label="CC Akıllı Stok Ana Sayfa" className="shrink-0">
            <BrandLogo />
          </a>

          <nav
            aria-label="Ana menü"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#cozumler"
              className="hover:text-[#165DFF] dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
            >
              Çözümler
            </a>
            <a
              href="#nasil-calisir"
              className="hover:text-[#165DFF] dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
            >
              Nasıl Çalışır
            </a>
            <a
              href="#fiyatlar"
              className="hover:text-[#165DFF] dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
            >
              Fiyatlar
            </a>
            <a
              href="#sss"
              className="hover:text-[#165DFF] dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
            >
              SSS
            </a>
            <button
              type="button"
              onClick={() => onNavigateAuth('login')}
              className="hover:text-[#165DFF] dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Giriş Yap
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateAuth('register')}
              className="px-4 py-2 rounded-xl bg-[#165DFF] text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ücretsiz Dene
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'}
              title={theme === 'light' ? 'Koyu tema' : 'Açık tema'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* 2. Hero Section (White background) */}
        <section className="bg-white dark:bg-slate-900">
          <div className="max-w-6xl mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Copy */}
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-[#165DFF] dark:text-blue-400">
                  Akıllı Stok &amp; Nakit Akışı Yönetimi
                </p>

                <h1 className="mt-3 text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                  Doğru ürünü doğru zamanda al, zararı önle
                </h1>

                <p className="mt-5 text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                  Karmaşık tablolarla uğraşmayın. Her sabah hangi ürünü sipariş edeceğinizi, ne kadar alacağınızı, fireyi nasıl düşüreceğinizi ve nakit akışınızı nasıl koruyacağınızı net bir liste halinde görün.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setDemoModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#165DFF] text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Demo Dene</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#fiyatlar"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    Fiyatları Gör
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('login')}
                    className="md:hidden inline-flex items-center px-3 py-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Giriş Yap
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                      -%34
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Yok satma kaybı
                    </p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                      ₺1,4M+
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Korunan nakit akışı
                    </p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                      3 Dk
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      İlk sipariş önerisi
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Showcase: Decision Box Mockup */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 p-5 sm:p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-700/80">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        Karar Kutusu — Bugünün Aksiyonları
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Akıllı Öneri Listesi · Her kararın net gerekçesiyle
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDemoModalOpen(true)}
                      className="text-xs font-semibold text-[#165DFF] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Canlı Panelde Aç →
                    </button>
                  </div>

                  {/* Top 3 KPI Summary */}
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-white dark:bg-slate-900 p-3.5 border border-slate-200/80 dark:border-slate-700/70">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Beklenen Katkı
                      </p>
                      <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                        <span className="text-base sm:text-xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                          ₺92.100
                        </span>
                        <span className="text-[11px] font-semibold text-[#165DFF] dark:text-blue-400 font-mono-num">
                          ↑ %17
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white dark:bg-slate-900 p-3.5 border border-slate-200/80 dark:border-slate-700/70">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Kritik Ürün
                      </p>
                      <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                        <span className="text-base sm:text-xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                          18
                        </span>
                        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 font-mono-num">
                          3 gün altı
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl bg-white dark:bg-slate-900 p-3.5 border border-slate-200/80 dark:border-slate-700/70">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Tahmin İsabeti
                      </p>
                      <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                        <span className="text-base sm:text-xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                          %91,3
                        </span>
                        <span className="text-[11px] font-semibold text-[#0F766E] dark:text-teal-400">
                          Yüksek güven
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actionable Decision Rows */}
                  <div className="mt-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-700/70 px-4 divide-y divide-slate-100 dark:divide-slate-800">
                    {heroDecisions.map((item) => {
                      const actionColor =
                        item.actionTone === 'primary'
                          ? 'text-[#165DFF] dark:text-blue-400'
                          : item.actionTone === 'teal'
                            ? 'text-[#0F766E] dark:text-teal-400'
                            : 'text-amber-600 dark:text-amber-400';

                      return (
                        <div
                          key={item.id}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-xs font-bold ${actionColor}`}>
                                {item.action}
                              </span>
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                                ·
                              </span>
                              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {item.productName}
                              </span>
                              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                                ({item.quantityLabel})
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              Gerekçe: {item.reasons.join(' · ')}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 font-mono-num mr-1">
                              +{formatTl(item.expectedImpactTl)}
                            </span>
                            {item.status === 'pending' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleHeroDecision(item.id, 'approved')}
                                  className="px-3 py-1.5 rounded-lg bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                                >
                                  Onayla
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleHeroDecision(item.id, 'snoozed')}
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                >
                                  Ertele
                                </button>
                              </>
                            ) : (
                              <span className="text-xs font-semibold text-[#0F766E] dark:text-teal-400">
                                {item.status === 'approved' ? 'Onaylandı' : 'Ertelendi'}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Upgraded Interactive High-Contrast TL Bar Chart */}
                  <div className="mt-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Tahmin Edilen Satış vs Bağlı Stok Maliyeti
                      </span>
                      <div className="flex items-center gap-4 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#165DFF]" aria-hidden="true" />
                          <span>Satış (₺)</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" aria-hidden="true" />
                          <span>Stok Maliyeti (₺)</span>
                        </span>
                      </div>
                    </div>
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={HERO_CHART_DATA}
                          barGap={5}
                          margin={{ top: 6, right: 6, left: -8, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke={theme === 'dark' ? '#334155' : '#E2E8F0'}
                          />
                          <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fontSize: 12,
                              fontWeight: 500,
                              fill: theme === 'dark' ? '#94A3B8' : '#475569',
                            }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fontSize: 11,
                              fill: theme === 'dark' ? '#94A3B8' : '#64748B',
                            }}
                            tickFormatter={(val: number) => `₺${Math.round(val / 1000)}b`}
                          />
                          <Tooltip
                            cursor={{
                              fill: theme === 'dark' ? 'rgba(59,130,246,0.12)' : 'rgba(22,93,255,0.08)',
                              radius: 8,
                            }}
                            content={<HeroChartTooltip />}
                          />
                          <Bar
                            dataKey="satis"
                            name="Tahmin Edilen Satış"
                            fill="#165DFF"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={24}
                          />
                          <Bar
                            dataKey="maliyet"
                            name="Bağlı Stok Maliyeti"
                            fill="#F59E0B"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={24}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Çözümler — 5 Separate Business Segment Tabs (#F8FAFC) */}
        <section
          id="cozumler"
          className="py-16 lg:py-24 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120]"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#165DFF] dark:text-blue-400">
                5 Farklı İş Modeli, 5 Özel Panel
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                İşletme Tipinizi Seçin, Size Özel Modülleri Görün
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
                Stoksuz satıştan çok şubeli zincire kadar her işletmenin derdi farklıdır. Ekranınız yalnızca sizin işinizi kolaylaştıran araçlarla açılır.
              </p>
            </div>

            {/* 5 Segment Tabs */}
            <div className="mt-8 overflow-x-auto pb-1 -mx-6 px-6 lg:mx-0 lg:px-0">
              <div
                role="tablist"
                aria-label="İşletme tipi çözümleri sekmeleri"
                className="inline-flex min-w-max items-center gap-1 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
              >
                {BUSINESS_SEGMENTS.map((segmentId) => {
                  const cfg = SEGMENT_CONFIG[segmentId];
                  const active = selectedSegment === segmentId;
                  return (
                    <button
                      key={segmentId}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedSegment(segmentId)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-[#165DFF] dark:text-blue-400 shadow-sm font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {cfg.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Segment Panel Summary */}
            <div className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-8">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold text-[#0F766E] dark:text-teal-400">
                    {activeSegmentConfig.outcomeMetric} · {activeSegmentConfig.outcomeNote}
                  </p>
                  <h3 className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {activeSegmentConfig.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {activeSegmentConfig.subtitle}
                  </p>
                  <ul className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {activeSegmentConfig.keyBenefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-teal-400 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLaunchDemo(selectedSegment)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#165DFF] text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{activeSegmentConfig.shortLabel} Demosunu Aç</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#fiyatlar"
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    Paket Fiyatlarını Gör
                  </a>
                </div>
              </div>

              {/* 6 Tailored Modules Grid */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeSegmentConfig.modules.map((mod, idx) => (
                  <div
                    key={mod.title}
                    className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono-num text-slate-400">0{idx + 1}.</span>
                        <span className="font-semibold text-[#165DFF] dark:text-blue-400">
                          {mod.metricBadge}
                        </span>
                      </div>
                      <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                        {mod.title}
                      </h4>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {mod.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Nasıl Çalışır? (White background, plain outcome-focused copy) */}
        <section
          id="nasil-calisir"
          className="py-16 lg:py-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0F766E] dark:text-teal-400">
                Nasıl Çalışır?
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Zararı Önleyip Nakit Akışını Korumanın 3 Sade Adımı
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01. Doğru Ürünü Doğru Zamanda Al',
                  desc: 'Mevcut ürün ve satış listenizi hazır Excel / CSV şablonuyla yükleyin ya da satış kanalınızı bağlayın. Dağınık listeler dakikalar içinde düzenli hale gelir.',
                  techNote: 'Trendyol, Hepsiburada, Amazon, Shopify ve Excel/CSV desteklenir.',
                },
                {
                  step: '02. Zararı Önle, Fireyi Düşür',
                  desc: 'Sistem geçmiş satışlarınızı, hafta sonu yoğunluğunu ve kampanya dönemlerini tarar. Bitmek üzere olan, bozulmaya yaklaşan veya kâr ettirmeyen ürünleri önceden yakalar.',
                  techNote: 'Alt yapı notu: Zaman serisi ve makine öğrenmesi modelleri (XGBoost, SARIMA) birlikte çalışır.',
                },
                {
                  step: '03. Nakit Akışını Koru',
                  desc: 'Her sabah karşınıza net bir aksiyon listesi çıkar: hangi ürünü almalı, hangisini diğer şubeye kaydırmalı veya hangisinde indirim yapmalısınız. Tek tıkla onaylayın.',
                  techNote: 'Alt yapı notu: Her karar tahmini TL etkisi ve açıklanabilir etken analizi (SHAP) ile sunulur.',
                },
              ].map((block) => (
                <div
                  key={block.step}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 p-6 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {block.step}
                    </h3>
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {block.desc}
                    </p>
                  </div>
                  <p className="mt-5 pt-3 border-t border-slate-200/80 dark:border-slate-700/70 text-[11px] text-slate-500 dark:text-slate-400">
                    {block.techNote}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Özellik Vitrini (#F8FAFC) */}
        <section className="py-16 lg:py-24 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-sm font-semibold text-[#165DFF] dark:text-blue-400">
                  Özellik Vitrini
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Harita, Tahmin ve Senaryo Simülatörü Tek Yerde
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start overflow-x-auto max-w-full">
                {[
                  { id: 'map', label: 'Depo Haritası', icon: MapPin },
                  { id: 'forecast', label: 'Talep Tahmini', icon: TrendingUp },
                  { id: 'whatif', label: 'Senaryo Simülatörü', icon: SlidersHorizontal },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = showcaseTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setShowcaseTab(tab.id as 'map' | 'forecast' | 'whatif')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-8">
              {showcaseTab === 'map' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-5">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                      Şube ve Depo Doluluk Sağlığı
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Birden fazla deponuz veya şubeniz varsa stok fazlasını ve eksik kalan ürünleri tek bakışta görün. Gereksiz alım yapmak yerine nakliye maliyeti en düşük transfer önerisini onaylayın.
                    </p>
                  </div>
                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { name: 'İstanbul Tuzla Merkez', detail: '1.240 Ürün', pct: 86, status: 'Sağlıklı' },
                      { name: 'Ankara Yenimahalle Şube', detail: '890 Ürün', pct: 28, status: 'Kritik Açık' },
                      { name: 'İzmir Kemalpaşa Depo', detail: '940 Ürün', pct: 94, status: 'Fazla Stok' },
                      { name: 'Bursa Nilüfer Şube', detail: '620 Ürün', pct: 64, status: 'Dengeli' },
                    ].map((wh) => {
                      const totalSegments = 16;
                      const filled = Math.round((wh.pct / 100) * totalSegments);
                      return (
                        <div
                          key={wh.name}
                          className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                              {wh.name}
                            </p>
                            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 font-mono-num">
                              %{wh.pct}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {wh.detail} · {wh.status}
                          </p>
                          <div className="mt-3 flex items-center gap-1" aria-hidden="true">
                            {Array.from({ length: totalSegments }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`h-4 flex-1 rounded-[3px] ${
                                  idx < filled
                                    ? wh.pct < 35
                                      ? 'bg-red-500'
                                      : 'bg-amber-500'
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
              )}

              {showcaseTab === 'forecast' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-5">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                      Ne Satacağınızı Önceden Bilin, Fazla Stok Tutmayın
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Sistem birden fazla tahmin yöntemini sizin geçmiş satışlarınızla yarıştırır ve en isabetli sonucu seçer. Böylece hem yok satma kaybını önler hem de nakdinizi rafta bekletmezsiniz.
                    </p>
                  </div>
                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { model: 'Karma Model (Seçilen)', acc: '%92,2', note: 'XGBoost · Kampanya & tatil etkili' },
                      { model: 'Mevsimsel Model', acc: '%89,8', note: 'SARIMA · Haftalık & aylık döngü' },
                      { model: 'Hareketli Ort. Yedeği', acc: '%85,1', note: 'Hızlı güvenli başlangıç modu' },
                    ].map((m) => (
                      <div
                        key={m.model}
                        className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4"
                      >
                        <p className="text-xs font-semibold text-[#165DFF] dark:text-blue-400">
                          {m.model}
                        </p>
                        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                          {m.acc}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Tahmin doğruluk oranı
                        </p>
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                          {m.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showcaseTab === 'whatif' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-5">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                      Karar Vermeden Önce Senaryoyu Test Edin
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      İndirim kampanyası yaparsanız veya tedarikçiniz birkaç gün gecikirse kaç adet ek siparişe ihtiyacınız olacağını kaydırıcılarla anında görün.
                    </p>
                  </div>
                  <div className="lg:col-span-7 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-5 space-y-5">
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1.5">
                        <label htmlFor="whatif-demand">Satış Talebi Değişimi</label>
                        <span className="font-mono-num text-[#165DFF] dark:text-blue-400">
                          {whatIfDemandPct >= 0 ? `+${whatIfDemandPct}%` : `${whatIfDemandPct}%`}
                        </span>
                      </div>
                      <input
                        id="whatif-demand"
                        type="range"
                        min={-30}
                        max={80}
                        step={5}
                        value={whatIfDemandPct}
                        onChange={(e) => setWhatIfDemandPct(Number(e.target.value))}
                        className="w-full accent-[#165DFF]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1.5">
                        <label htmlFor="whatif-lead">Tedarikçi Gecikmesi (+Gün)</label>
                        <span className="font-mono-num text-amber-600 dark:text-amber-400">
                          +{whatIfLeadDays} gün
                        </span>
                      </div>
                      <input
                        id="whatif-lead"
                        type="range"
                        min={0}
                        max={10}
                        step={1}
                        value={whatIfLeadDays}
                        onChange={(e) => setWhatIfLeadDays(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Önerilen Sipariş Adedi</p>
                        <p className="text-xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                          {simulatedReorderQty} Adet
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Mevcut Stoğun Yetme Süresi</p>
                        <p className="text-xl font-bold text-amber-600 dark:text-amber-400 font-mono-num">
                          {simulatedCoverDays} Gün
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. Pricing Section (White background, synced 5 tabs) */}
        <PricingSection
          activeSegment={selectedSegment}
          onChangeSegment={setSelectedSegment}
          onSelectPlan={(category, plan, cycle) =>
            onNavigateAuth('register', { category, plan, cycle })
          }
        />

        {/* 7. FAQ & Enterprise Security / KVKK Card (#F8FAFC) */}
        <section
          id="sss"
          className="py-16 lg:py-24 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120]"
        >
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Sıkça Sorulan Sorular
              </h2>
              <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                {FAQ_ITEMS.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.q} className="py-4">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100 cursor-pointer"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Enterprise Trust & KVKK Box */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-8 shadow-sm">
                <ShieldCheck className="w-8 h-8 text-[#0F766E] dark:text-teal-400" />
                <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">
                  Veri Güvenliği ve KVKK Uyumu
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Tüm satış, stok ve maliyet kayıtlarınız yalnızca işletmenizin erişebildiği güvenli, şifreli ve izole hesap alanında korunur.
                </p>
                <ul className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-[#165DFF] dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>Uçtan uca 256-bit şifreleme</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-[#165DFF] dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>KVKK uyumlu güvenli sunucu altyapısı</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-[#165DFF] dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>Günlük otomatik veri yedekleme ve izole hesap alanı</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Final CTA (White background) */}
        <section className="py-16 lg:py-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
              Stok kararlarınızı tahmine değil veriye dayandırın
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
              Kredi kartı gerekmeden işletme tipinizi seçin, örnek verilerle panelinizi hemen deneyin.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#165DFF] text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <span>Hemen Demo ile Dene</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateAuth('register')}
                className="inline-flex items-center px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Ücretsiz Hesap Oluştur
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer (#F8FAFC) */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 bg-[#F8FAFC] dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span>© 2026 CC Akıllı Stok. Tüm hakları saklıdır.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#cozumler" className="hover:text-slate-900 dark:hover:text-slate-200">
              Çözümler
            </a>
            <a href="#fiyatlar" className="hover:text-slate-900 dark:hover:text-slate-200">
              Fiyatlar
            </a>
            <a href="#sss" className="hover:text-slate-900 dark:hover:text-slate-200">
              KVKK &amp; Güvenlik
            </a>
          </div>
        </div>
      </footer>

      {/* 5-Segment Demo Selector Modal */}
      <DemoSelectorModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        onSelectSegment={(segment) => {
          setDemoModalOpen(false);
          onLaunchDemo(segment);
        }}
      />
      {/* Floating AI Assistant on Landing Page */}
      <AiStockAssistantWidget
        mode="landing"
        onOpenDemo={() => setDemoModalOpen(true)}
      />
    </div>
  );
}

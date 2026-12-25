import React, { useEffect, useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { calculatePlanPrice, PRICING_CONFIG } from '../config/pricing';
import { BUSINESS_SEGMENTS, SEGMENT_CONFIG } from '../config/segments';
import type {
  BillingCycle,
  BusinessSegment,
  CustomerCategory,
  PlanTier,
} from '../types/domain';

interface PricingSectionProps {
  onSelectPlan: (category: CustomerCategory, plan: PlanTier, cycle: BillingCycle) => void;
  activeSegment?: BusinessSegment;
  onChangeSegment?: (segment: BusinessSegment) => void;
}

export function PricingSection({
  onSelectPlan,
  activeSegment,
  onChangeSegment,
}: PricingSectionProps) {
  const [selectedTab, setSelectedTab] = useState<BusinessSegment>(
    activeSegment || 'dropshipping'
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('yillik');
  const [quoteRequestedPlan, setQuoteRequestedPlan] = useState<string | null>(null);

  useEffect(() => {
    if (activeSegment) {
      setSelectedTab(activeSegment);
      setQuoteRequestedPlan(null);
    }
  }, [activeSegment]);

  const activeConfig = PRICING_CONFIG[selectedTab];
  const activeSegmentMeta = SEGMENT_CONFIG[selectedTab];

  const handleTabSelect = (segment: BusinessSegment) => {
    setSelectedTab(segment);
    setQuoteRequestedPlan(null);
    onChangeSegment?.(segment);
  };

  const handlePlanClick = (tier: PlanTier, planName: string) => {
    if (tier === 'kurumsal') {
      setQuoteRequestedPlan(`${activeConfig.title} - ${planName}`);
      return;
    }
    onSelectPlan(activeSegmentMeta.mappedCategory, tier, billingCycle);
  };

  return (
    <section
      id="fiyatlar"
      className="py-20 lg:py-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#165DFF] dark:text-blue-400">
              Şeffaf Fiyatlandırma
            </p>
            <h2 className="mt-2 text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
              İşletme Tipinize Özel Esnek Paketler
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              İş modelinizi seçin; yalnızca işinizi büyüten ve maliyetinizi düşüren özellikler kadar ödeyin.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start lg:self-auto">
            <div
              role="group"
              aria-label="Faturalama dönemi"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
            >
              <button
                type="button"
                onClick={() => setBillingCycle('aylik')}
                className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  billingCycle === 'aylik'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Aylık
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yillik')}
                className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  billingCycle === 'yillik'
                    ? 'bg-[#165DFF] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Yıllık (%20 İndirim)
              </button>
            </div>
          </div>
        </div>

        {/* 5 Separate Business Segment Tabs */}
        <div className="mt-8 overflow-x-auto pb-1 -mx-6 px-6 lg:mx-0 lg:px-0">
          <div
            role="tablist"
            aria-label="İşletme tipi fiyat sekmeleri"
            className="inline-flex min-w-max items-center gap-1 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
          >
            {BUSINESS_SEGMENTS.map((segmentId) => {
              const cfg = SEGMENT_CONFIG[segmentId];
              const active = selectedTab === segmentId;
              return (
                <button
                  key={segmentId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabSelect(segmentId)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {cfg.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {activeConfig.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {activeConfig.subtitle}
          </p>
        </div>

        {/* 3 Plan Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {activeConfig.plans.map((plan) => {
            const price = calculatePlanPrice(plan.monthlyPriceTl, billingCycle);
            const isPopular = Boolean(plan.isPopular);
            return (
              <div
                key={plan.tier}
                className={`flex flex-col justify-between rounded-2xl p-6 transition-colors ${
                  isPopular
                    ? 'bg-[#F8FAFC] dark:bg-slate-800/70 border-2 border-[#165DFF] dark:border-blue-500 shadow-sm'
                    : 'bg-[#F8FAFC] dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {plan.name}
                    </h4>
                    {isPopular && (
                      <span className="text-xs font-semibold text-[#165DFF] dark:text-blue-400">
                        En Popüler
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {plan.audience}
                  </p>

                  <div className="mt-6 pb-6 border-b border-slate-200/80 dark:border-slate-700/80">
                    {price.monthlyEquivalent !== null ? (
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono-num">
                            ₺{price.monthlyEquivalent.toLocaleString('tr-TR')}
                          </span>
                          <span className="text-sm text-slate-500 dark:text-slate-400">
                            / ay
                          </span>
                        </div>
                        {billingCycle === 'yillik' ? (
                          <p className="mt-1 text-xs text-[#0F766E] dark:text-teal-400 font-medium font-mono-num">
                            Yıllık ₺{price.annualTotal?.toLocaleString('tr-TR')} · ₺{price.savingsTl.toLocaleString('tr-TR')} tasarruf
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Yıllık ödemede %20 indirim uygulanır
                          </p>
                        )}
                      </div>
                    ) : (
                      <div>
                        <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                          Teklif Alın
                        </span>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Kurumunuza özel fiyatlandırma ve öncelikli destek
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Concrete Limits */}
                  <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>{plan.limits.warehouses}</span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span>{plan.limits.products}</span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span>{plan.limits.users}</span>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {plan.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <Check className="w-4 h-4 text-[#165DFF] dark:text-blue-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handlePlanClick(plan.tier, plan.name)}
                  className={`mt-8 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isPopular
                      ? 'bg-[#165DFF] text-white hover:bg-blue-700'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{plan.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Enterprise Quote Inline Feedback */}
        {quoteRequestedPlan && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Kurumsal Teklif Talebi Hazır: {quoteRequestedPlan}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Kurumsal yetki özelliklerini hemen test etmek için demo veya kayıt ekranından Kurumsal paketi seçebilirsiniz.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onSelectPlan(activeSegmentMeta.mappedCategory, 'kurumsal', billingCycle)
              }
              className="px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kurumsal Demo ile Aç
            </button>
          </div>
        )}

        {/* Comparison Table */}
        <div className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-6 py-4 bg-[#F8FAFC] dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {activeConfig.title} — Paket Özellik Karşılaştırması
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-6">Özellik / Limit</th>
                  <th className="py-3.5 px-6">Başlangıç</th>
                  <th className="py-3.5 px-6 text-[#165DFF] dark:text-blue-400">Büyüme</th>
                  <th className="py-3.5 px-6">Kurumsal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {activeConfig.comparisonRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-6 font-medium text-slate-900 dark:text-slate-100">
                      {row.feature}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 dark:text-slate-300 font-mono-num">
                      {row.baslangic}
                    </td>
                    <td className="py-3.5 px-6 font-medium text-slate-900 dark:text-slate-100 font-mono-num">
                      {row.buyume}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 dark:text-slate-300 font-mono-num">
                      {row.kurumsal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}


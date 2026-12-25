import React, { useMemo, useState } from 'react';
import { CalendarRange, Plus } from 'lucide-react';
import {
  formatEcomTl,
  INITIAL_CAMPAIGN_PRESETS,
  type EcomCampaignPreset,
} from '../../data/ecommerceData';

const PRODUCT_OPTIONS = [
  { id: 'elbise', label: 'Keten Midi Elbise (Elbise)', stock: 120, dailyBase: 7, unitPrice: 1190, unitCost: 480, commissionPct: 21.5, shippingPerOrder: 68 },
  { id: 'tisort', label: 'Oversize Pamuk Tişört (Üst Giyim)', stock: 260, dailyBase: 14, unitPrice: 449, unitCost: 165, commissionPct: 20.0, shippingPerOrder: 58 },
  { id: 'sneaker', label: 'Deri Günlük Sneaker (Ayakkabı)', stock: 95, dailyBase: 4.5, unitPrice: 1850, unitCost: 780, commissionPct: 18.0, shippingPerOrder: 74 },
  { id: 'trenckot', label: 'Klasik Trençkot (Dış Giyim)', stock: 80, dailyBase: 3.5, unitPrice: 1990, unitCost: 820, commissionPct: 19.5, shippingPerOrder: 78 },
];

export function EcomCampaignPlannerView() {
  const [presets, setPresets] = useState<EcomCampaignPreset[]>(INITIAL_CAMPAIGN_PRESETS);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(INITIAL_CAMPAIGN_PRESETS[0].id);
  const [productId, setProductId] = useState(PRODUCT_OPTIONS[0].id);
  const [discountPct, setDiscountPct] = useState(25);
  const [adBoostPct, setAdBoostPct] = useState(60);
  const [demandMult, setDemandMult] = useState(3.2);
  const [campaignDays] = useState(7);

  const applyPreset = (p: EcomCampaignPreset) => {
    setSelectedPresetId(p.id);
    setDiscountPct(p.discountPct);
    setAdBoostPct(p.adBoostPct);
    setDemandMult(p.demandMult);
  };

  const handleAddNewCampaign = () => {
    const newPreset: EcomCampaignPreset = {
      id: `cmp-custom-${Date.now()}`,
      title: `Özel Senaryo #${presets.length + 1}`,
      dateRange: '7 Günlük Plan',
      discountPct,
      adBoostPct,
      demandMult,
    };
    setPresets((prev) => [...prev, newPreset]);
    setSelectedPresetId(newPreset.id);
  };

  const product = PRODUCT_OPTIONS.find((p) => p.id === productId) || PRODUCT_OPTIONS[0];

  const sim = useMemo(() => {
    const projectedSales = Math.round(product.dailyBase * demandMult * campaignDays);
    const soldQty = Math.min(product.stock, projectedSales);
    const remainingStock = Math.max(0, product.stock - soldQty);
    const remainingDays = Number((remainingStock / Math.max(0.5, product.dailyBase)).toFixed(1));
    const discountedPrice = product.unitPrice * (1 - discountPct / 100);
    const grossRevenue = soldQty * discountedPrice;
    const totalCommission = grossRevenue * (product.commissionPct / 100);
    const totalShipping = soldQty * product.shippingPerOrder;
    const totalAdCost = Math.round((soldQty * 45) * (1 + adBoostPct / 100));
    const totalCostOfGoods = soldQty * product.unitCost;
    const netProfit = grossRevenue - totalCommission - totalShipping - totalAdCost - totalCostOfGoods;

    return {
      projectedSales,
      soldQty,
      remainingStock,
      remainingDays,
      totalCommissionPlusShipping: totalCommission + totalShipping,
      totalAdCost,
      netProfit,
    };
  }, [product, discountPct, adBoostPct, demandMult, campaignDays]);

  return (
    <div className="space-y-6">
      {/* Upcoming Campaign Cards */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Yaklaşan Kampanya Dönemleri
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bir döneme tıklayarak simülatör değerlerini otomatik doldurun.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddNewCampaign}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Kampanya Simüle Et</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {presets.map((p) => {
          const active = p.id === selectedPresetId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`text-left rounded-2xl p-5 border transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-50/60 dark:bg-blue-950/30 border-[#165DFF] dark:border-blue-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#165DFF] dark:text-blue-400">
                  <CalendarRange className="w-3.5 h-3.5" />
                  {p.dateRange}
                </span>
                <span className="font-mono-num font-bold text-slate-600 dark:text-slate-300">
                  {p.demandMult}x talep
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100">
                {p.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                İndirim %{p.discountPct} · Reklam +%{p.adBoostPct}
              </p>
            </button>
          );
        })}
      </div>

      {/* Interactive Simulator */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Kampanya Kârlılık &amp; Stok Simülatörü (7 Günlük)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              İndirim, reklam artışı ve talep çarpanı değiştikçe net kâr ve kalan stok günü canlı hesaplanır.
            </p>
          </div>
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            aria-label="Kampanya ürünü seç"
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-medium"
          >
            {PRODUCT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="cmp-discount">İndirim Oranı (%)</label>
                <span className="font-mono-num text-[#165DFF] dark:text-blue-400">%{discountPct}</span>
              </div>
              <input
                id="cmp-discount"
                type="range"
                min={0}
                max={50}
                step={5}
                value={discountPct}
                onChange={(e) => setDiscountPct(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none bg-slate-200 dark:bg-slate-700 accent-[#165DFF] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="cmp-ad">Reklam Bütçesi Artışı (%)</label>
                <span className="font-mono-num text-amber-600 dark:text-amber-400">+%{adBoostPct}</span>
              </div>
              <input
                id="cmp-ad"
                type="range"
                min={0}
                max={150}
                step={10}
                value={adBoostPct}
                onChange={(e) => setAdBoostPct(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none bg-slate-200 dark:bg-slate-700 accent-[#D97706] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <label htmlFor="cmp-mult">Beklenen Talep Çarpanı</label>
                <span className="font-mono-num text-[#0F766E] dark:text-teal-400">{demandMult.toFixed(1)}x</span>
              </div>
              <input
                id="cmp-mult"
                type="range"
                min={1}
                max={5}
                step={0.2}
                value={demandMult}
                onChange={(e) => setDemandMult(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none bg-slate-200 dark:bg-slate-700 accent-[#0F766E] cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Kampanya Sonu Kalan Stok</p>
              <p
                className={`mt-1.5 text-2xl font-bold font-mono-num ${
                  sim.remainingDays < 3 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {sim.remainingDays} gün
              </p>
              <p className="text-[11px] text-slate-500 mt-1 font-mono-num">
                {sim.remainingStock} adet kalır
              </p>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Komisyon + Kargo Maliyeti</p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                {formatEcomTl(sim.totalCommissionPlusShipping)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1 font-mono-num">
                Reklam: {formatEcomTl(sim.totalAdCost)}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Tahmini Net Kâr</p>
              <p
                className={`mt-1.5 text-2xl font-bold font-mono-num ${
                  sim.netProfit >= 0 ? 'text-[#0F766E] dark:text-teal-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {formatEcomTl(sim.netProfit)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1 font-mono-num">
                {sim.soldQty} adet satış üzerinden
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

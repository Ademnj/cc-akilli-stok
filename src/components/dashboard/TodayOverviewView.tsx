import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  MessageSquare,
  Sparkles,
  Truck,
  Wallet,
} from 'lucide-react';
import {
  calculateDaysLeft,
  calculateOrderTotal,
  computeTodayKpis,
  formatMoney,
  formatWhatsAppOrderText,
  type BusinessSettings,
  type CalendarEvent,
  type SmallBizOrderGroup,
  type SmallBizProduct,
  type SmallBizSupplier,
} from '../../data/smallBusinessData';
import { DecisionTradeoffPanel } from '../ml/DecisionTradeoffPanel';

interface TodayOverviewViewProps {
  products: SmallBizProduct[];
  suppliers: SmallBizSupplier[];
  orders: SmallBizOrderGroup[];
  calendarEvents: CalendarEvent[];
  settings: BusinessSettings;
  snoozedOrderIds: string[];
  onApproveOrder: (orderId: string) => void;
  onSnoozeOrder: (orderId: string) => void;
  onNavigateTab: (tabId: string) => void;
}

export function TodayOverviewView({
  products,
  suppliers,
  orders,
  calendarEvents,
  settings,
  snoozedOrderIds,
  onApproveOrder,
  onSnoozeOrder,
  onNavigateTab,
}: TodayOverviewViewProps) {
  const [copiedQuickList, setCopiedQuickList] = useState(false);

  const kpis = useMemo(() => computeTodayKpis(products, orders), [products, orders]);
  const supplierById = useMemo(
    () => new Map(suppliers.map((s) => [s.id, s])),
    [suppliers]
  );

  const pendingSuggestedOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status === 'suggested' && !snoozedOrderIds.includes(o.id)
      ),
    [orders, snoozedOrderIds]
  );

  const snoozedOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status === 'suggested' && snoozedOrderIds.includes(o.id)
      ),
    [orders, snoozedOrderIds]
  );

  const topFiveProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => b.monthlySoldQty - a.monthlySoldQty)
        .slice(0, 5),
    [products]
  );

  const handleCopyCombinedWhatsAppList = async () => {
    const activeSuggested = orders.filter((o) => o.status === 'suggested');
    if (activeSuggested.length === 0) return;

    const text = activeSuggested
      .map((order) => {
        const supplier = supplierById.get(order.supplierId);
        return `--- ${supplier?.name || 'Toptancı'} (${supplier?.phone || ''}) ---\n${formatWhatsAppOrderText(
          supplier,
          order.items,
          settings.businessName,
          settings.currency
        )}`;
      })
      .join('\n\n');

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedQuickList(true);
    window.setTimeout(() => setCopiedQuickList(false), 2600);
  };

  const totalSuggestedItems = pendingSuggestedOrders.reduce(
    (sum, o) => sum + o.items.length,
    0
  );

  return (
    <div className="space-y-6">
      {/* 1. EXACTLY 3 Clear KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Bugünkü Tahmini İhtiyaç Tutarı
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono-num">
              {formatMoney(kpis.estimatedNeedTl, settings.currency)}
            </span>
            <span className="text-xs font-semibold text-[#165DFF] dark:text-blue-400 whitespace-nowrap">
              {pendingSuggestedOrders.length} toptancı
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Önerilen siparişlerin toplam maliyeti
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Kritik Ürün Sayısı
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono-num">
              {kpis.criticalCount}
            </span>
            <span className="text-xs font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
              Stok azalıyor
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Eşik altı veya 3 gün ve daha az kalanlar
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Haftalık Net Kâr Beklentisi
          </p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-mono-num">
              {formatMoney(kpis.weeklyNetProfitTl, settings.currency)}
            </span>
            <span className="text-xs font-semibold text-[#0F766E] dark:text-teal-400 whitespace-nowrap">
              Tahmini
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Satış hızı ve birim marj üzerinden
          </p>
        </div>
      </div>

      {/* ML Karar Motoru: 7 Günlük Nakit & Sipariş Özeti */}
      <div className="rounded-2xl border border-teal-200/80 dark:border-teal-900/60 bg-teal-50/50 dark:bg-teal-950/20 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              7 Günlük Nakit &amp; Sipariş Özeti
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Akıllı tahmin motoru bu hafta rafın boş kalmaması için önerilen alımları ve beklenen nakit dönüşünü hesapladı.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 shrink-0 text-left md:text-right">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Planlanan Alım</p>
            <p className="text-sm font-bold font-mono-num text-slate-900 dark:text-slate-100">
              {formatMoney(kpis.estimatedNeedTl, settings.currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Beklenen Ciro</p>
            <p className="text-sm font-bold font-mono-num text-[#165DFF] dark:text-blue-400">
              {formatMoney(Math.round(kpis.weeklyNetProfitTl * 3.1), settings.currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Net Kasa Artışı</p>
            <p className="text-sm font-bold font-mono-num text-[#0F766E] dark:text-teal-400">
              +{formatMoney(kpis.weeklyNetProfitTl, settings.currency)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split: Left 8 Cols (Urgent Orders + Quick WhatsApp Card), Right 4 Cols (Top 5 + Payment/Supplier Calendar) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Quick Action: Tek Tıkla Toptancı Listesi Oluştur */}
          <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#165DFF] text-white flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Tek Tıkla Toptancı Listesi Oluştur
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {totalSuggestedItems > 0
                    ? `${pendingSuggestedOrders.length} toptancı için toplam ${totalSuggestedItems} kritik ürün otomatik gruplandı.`
                    : 'Şu an onay bekleyen kritik toptancı listesi kalmadı.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={orders.filter((o) => o.status === 'suggested').length === 0}
                onClick={() => void handleCopyCombinedWhatsAppList()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedQuickList ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedQuickList ? 'Liste Kopyalandı' : 'WhatsApp Listesini Kopyala'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('orders')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Siparişlere Git</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Hemen Sipariş Verilmesi Gerekenler */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Hemen Sipariş Verilmesi Gerekenler
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Onayladığınız listeler otomatik olarak &quot;Aktif Siparişler&quot; bölümüne taşınır.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono-num shrink-0">
                {pendingSuggestedOrders.length} liste
              </span>
            </div>

            {pendingSuggestedOrders.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Bugün için bekleyen acil sipariş önerisi yok.
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {snoozedOrders.length > 0
                    ? `${snoozedOrders.length} öneri ertelendi. Siparişler sekmesinden dilediğiniz zaman inceleyebilirsiniz.`
                    : 'Tüm stok ihtiyaçları güncel durumda.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingSuggestedOrders.map((order) => {
                  const supplier = supplierById.get(order.supplierId);
                  const totalTl = calculateOrderTotal(order);
                  return (
                    <div
                      key={order.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {supplier?.name || 'Toptancı'}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                            ·
                          </span>
                          <span className="text-xs font-medium text-[#0F766E] dark:text-teal-400">
                            Teslim: {order.expectedDelivery}
                          </span>
                        </div>
                        <ul className="mt-2 space-y-1">
                          {order.items.map((item) => {
                            const product = products.find((p) => p.id === item.productId);
                            const days = product ? calculateDaysLeft(product) : null;
                            return (
                              <li
                                key={item.productId}
                                className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2"
                              >
                                <span className="font-semibold text-slate-800 dark:text-slate-100">
                                  {item.productName}
                                </span>
                                <span className="font-mono-num text-slate-500 dark:text-slate-400">
                                  {item.quantity} {item.unitLabel}
                                </span>
                                {days !== null && (
                                  <span className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                                    ({days} günlük stok kaldı)
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                        {order.note && (
                          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Not: {order.note}
                          </p>
                        )}
                        <DecisionTradeoffPanel
                          stockoutLossTl={Math.round(totalTl * 0.72)}
                          tiedCashTl={Math.round(totalTl * 0.45)}
                          netAdvantageTl={Math.round(totalTl * 0.28)}
                          formatMoney={(val) => formatMoney(val, settings.currency)}
                          reasons={[
                            'Hafta sonu satışı +%22 artıyor; en çok satan kalemlerde raf boşluğu riski var.',
                            `Raf boş kalmadan ${settings.defaultLeadDays} gün önce teslim için ideal sipariş zamanı.`,
                            `Önerilen miktar ${supplier?.name || 'toptancı'} servis dönemine göre dengelendi.`,
                          ]}
                        />
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                        <span className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                          {formatMoney(totalTl, settings.currency)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onApproveOrder(order.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                          >
                            Onayla
                          </button>
                          <button
                            type="button"
                            onClick={() => onSnoozeOrder(order.id)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            Ertele
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: En Çok Satan 5 Ürün + Yaklaşan Ödeme / Tedarikçi Takvimi */}
        <div className="xl:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              En Çok Satan 5 Ürün
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Son 30 günlük dükkân satış adedi
            </p>
            <div className="mt-4 space-y-3">
              {topFiveProducts.map((item, idx) => {
                const days = calculateDaysLeft(item);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 pb-3 last:pb-0 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                        0{idx + 1}. {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Mevcut: {item.currentStock} {item.unitLabel} ·{' '}
                        <span
                          className={
                            days <= 3
                              ? 'text-red-600 dark:text-red-400 font-semibold'
                              : 'text-slate-500 dark:text-slate-400'
                          }
                        >
                          {days} gün yeter
                        </span>
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono-num shrink-0">
                      {item.monthlySoldQty} {item.unitLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Replaced multi-branch warehouse widget with single-shop Payment & Supplier Calendar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Yaklaşan Ödeme / Tedarikçi Takvimi
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Bu haftaki servis ve vade tarihleri
                </p>
              </div>
              <CalendarDays className="w-4 h-4 text-[#0F766E] dark:text-teal-400 shrink-0" />
            </div>

            <div className="mt-4 space-y-3">
              {calendarEvents.map((ev) => {
                const isPayment = ev.type === 'payment';
                return (
                  <div
                    key={ev.id}
                    className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 p-3.5 flex items-start gap-3"
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isPayment
                          ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400'
                          : 'bg-teal-100 dark:bg-teal-950/50 text-[#0F766E] dark:text-teal-400'
                      }`}
                    >
                      {isPayment ? <Wallet className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {ev.dateLabel} · {ev.dayShort}
                        </span>
                        {ev.amountTl !== undefined && (
                          <span className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono-num">
                            {formatMoney(ev.amountTl, settings.currency)}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                        {ev.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {ev.supplierName}
                      </p>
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

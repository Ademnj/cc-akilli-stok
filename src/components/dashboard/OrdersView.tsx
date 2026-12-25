import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  PackageCheck,
  Phone,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  calculateOrderTotal,
  formatMoney,
  formatWhatsAppOrderText,
  type BusinessSettings,
  type OrderGroupStatus,
  type SmallBizOrderGroup,
  type SmallBizSupplier,
} from '../../data/smallBusinessData';

interface OrdersViewProps {
  orders: SmallBizOrderGroup[];
  suppliers: SmallBizSupplier[];
  settings: BusinessSettings;
  onApproveOrder: (orderId: string) => void;
  onCompleteOrder: (orderId: string) => void;
}

const ORDER_TABS: Array<{ id: OrderGroupStatus; label: string }> = [
  { id: 'suggested', label: 'Önerilen Toptancı Siparişleri' },
  { id: 'active', label: 'Aktif / Bekleyen Siparişler' },
  { id: 'completed', label: 'Tamamlananlar' },
];

export function OrdersView({
  orders,
  suppliers,
  settings,
  onApproveOrder,
  onCompleteOrder,
}: OrdersViewProps) {
  const [activeTab, setActiveTab] = useState<OrderGroupStatus>('suggested');
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);

  const supplierById = useMemo(
    () => new Map(suppliers.map((s) => [s.id, s])),
    [suppliers]
  );

  const counts = useMemo(
    () => ({
      suggested: orders.filter((o) => o.status === 'suggested').length,
      active: orders.filter((o) => o.status === 'active').length,
      completed: orders.filter((o) => o.status === 'completed').length,
    }),
    [orders]
  );

  const visibleOrders = useMemo(
    () => orders.filter((o) => o.status === activeTab),
    [orders, activeTab]
  );

  const handleCopyWhatsApp = async (order: SmallBizOrderGroup) => {
    const supplier = supplierById.get(order.supplierId);
    const text = formatWhatsAppOrderText(
      supplier,
      order.items,
      settings.businessName,
      settings.currency
    );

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

    setCopiedOrderId(order.id);
    window.setTimeout(() => {
      setCopiedOrderId((prev) => (prev === order.id ? null : prev));
    }, 2400);
  };

  const suggestedTotalTl = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'suggested')
        .reduce((sum, o) => sum + calculateOrderTotal(o), 0),
    [orders]
  );

  return (
    <div className="space-y-5">
      {/* ML 7 Günlük Nakit & Sipariş Özeti */}
      <div className="rounded-2xl border border-teal-200/80 dark:border-teal-900/60 bg-teal-50/50 dark:bg-teal-950/20 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-[#0F766E] dark:text-teal-400 mt-0.5 shrink-0" />
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              7 Günlük Nakit &amp; Sipariş Özeti
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Onay bekleyen önerilerin toplamı ve haftalık kasa planı aşağıdadır.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-5 shrink-0">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Önerilen Toplam</p>
            <p className="text-sm font-bold font-mono-num text-slate-900 dark:text-slate-100">
              {formatMoney(suggestedTotalTl, settings.currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Önlenen Kayıp</p>
            <p className="text-sm font-bold font-mono-num text-[#0F766E] dark:text-teal-400">
              +{formatMoney(Math.round(suggestedTotalTl * 0.28), settings.currency)}
            </p>
          </div>
        </div>
      </div>

      {/* Top Tabs */}
      <div className="overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Sipariş sekmeleri"
          className="inline-flex min-w-max items-center gap-1 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          {ORDER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-[#165DFF] dark:text-blue-400 shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-xs font-mono-num opacity-75">
                  ({counts[tab.id]})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Supplier-Grouped Order Cards */}
      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Bu sekmede henüz sipariş bulunmuyor.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeTab === 'suggested'
              ? 'Tüm önerilen siparişler onaylandı veya uyarılar sekmesinden yeni ürün ekleyebilirsiniz.'
              : 'Önerilen toptancı siparişlerini onayladığınızda burada listelenecektir.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleOrders.map((order) => {
            const supplier = supplierById.get(order.supplierId);
            const totalTl = calculateOrderTotal(order);
            const isCopied = copiedOrderId === order.id;

            return (
              <div
                key={order.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Card Header */}
                  <div className="px-5 py-4 bg-[#F8FAFC] dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {supplier?.name || 'Toptancı'}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{supplier?.contactName}</span>
                        {supplier?.phone && (
                          <span className="inline-flex items-center gap-1 font-mono-num">
                            <Phone className="w-3 h-3" />
                            {supplier.phone}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                        {formatMoney(totalTl, settings.currency)}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {supplier?.paymentTermLabel}
                      </p>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="px-5 py-3 divide-y divide-slate-100 dark:divide-slate-800">
                    {order.items.map((item) => (
                      <div
                        key={item.productId}
                        className="py-2.5 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                            {item.productName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                            {item.sku} · Birim {formatMoney(item.unitCostTl, settings.currency)}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                            {item.quantity} {item.unitLabel}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                            {formatMoney(item.quantity * item.unitCostTl, settings.currency)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="px-5 pb-3 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5">
                      {activeTab === 'completed' ? (
                        <PackageCheck className="w-3.5 h-3.5 text-[#0F766E] dark:text-teal-400" />
                      ) : (
                        <Truck className="w-3.5 h-3.5 text-[#165DFF] dark:text-blue-400" />
                      )}
                      <span>
                        {activeTab === 'completed'
                          ? `Teslim alındı: ${order.completedAt || order.expectedDelivery}`
                          : `Beklenen teslim: ${order.expectedDelivery}`}
                      </span>
                    </span>
                    <span>{order.createdAt}</span>
                  </div>

                  {activeTab === 'suggested' && (
                    <div className="mx-5 mb-3 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                      <p className="font-semibold text-[#165DFF] dark:text-blue-400 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Neden bunu önerdi?
                      </p>
                      <p>• Son 14 günde satış hızı yükseldi, 3 gün içinde bitebilir.</p>
                      <p>• Vade süresi ({supplier?.paymentTermLabel || 'Uygun'}) kasa akışınızı koruyor.</p>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-[#F8FAFC]/70 dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyWhatsApp(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-[#0F766E] dark:text-teal-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isCopied
                        ? 'WhatsApp Listesi Kopyalandı'
                        : 'WhatsApp Listesi Olarak Kopyala'}
                    </span>
                  </button>

                  {activeTab === 'suggested' && (
                    <button
                      type="button"
                      onClick={() => onApproveOrder(order.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Siparişi Onayla</span>
                    </button>
                  )}

                  {activeTab === 'active' && (
                    <button
                      type="button"
                      onClick={() => onCompleteOrder(order.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-teal-800 transition-colors cursor-pointer"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>Teslim Alındı (Stoğa İşle)</span>
                    </button>
                  )}

                  {activeTab === 'completed' && (
                    <span className="text-xs font-semibold text-[#0F766E] dark:text-teal-400">
                      Stoğa Eklendi
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

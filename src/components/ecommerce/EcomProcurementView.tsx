import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  PackageCheck,
  Plus,
  Truck,
} from 'lucide-react';
import { formatEcomTl } from '../../data/ecommerceData';
import {
  computeStockoutRisk,
  type EcomPurchaseOrder,
  type MlModelProfile,
} from '../../data/mlEngineData';
import { ActiveModelBadge } from '../ml/ActiveModelBadge';

interface EcomProcurementViewProps {
  purchaseOrders: EcomPurchaseOrder[];
  activeModel: MlModelProfile;
  onApprovePo: (poId: string) => void;
  onReceivePo: (poId: string) => void;
  onCreatePo: (po: Omit<EcomPurchaseOrder, 'id' | 'poNumber' | 'status'>) => void;
}

export function EcomProcurementView({
  purchaseOrders,
  activeModel,
  onApprovePo,
  onReceivePo,
  onCreatePo,
}: EcomProcurementViewProps) {
  const [filter, setFilter] = useState<'all' | 'draft' | 'open' | 'received'>('all');
  const [showNewForm, setShowNewForm] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [newSupplier, setNewSupplier] = useState('Ege Tekstil Atölyesi (İzmir)');
  const [newProduct, setNewProduct] = useState('Pamuklu Triko Kazak — Ekru / M');
  const [newSku, setNewSku] = useState('TRK-EKR-M');
  const [newQty, setNewQty] = useState('180');
  const [newCost, setNewCost] = useState('290');
  const [newLead, setNewLead] = useState('25');

  const urgentItems = useMemo(
    () =>
      purchaseOrders
        .filter((po) => po.status === 'draft')
        .map((po) => ({ po, risk: computeStockoutRisk(po) }))
        .filter((entry) => entry.risk.isUrgent),
    [purchaseOrders]
  );

  const visiblePos = useMemo(
    () =>
      filter === 'all'
        ? purchaseOrders
        : purchaseOrders.filter((po) => po.status === filter),
    [purchaseOrders, filter]
  );

  const handleSubmitPo = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(10, Number(newQty) || 100);
    const cost = Math.max(1, Number(newCost) || 200);
    const lead = Math.max(1, Number(newLead) || 14);
    onCreatePo({
      supplierName: newSupplier.trim() || 'Atölye Tedarik',
      productName: newProduct.trim() || 'Yeni Ürün',
      sku: newSku.trim() || 'SKU-NEW',
      quantity: qty,
      unitCostTl: cost,
      leadTimeDays: lead,
      currentStock: Math.round(qty * 0.4),
      dailyVelocity: 6,
      etaLabel: `Sipariş verilirse ${lead} gün`,
    });
    setShowNewForm(false);
    setNotice('Yeni satın alma emri (PO) taslağı oluşturuldu.');
    window.setTimeout(() => setNotice(null), 2600);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ActiveModelBadge
          model={activeModel}
          weatherImpactLabel="Tedarik Süresi & Lead Time Uyarısı Aktif"
        />
        <button
          type="button"
          onClick={() => setShowNewForm((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Satın Alma Emri (PO)</span>
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/30 px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#0F766E] dark:text-teal-300"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Supplier / Atelier Average Lead Time Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {Array.from(
          purchaseOrders
            .reduce<Map<string, { sumDays: number; count: number; openCount: number }>>((acc, po) => {
              const cur = acc.get(po.supplierName) || { sumDays: 0, count: 0, openCount: 0 };
              acc.set(po.supplierName, {
                sumDays: cur.sumDays + po.leadTimeDays,
                count: cur.count + 1,
                openCount: cur.openCount + (po.status === 'open' ? 1 : 0),
              });
              return acc;
            }, new Map())
            .entries()
        ).map(([supplierName, stats]) => {
          const avgLead = Math.round(stats.sumDays / stats.count);
          return (
            <div
              key={supplierName}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                {supplierName}
              </p>
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <span className="text-xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
                  {avgLead} gün
                </span>
                <span className="text-[11px] font-semibold text-[#165DFF] dark:text-blue-400 whitespace-nowrap">
                  {stats.openCount > 0 ? `${stats.openCount} açık PO` : 'Taslak var'}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Ortalama teslimat süresi
              </p>
            </div>
          );
        })}
      </div>

      {/* Prominent ML Stockout & Latest Order Date Alert Banner */}
      {urgentItems.length > 0 && (
        <div className="rounded-2xl border border-red-200 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/25 p-5 space-y-3">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold">
              En Geç Sipariş Tarihi Uyarıları ({urgentItems.length} Kritik Ürün)
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {urgentItems.map(({ po, risk }) => (
              <div
                key={po.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-red-200/80 dark:border-red-900/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {po.productName}
                  </p>
                  <p className="mt-1 text-xs text-red-700 dark:text-red-300 leading-relaxed">
                    Tedarik süresi <strong>{po.leadTimeDays} gün</strong>; bugün sipariş vermezseniz{' '}
                    <strong>{risk.stockoutDays} gün stoksuz kalacaksınız</strong>.
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {po.supplierName} · Mevcut: {po.currentStock} adet ({risk.daysLeft} günlük stok)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onApprovePo(po.id);
                    setNotice(`${po.poNumber} onaylandı ve açık siparişlere taşındı.`);
                    window.setTimeout(() => setNotice(null), 2600);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Hemen Onayla
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optional New PO Form */}
      {showNewForm && (
        <form
          onSubmit={handleSubmitPo}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Yeni Satın Alma Emri (PO) Taslağı Oluştur
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input
              type="text"
              value={newSupplier}
              onChange={(e) => setNewSupplier(e.target.value)}
              placeholder="Tedarikçi / Atölye Adı"
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm"
            />
            <input
              type="text"
              value={newProduct}
              onChange={(e) => setNewProduct(e.target.value)}
              placeholder="Ürün & Varyant"
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm"
            />
            <input
              type="text"
              value={newSku}
              onChange={(e) => setNewSku(e.target.value)}
              placeholder="SKU Kodu"
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm"
            />
            <input
              type="number"
              min={10}
              value={newQty}
              onChange={(e) => setNewQty(e.target.value)}
              placeholder="Sipariş Adedi"
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm font-mono-num"
            />
            <input
              type="number"
              min={1}
              value={newCost}
              onChange={(e) => setNewCost(e.target.value)}
              placeholder="Birim Maliyet (₺)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm font-mono-num"
            />
            <input
              type="number"
              min={1}
              value={newLead}
              onChange={(e) => setNewLead(e.target.value)}
              placeholder="Lead Time (Gün)"
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm font-mono-num"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
            >
              Taslak Oluştur
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        {(
          [
            { id: 'all', label: `Tümü (${purchaseOrders.length})` },
            { id: 'draft', label: `ML Önerisi / Taslak (${purchaseOrders.filter((p) => p.status === 'draft').length})` },
            { id: 'open', label: `Açık PO (${purchaseOrders.filter((p) => p.status === 'open').length})` },
            { id: 'received', label: `Teslim Alındı (${purchaseOrders.filter((p) => p.status === 'received').length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-white dark:bg-slate-900 text-[#165DFF] dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Purchase Orders & Lead Time Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full min-w-[820px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <th className="py-3.5 px-5">PO No / Tedarikçi</th>
              <th className="py-3.5 px-4">Ürün &amp; SKU</th>
              <th className="py-3.5 px-4 text-right">Lead Time</th>
              <th className="py-3.5 px-4 text-right">Adet</th>
              <th className="py-3.5 px-4 text-right">Toplam Tutar</th>
              <th className="py-3.5 px-4">Durum / En Geç Tarih</th>
              <th className="py-3.5 px-5 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {visiblePos.map((po) => {
              const risk = computeStockoutRisk(po);
              const totalTl = po.quantity * po.unitCostTl;
              return (
                <tr key={po.id} className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/30">
                  <td className="py-3.5 px-5">
                    <p className="font-bold text-xs font-mono-num text-[#165DFF] dark:text-blue-400">
                      {po.poNumber}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {po.supplierName}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {po.productName}
                    </p>
                    <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                      {po.sku}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                    {po.leadTimeDays} gün
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num text-slate-800 dark:text-slate-200">
                    {po.quantity}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                    {formatEcomTl(totalTl)}
                  </td>
                  <td className="py-3.5 px-4">
                    {po.status === 'draft' && (
                      <div className="space-y-0.5">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            risk.isUrgent
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {risk.isUrgent
                              ? `Bugün verilmeli (-${risk.stockoutDays} gün açık)`
                              : `${risk.daysUntilLatestOrder} gün içinde sipariş ver`}
                          </span>
                        </span>
                      </div>
                    )}
                    {po.status === 'open' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#165DFF] dark:text-blue-400">
                        <Truck className="w-3.5 h-3.5" />
                        <span>{po.etaLabel}</span>
                      </span>
                    )}
                    {po.status === 'received' && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-teal-400">
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Depoya Teslim Alındı</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    {po.status === 'draft' && (
                      <button
                        type="button"
                        onClick={() => onApprovePo(po.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>PO Onayla</span>
                      </button>
                    )}
                    {po.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => onReceivePo(po.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-teal-800 whitespace-nowrap cursor-pointer"
                      >
                        <PackageCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>Teslim Al</span>
                      </button>
                    )}
                    {po.status === 'received' && (
                      <span className="text-xs text-slate-400">Tamamlandı</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

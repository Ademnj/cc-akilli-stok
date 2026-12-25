import React, { useMemo, useState } from 'react';
import { ArrowRight, Plus, Truck, X } from 'lucide-react';
import {
  formatChainTl,
  type ChainBranch,
  type ChainTransferItem,
} from '../../data/chainMarketData';

interface ChainStockTransferViewProps {
  branches: ChainBranch[];
  transfers: ChainTransferItem[];
  preselectedTargetBranchId?: string | null;
  onCreateTransferOrder: (transferId: string) => void;
  onAddManualTransfer: (item: Omit<ChainTransferItem, 'id' | 'status'>) => void;
  onMarkDelivered: (transferId: string) => void;
}

export function ChainStockTransferView({
  branches,
  transfers,
  preselectedTargetBranchId = null,
  onCreateTransferOrder,
  onAddManualTransfer,
  onMarkDelivered,
}: ChainStockTransferViewProps) {
  const [activeTab, setActiveTab] = useState<'suggested' | 'in_transit'>('suggested');
  const [manualOpen, setManualOpen] = useState(Boolean(preselectedTargetBranchId));

  const [formState, setFormState] = useState({
    productName: 'Soğuk Sıkım Zeytinyağı 2L',
    sku: 'ZYT-209',
    sourceBranchId: 'br-izm-depo',
    targetBranchId: preselectedTargetBranchId || 'br-ank-sube',
    quantity: '100',
    unitLabel: 'Adet',
  });

  const counts = useMemo(
    () => ({
      suggested: transfers.filter((t) => t.status === 'suggested').length,
      in_transit: transfers.filter((t) => t.status === 'in_transit').length,
    }),
    [transfers]
  );

  const visibleRows = useMemo(
    () => transfers.filter((t) => t.status === activeTab),
    [transfers, activeTab]
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const src = branches.find((b) => b.id === formState.sourceBranchId);
    const dst = branches.find((b) => b.id === formState.targetBranchId);
    const qty = Math.max(1, Number(formState.quantity) || 1);
    const shipping = Math.round(1200 + qty * 14);
    const netSavings = Math.round(qty * 95 - shipping * 0.25);

    onAddManualTransfer({
      sku: formState.sku.trim().toUpperCase() || 'TRN-100',
      productName: formState.productName.trim() || 'Manuel Transfer Ürünü',
      sourceBranchId: src?.id || 'br-izm-depo',
      sourceBranchName: src?.name || 'İzmir Kemalpaşa Depo',
      targetBranchId: dst?.id || 'br-ank-sube',
      targetBranchName: dst?.name || 'Ankara Yenimahalle Şube',
      quantity: qty,
      unitLabel: formState.unitLabel || 'Adet',
      shippingCostTl: shipping,
      netSavingsTl: Math.max(500, netSavings),
      eta: '2 gün içinde',
      carrier: 'Merkez Filo Planlandı',
      createdAt: 'Az önce',
    });
    setManualOpen(false);
    setActiveTab('in_transit');
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: 2 Tabs + Manual Transfer Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Stok ve transfer sekmeleri"
          className="inline-flex items-center gap-1 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'suggested'}
            onClick={() => setActiveTab('suggested')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'suggested'
                ? 'bg-white dark:bg-slate-900 text-[#165DFF] dark:text-blue-400 shadow-sm font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Akıllı Transfer Önerileri ({counts.suggested})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'in_transit'}
            onClick={() => setActiveTab('in_transit')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'in_transit'
                ? 'bg-white dark:bg-slate-900 text-[#165DFF] dark:text-blue-400 shadow-sm font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Yoldaki Transferler / Sevkiyat ({counts.in_transit})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setManualOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Manuel Transfer</span>
        </button>
      </div>

      {/* Transfer Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Ürün</th>
                <th className="py-3.5 px-3">Fazla Olan Şube (Kaynak)</th>
                <th className="py-3.5 px-3">Eksik Olan Şube (Hedef)</th>
                <th className="py-3.5 px-3 text-right">Transfer Adedi</th>
                <th className="py-3.5 px-3 text-right">Nakliye Maliyeti</th>
                <th className="py-3.5 px-3 text-right">Net Tasarruf</th>
                <th className="py-3.5 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {visibleRows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {row.productName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                      {row.sku}
                      {activeTab === 'in_transit' && row.carrier ? ` · ${row.carrier}` : ''}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {row.sourceBranchName}
                  </td>
                  <td className="py-3.5 px-3 text-xs font-medium text-slate-900 dark:text-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <ArrowRight className="w-3.5 h-3.5 text-[#165DFF]" />
                      <span>{row.targetBranchName}</span>
                    </span>
                    {activeTab === 'in_transit' && row.eta && (
                      <p className="text-[11px] text-[#0F766E] dark:text-teal-400 mt-0.5">
                        Tahmini varış: {row.eta}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono-num font-bold text-slate-900 dark:text-slate-100">
                    {row.quantity}{' '}
                    <span className="text-xs font-normal text-slate-400">{row.unitLabel}</span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono-num text-slate-600 dark:text-slate-300">
                    {formatChainTl(row.shippingCostTl)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono-num font-bold text-[#0F766E] dark:text-teal-400">
                    +{formatChainTl(row.netSavingsTl)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {activeTab === 'suggested' ? (
                      <button
                        type="button"
                        onClick={() => onCreateTransferOrder(row.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Transfer Emri Oluştur</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onMarkDelivered(row.id)}
                        className="px-3.5 py-2 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-teal-800 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Teslim Onayla
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    Bu sekmede gösterilecek transfer kaydı bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Transfer Modal */}
      {manualOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-transfer-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setManualOpen(false);
          }}
        >
          <form
            onSubmit={handleManualSubmit}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2
                id="manual-transfer-title"
                className="text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                Manuel Transfer Emri Oluştur
              </h2>
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                aria-label="Kapat"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ürün Adı
                  </label>
                  <input
                    type="text"
                    value={formState.productName}
                    onChange={(e) => setFormState((s) => ({ ...s, productName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={formState.sku}
                    onChange={(e) => setFormState((s) => ({ ...s, sku: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kaynak Şube (Fazla)
                  </label>
                  <select
                    value={formState.sourceBranchId}
                    onChange={(e) => setFormState((s) => ({ ...s, sourceBranchId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Hedef Şube (Eksik)
                  </label>
                  <select
                    value={formState.targetBranchId}
                    onChange={(e) => setFormState((s) => ({ ...s, targetBranchId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Transfer Adedi
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formState.quantity}
                    onChange={(e) => setFormState((s) => ({ ...s, quantity: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Birim
                  </label>
                  <select
                    value={formState.unitLabel}
                    onChange={(e) => setFormState((s) => ({ ...s, unitLabel: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm"
                  >
                    <option value="Adet">Adet</option>
                    <option value="Paket">Paket</option>
                    <option value="Koli">Koli</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-[#F8FAFC] dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                Sevkiyatı Başlat
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

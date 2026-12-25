import React, { useMemo, useState } from 'react';
import { Check, CheckCheck, Clock, Pencil } from 'lucide-react';
import {
  formatEcomTl,
  type EcomDecisionItem,
  type EcomDecisionType,
} from '../../data/ecommerceData';
import { DecisionTradeoffPanel } from '../ml/DecisionTradeoffPanel';

interface EcomDecisionBoxViewProps {
  decisions: EcomDecisionItem[];
  onApproveIds: (ids: string[]) => void;
  onSnoozeId: (id: string) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
}

type FilterKey = 'all' | EcomDecisionType;

const FILTER_TABS: Array<{ id: FilterKey; label: string }> = [
  { id: 'all', label: 'Tümü' },
  { id: 'uretim', label: 'Yeniden Sipariş (Üretim)' },
  { id: 'fiyat', label: 'Fiyat / Komisyon Düzelt' },
  { id: 'reklam_durdur', label: 'Reklamı Durdur (Stok Az)' },
  { id: 'iade_incele', label: 'İade İncele' },
];

export function EcomDecisionBoxView({
  decisions,
  onApproveIds,
  onSnoozeId,
  onUpdateQuantity,
}: EcomDecisionBoxViewProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [qtyDraft, setQtyDraft] = useState('');

  const counts = useMemo(
    () => ({
      all: decisions.length,
      uretim: decisions.filter((d) => d.type === 'uretim').length,
      fiyat: decisions.filter((d) => d.type === 'fiyat').length,
      reklam_durdur: decisions.filter((d) => d.type === 'reklam_durdur').length,
      iade_incele: decisions.filter((d) => d.type === 'iade_incele').length,
    }),
    [decisions]
  );

  const visibleRows = useMemo(
    () => (filter === 'all' ? decisions : decisions.filter((d) => d.type === filter)),
    [decisions, filter]
  );

  const pendingSelected = selectedIds.filter((id) =>
    decisions.some((d) => d.id === id && d.status === 'pending')
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const pendingVisible = visibleRows
      .filter((d) => d.status === 'pending')
      .map((d) => d.id);
    if (pendingVisible.length > 0 && pendingVisible.every((id) => selectedIds.includes(id))) {
      setSelectedIds((prev) => prev.filter((id) => !pendingVisible.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pendingVisible])));
    }
  };

  const getBadgeClass = (type: EcomDecisionType) => {
    if (type === 'uretim') return 'bg-blue-50 text-[#165DFF] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900';
    if (type === 'fiyat') return 'bg-teal-50 text-[#0F766E] border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900';
    if (type === 'reklam_durdur') return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900';
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900';
  };

  return (
    <div className="space-y-5">
      <div className="overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="E-ticaret karar filtresi"
          className="inline-flex min-w-max items-center gap-1 p-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-[#165DFF] dark:text-blue-400 shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-xs font-mono-num opacity-75">({counts[tab.id]})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Batch Action Bar */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={
              visibleRows.filter((d) => d.status === 'pending').length > 0 &&
              visibleRows.filter((d) => d.status === 'pending').every((d) => selectedIds.includes(d.id))
            }
            onChange={toggleSelectAll}
            className="w-4 h-4 rounded accent-[#165DFF]"
          />
          <span>Bekleyen önerileri seç ({pendingSelected.length} seçili)</span>
        </label>

        <button
          type="button"
          disabled={pendingSelected.length === 0}
          onClick={() => {
            onApproveIds(pendingSelected);
            setSelectedIds([]);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-45 cursor-pointer"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Seçili Tümünü Onayla</span>
        </button>
      </div>

      {/* Decision Cards */}
      <div className="space-y-3">
        {visibleRows.map((item) => {
          const isEditing = editingId === item.id;
          const totalImpact = item.quantity * item.unitProfitImpactTl;

          return (
            <div
              key={item.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <input
                  type="checkbox"
                  disabled={item.status !== 'pending'}
                  checked={selectedIds.includes(item.id)}
                  onChange={() => toggleSelect(item.id)}
                  aria-label={`${item.productName} kararını seç`}
                  className="mt-1 w-4 h-4 rounded accent-[#165DFF] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${getBadgeClass(item.type)}`}>
                      {item.typeLabel}
                    </span>
                    <span className="text-xs font-mono-num text-slate-500">{item.sku}</span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {item.marketplace}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {item.productName}
                    </h3>
                    {isEditing ? (
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          value={qtyDraft}
                          onChange={(e) => setQtyDraft(e.target.value)}
                          className="w-20 px-2 py-1 rounded-lg border border-[#165DFF] bg-[#F8FAFC] dark:bg-slate-800 text-xs font-mono-num"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateQuantity(item.id, Math.max(1, Number(qtyDraft) || item.quantity));
                            setEditingId(null);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#165DFF] text-white text-xs font-semibold cursor-pointer"
                        >
                          Kaydet
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-[#165DFF] dark:text-blue-400">
                        {item.recommendedAction} ({item.quantity} {item.unitLabel})
                      </span>
                    )}
                  </div>

                  <DecisionTradeoffPanel
                    stockoutLossTl={Math.round(totalImpact * 1.12)}
                    tiedCashTl={Math.round(totalImpact * 0.58)}
                    netAdvantageTl={totalImpact}
                    formatMoney={formatEcomTl}
                    reasons={item.reasons}
                  />
                </div>
              </div>

              <div className="flex flex-wrap xl:flex-col items-center xl:items-end justify-between gap-3 shrink-0 pt-3 xl:pt-0 border-t xl:border-t-0 border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="text-left xl:text-right">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Net Kâr Etkisi</p>
                    <p className="text-base font-bold text-[#0F766E] dark:text-teal-400 font-mono-num">
                      +{formatEcomTl(totalImpact)}
                    </p>
                  </div>
                  <div className="text-left xl:text-right pl-4 border-l border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Güven Skoru</p>
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                      %{item.confidencePct}
                    </p>
                  </div>
                </div>

                {item.status === 'pending' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onApproveIds([item.id])}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Onayla</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setQtyDraft(String(item.quantity));
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Düzenle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSnoozeId(item.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Ertele</span>
                    </button>
                  </div>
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
    </div>
  );
}

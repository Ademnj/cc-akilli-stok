import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Clock,
  Pencil,
} from 'lucide-react';
import {
  formatChainTl,
  type ChainDecisionItem,
  type ChainDecisionType,
} from '../../data/chainMarketData';
import type { MlModelProfile } from '../../data/mlEngineData';
import { ActiveModelBadge } from '../ml/ActiveModelBadge';
import { DecisionTradeoffPanel } from '../ml/DecisionTradeoffPanel';

interface ChainDecisionBoxViewProps {
  decisions: ChainDecisionItem[];
  activeModel: MlModelProfile;
  onApproveIds: (ids: string[]) => void;
  onSnoozeId: (id: string) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
}

type DecisionFilter = 'all' | ChainDecisionType;

const FILTER_TABS: Array<{ id: DecisionFilter; label: string }> = [
  { id: 'all', label: 'Tümü' },
  { id: 'siparis', label: 'Otomatik Yenileme (Sipariş)' },
  { id: 'transfer', label: 'Şubeler Arası Transfer' },
  { id: 'skt_indirim', label: 'SKT İndirim Önerisi' },
  { id: 'durdur', label: 'Fiyat / Stok Durdurma' },
];

export function ChainDecisionBoxView({
  decisions,
  activeModel,
  onApproveIds,
  onSnoozeId,
  onUpdateQuantity,
}: ChainDecisionBoxViewProps) {
  const [filter, setFilter] = useState<DecisionFilter>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [qtyDraft, setQtyDraft] = useState<string>('');

  const counts = useMemo(
    () => ({
      all: decisions.length,
      siparis: decisions.filter((d) => d.type === 'siparis').length,
      transfer: decisions.filter((d) => d.type === 'transfer').length,
      skt_indirim: decisions.filter((d) => d.type === 'skt_indirim').length,
      durdur: decisions.filter((d) => d.type === 'durdur').length,
    }),
    [decisions]
  );

  const visibleDecisions = useMemo(
    () => (filter === 'all' ? decisions : decisions.filter((d) => d.type === filter)),
    [decisions, filter]
  );

  const pendingSelectedIds = selectedIds.filter((id) =>
    decisions.some((d) => d.id === id && d.status === 'pending')
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllVisible = () => {
    const pendingVisible = visibleDecisions
      .filter((d) => d.status === 'pending')
      .map((d) => d.id);
    if (pendingVisible.every((id) => selectedIds.includes(id)) && pendingVisible.length > 0) {
      setSelectedIds((prev) => prev.filter((id) => !pendingVisible.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pendingVisible])));
    }
  };

  const handleBatchApprove = () => {
    if (pendingSelectedIds.length === 0) return;
    onApproveIds(pendingSelectedIds);
    setSelectedIds([]);
  };

  const getBadgeStyle = (type: ChainDecisionType) => {
    if (type === 'siparis') {
      return 'bg-blue-50 text-[#165DFF] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900';
    }
    if (type === 'transfer') {
      return 'bg-teal-50 text-[#0F766E] border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900';
    }
    if (type === 'skt_indirim') {
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900';
    }
    return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900';
  };

  return (
    <div className="space-y-5">
      <ActiveModelBadge model={activeModel} />

      {/* Filter Tabs */}
      <div className="overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Karar kutusu filtre sekmeleri"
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
                <span className="text-xs font-mono-num opacity-75">
                  ({counts[tab.id]})
                </span>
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
              visibleDecisions.filter((d) => d.status === 'pending').length > 0 &&
              visibleDecisions
                .filter((d) => d.status === 'pending')
                .every((d) => selectedIds.includes(d.id))
            }
            onChange={handleSelectAllVisible}
            className="w-4 h-4 rounded accent-[#165DFF]"
          />
          <span>
            Bekleyen kararları seç ({pendingSelectedIds.length} seçili)
          </span>
        </label>

        <button
          type="button"
          disabled={pendingSelectedIds.length === 0}
          onClick={handleBatchApprove}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Seçili Tümünü Toplu Onayla</span>
        </button>
      </div>

      {/* Decision Cards */}
      <div className="space-y-3">
        {visibleDecisions.map((item) => {
          const isEditing = editingId === item.id;
          const totalImpact = item.quantity * item.unitImpactTl;
          const isSelected = selectedIds.includes(item.id);

          return (
            <div
              key={item.id}
              className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-5 transition-colors ${
                isSelected
                  ? 'border-[#165DFF] dark:border-blue-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <input
                  type="checkbox"
                  disabled={item.status !== 'pending'}
                  checked={isSelected}
                  onChange={() => toggleSelect(item.id)}
                  aria-label={`${item.productName} kararını seç`}
                  className="mt-1 w-4 h-4 rounded accent-[#165DFF] shrink-0"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${getBadgeStyle(
                        item.type
                      )}`}
                    >
                      {item.typeLabel}
                    </span>
                    <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                      {item.sku}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {item.routeLabel}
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
                            const nextQty = Math.max(1, Number(qtyDraft) || item.quantity);
                            onUpdateQuantity(item.id, nextQty);
                            setEditingId(null);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#165DFF] text-white text-xs font-semibold cursor-pointer"
                        >
                          Kaydet
                        </button>
                      </div>
                    ) : (
                      <span className="text-sm font-semibold text-[#165DFF] dark:text-blue-400 font-mono-num">
                        {item.quantity} {item.unitLabel}
                      </span>
                    )}
                  </div>

                  <DecisionTradeoffPanel
                    stockoutLossTl={Math.round(totalImpact * 1.15)}
                    tiedCashTl={Math.round(totalImpact * 0.62)}
                    netAdvantageTl={totalImpact}
                    formatMoney={formatChainTl}
                    reasons={item.reasons}
                  />
                </div>
              </div>

              {/* Right Metrics & Actions */}
              <div className="flex flex-wrap xl:flex-col items-center xl:items-end justify-between gap-3 shrink-0 pt-3 xl:pt-0 border-t xl:border-t-0 border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="text-left xl:text-right">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tahmini Net Etki
                    </p>
                    <p className="text-base font-bold text-[#0F766E] dark:text-teal-400 font-mono-num">
                      +{formatChainTl(totalImpact)}
                    </p>
                  </div>
                  <div className="text-left xl:text-right pl-4 border-l border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Güven Skoru
                    </p>
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                      %{item.confidencePct}
                    </p>
                  </div>
                </div>

                {item.status === 'pending' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onApproveIds([item.id])}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Tek Tıkla Onayla</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setQtyDraft(String(item.quantity));
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Miktarı Düzenle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSnoozeId(item.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Ertele</span>
                    </button>
                  </div>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      item.status === 'approved'
                        ? 'bg-teal-50 text-[#0F766E] dark:bg-teal-950/40 dark:text-teal-400'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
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

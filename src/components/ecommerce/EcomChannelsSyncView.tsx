import React, { useState } from 'react';
import { CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import type { EcomChannel, EcomSyncRow } from '../../data/ecommerceData';

interface EcomChannelsSyncViewProps {
  channels: EcomChannel[];
  syncRows: EcomSyncRow[];
  onSyncChannel: (channelId: EcomChannel['id']) => void;
  onToggleOversellLock: (rowId: string) => void;
}

export function EcomChannelsSyncView({
  channels,
  syncRows,
  onSyncChannel,
  onToggleOversellLock,
}: EcomChannelsSyncViewProps) {
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const handleSync = (channelId: EcomChannel['id']) => {
    setSyncingId(channelId);
    window.setTimeout(() => {
      onSyncChannel(channelId);
      setSyncingId(null);
    }, 450);
  };

  return (
    <div className="space-y-6">
      {/* 4 Marketplace Connection Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {channels.map((ch) => {
          const isSyncing = syncingId === ch.id;
          return (
            <div
              key={ch.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {ch.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] dark:text-teal-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Bağlı</span>
                  </span>
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Son Senkron</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 font-mono-num">
                      {ch.lastSync}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Komisyon Oranı</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                      %{ch.commissionPct.toFixed(1).replace('.', ',')}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={isSyncing}
                onClick={() => handleSync(ch.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Senkronize Ediliyor...' : 'Şimdi Senkronize Et'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Channel Stock Mapping Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Kanal Stok Eşleştirme Tablosu
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Aşırı satış (overselling) kilidi açık ürünlerde kritik eşik altına inen stok tüm pazaryerlerinde otomatik durdurulur.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-teal-400">
            <ShieldCheck className="w-4 h-4" />
            <span>{syncRows.filter((r) => r.oversellLock).length}/{syncRows.length} ürün korumalı</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[860px]">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Ürün / SKU</th>
                <th className="py-3.5 px-3 text-right">Ana Depo</th>
                <th className="py-3.5 px-3 text-right">Trendyol</th>
                <th className="py-3.5 px-3 text-right">Hepsiburada</th>
                <th className="py-3.5 px-3 text-right">Shopify</th>
                <th className="py-3.5 px-3 text-right">Kritik Eşik</th>
                <th className="py-3.5 px-4 text-center">Aşırı Satış Kilidi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {syncRows.map((row) => {
                const isLow = row.warehouseStock <= row.criticalThreshold;
                return (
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
                      </p>
                    </td>
                    <td
                      className={`py-3.5 px-3 text-right font-mono-num font-bold ${
                        isLow ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {row.warehouseStock}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                      {row.trendyolStock}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                      {row.hepsiburadaStock}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                      {row.shopifyStock}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-500 dark:text-slate-400">
                      {row.criticalThreshold}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={row.oversellLock}
                        aria-label={`${row.productName} aşırı satış önleme kilidi`}
                        onClick={() => onToggleOversellLock(row.id)}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors inline-flex items-center cursor-pointer ${
                          row.oversellLock ? 'bg-[#0F766E]' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            row.oversellLock ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

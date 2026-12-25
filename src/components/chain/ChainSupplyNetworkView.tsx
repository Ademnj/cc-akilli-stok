import React from 'react';
import { AlertTriangle, Check, Mail, RefreshCw } from 'lucide-react';
import {
  formatChainTl,
  type ChainSupplier,
  type DelayedActiveOrder,
} from '../../data/chainMarketData';

interface ChainSupplyNetworkViewProps {
  suppliers: ChainSupplier[];
  delayedOrders: DelayedActiveOrder[];
  onOrderAction: (orderId: string, action: 'reminded' | 'rerouted') => void;
}

export function ChainSupplyNetworkView({
  suppliers,
  delayedOrders,
  onOrderAction,
}: ChainSupplyNetworkViewProps) {
  return (
    <div className="space-y-6">
      {/* Supplier Performance Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Tedarikçi Performans ve OTIF Tablosu
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Son 180 günlük teslimat süresi, eksiksiz sevkiyat ve güvenilirlik skorları.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[880px]">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Tedarikçi Adı</th>
                <th className="py-3.5 px-3">Kategori</th>
                <th className="py-3.5 px-3 text-right">Ort. Teslimat Süresi</th>
                <th className="py-3.5 px-3 text-right">OTIF Oranı</th>
                <th className="py-3.5 px-3 text-right">İptal / Eksik</th>
                <th className="py-3.5 px-3 text-center">Güvenilirlik Skoru</th>
                <th className="py-3.5 px-4 text-right">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {suppliers.map((sup) => {
                const isIdeal = sup.status === 'İdeal';
                return (
                  <tr
                    key={sup.id}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                      {sup.name}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                      {sup.category}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                      {sup.leadTimeDays} gün
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num font-bold text-slate-900 dark:text-slate-100">
                      %{sup.otifPct.toFixed(1).replace('.', ',')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-600 dark:text-slate-300">
                      %{sup.cancelShortPct.toFixed(1).replace('.', ',')}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-20 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              sup.score >= 85
                                ? 'bg-[#0F766E]'
                                : sup.score >= 70
                                  ? 'bg-amber-500'
                                  : 'bg-red-500'
                            }`}
                            style={{ width: `${sup.score}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold font-mono-num text-slate-900 dark:text-slate-100">
                          {sup.score}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-bold whitespace-nowrap ${
                          isIdeal
                            ? 'bg-teal-50 text-[#0F766E] border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900'
                            : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                        }`}
                      >
                        {sup.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delayed Active Orders Warning List */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Gecikme Riski Olan Aktif Siparişler
          </h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {delayedOrders.map((ord) => (
            <div
              key={ord.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
                    {ord.poNumber}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                    ·
                  </span>
                  <span className="font-semibold text-red-600 dark:text-red-400">
                    +{ord.delayRiskDays} gün gecikme riski
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Planlanan varış: {ord.expectedDate}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {ord.supplierName} → {ord.destination}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {ord.itemsSummary} · Sebep: {ord.reason}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="text-right mr-1">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Risk Tutarı</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                    {formatChainTl(ord.riskValueTl)}
                  </p>
                </div>

                {ord.actionTaken ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-xs font-semibold text-[#0F766E] dark:text-teal-400">
                    <Check className="w-3.5 h-3.5" />
                    <span>
                      {ord.actionTaken === 'reminded'
                        ? 'Hatırlatma Gönderildi'
                        : 'Alternatif Tedarikçiye Aktarıldı'}
                    </span>
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onOrderAction(ord.id, 'reminded')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Hatırlatma Gönder</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOrderAction(ord.id, 'rerouted')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Alternatif Tedarikçi</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

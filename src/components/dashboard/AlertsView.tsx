import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  EyeOff,
  Plus,
  TrendingUp,
} from 'lucide-react';
import {
  formatMoney,
  type AlertCategory,
  type BusinessSettings,
  type SmallBizAlert,
} from '../../data/smallBusinessData';

interface AlertsViewProps {
  alerts: SmallBizAlert[];
  settings: BusinessSettings;
  onAddToOrderList: (alertId: string) => void;
  onDismissAlert: (alertId: string) => void;
}

type FilterTab = 'all' | AlertCategory;

const FILTER_TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'Tümü' },
  { id: 'kritik_stok', label: 'Kritik Stok' },
  { id: 'olu_stok', label: 'Ölü Stok (Satmayanlar)' },
  { id: 'fiyat_degisimi', label: 'Fiyat Değişimleri' },
];

export function AlertsView({
  alerts,
  settings,
  onAddToOrderList,
  onDismissAlert,
}: AlertsViewProps) {
  const [filter, setFilter] = useState<FilterTab>('all');

  const openAlerts = useMemo(
    () => alerts.filter((a) => a.status !== 'dismissed'),
    [alerts]
  );

  const counts = useMemo(
    () => ({
      all: openAlerts.length,
      kritik_stok: openAlerts.filter((a) => a.category === 'kritik_stok').length,
      olu_stok: openAlerts.filter((a) => a.category === 'olu_stok').length,
      fiyat_degisimi: openAlerts.filter((a) => a.category === 'fiyat_degisimi').length,
    }),
    [openAlerts]
  );

  const visibleAlerts = useMemo(
    () =>
      filter === 'all'
        ? openAlerts
        : openAlerts.filter((a) => a.category === filter),
    [openAlerts, filter]
  );

  const getCategoryLabel = (cat: AlertCategory) => {
    if (cat === 'kritik_stok') return 'Kritik Stok';
    if (cat === 'olu_stok') return 'Ölü Stok';
    return 'Fiyat Değişimi';
  };

  return (
    <div className="space-y-5">
      {/* Top Filter Tabs */}
      <div className="overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Uyarı filtre sekmeleri"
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

      {/* Clean Alert Feed */}
      {visibleAlerts.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Bu kategoride aktif uyarı bulunmuyor.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tüm uyarılar gözden geçirildi veya yoksayıldı.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleAlerts.map((alert) => {
            const isHigh = alert.risk === 'Yüksek';
            const isAdded = alert.status === 'added_to_order';

            return (
              <div
                key={alert.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isHigh
                        ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'
                        : 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {alert.category === 'fiyat_degisimi' ? (
                      <TrendingUp className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold ${
                          isHigh
                            ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {alert.risk} Risk
                      </span>
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        {getCategoryLabel(alert.category)}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Clock className="w-3 h-3" />
                        {alert.timestamp}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                      {alert.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {alert.description}
                    </p>
                  </div>
                </div>

                {/* Impact & Direct Actions */}
                <div className="flex md:flex-col items-center md:items-end justify-between gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                  <div className="text-left md:text-right">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tahmini Zarar / Etki
                    </p>
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                      {formatMoney(alert.estimatedImpactTl, settings.currency)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isAdded ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-xs font-semibold text-[#0F766E] dark:text-teal-400">
                        <Check className="w-3.5 h-3.5" />
                        <span>Listeye Eklendi</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToOrderList(alert.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Sipariş Listesine Ekle</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDismissAlert(alert.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Yoksay</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

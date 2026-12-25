import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin, X } from 'lucide-react';
import {
  formatChainTl,
  type ChainBranch,
} from '../../data/chainMarketData';

interface ChainStoreMapViewProps {
  branches: ChainBranch[];
  initialSelectedBranchId?: string | null;
  onStartTransferToBranch: (branchId: string) => void;
}

export function ChainStoreMapView({
  branches,
  initialSelectedBranchId = null,
  onStartTransferToBranch,
}: ChainStoreMapViewProps) {
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(
    initialSelectedBranchId || 'br-ank-sube'
  );
  const [healthFilter, setHealthFilter] = useState<'all' | 'healthy' | 'overstock' | 'critical'>('all');

  const selectedBranch = useMemo(
    () => branches.find((b) => b.id === selectedBranchId) || null,
    [branches, selectedBranchId]
  );

  const visibleBranches = useMemo(
    () =>
      healthFilter === 'all'
        ? branches
        : branches.filter((b) => b.health === healthFilter),
    [branches, healthFilter]
  );

  const counts = useMemo(
    () => ({
      healthy: branches.filter((b) => b.health === 'healthy').length,
      overstock: branches.filter((b) => b.health === 'overstock').length,
      critical: branches.filter((b) => b.health === 'critical').length,
    }),
    [branches]
  );

  const getHealthMeta = (health: ChainBranch['health']) => {
    if (health === 'healthy') {
      return { label: 'Sağlıklı Stok', fill: '#10B981', ring: 'rgba(16,185,129,0.28)', text: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40' };
    }
    if (health === 'overstock') {
      return { label: 'Fazla Stok', fill: '#F59E0B', ring: 'rgba(245,158,11,0.32)', text: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40' };
    }
    return { label: 'Kritik Eksik', fill: '#EF4444', ring: 'rgba(239,68,68,0.34)', text: 'text-red-700 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/40' };
  };

  return (
    <div className="space-y-4">
      {/* Legend & Filter Strip */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `Tümü (${branches.length})` },
              { id: 'healthy', label: `Sağlıklı (${counts.healthy})`, dot: 'bg-emerald-500' },
              { id: 'overstock', label: `Fazla Stok (${counts.overstock})`, dot: 'bg-amber-500' },
              { id: 'critical', label: `Kritik Eksik (${counts.critical})`, dot: 'bg-red-500' },
            ] as const
          ).map((item) => {
            const active = healthFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setHealthFilter(item.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#165DFF] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {'dot' in item && item.dot && (
                  <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} aria-hidden="true" />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Detay ve transfer başlatmak için herhangi bir şehir baloncuğuna tıklayın
        </p>
      </div>

      {/* Interactive Turkey Map + Right Side Detail Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div
          className={`${
            selectedBranch ? 'xl:col-span-8' : 'xl:col-span-12'
          } rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 flex flex-col justify-between min-h-[460px]`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Türkiye Depo &amp; Şube Ağı Görünümü
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Canlı stok sağlığı katmanı
            </span>
          </div>

          <div className="relative flex-1 rounded-xl bg-[#F8FAFC] dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 overflow-hidden flex items-center justify-center p-2 sm:p-4">
            <svg
              viewBox="60 35 900 390"
              className="w-full h-auto max-h-[440px]"
              role="img"
              aria-label="İnteraktif Türkiye depo ve şube haritası"
            >
              {/* Stylized Anatolian & Thrace Map Silhouette */}
              <path
                d="M110,126 L142,96 L185,92 L222,110 L268,108 L315,90 L372,82 L440,74 L515,72 L585,84 L650,96 L722,94 L795,88 L852,96 L902,118 L924,158 L912,214 L894,262 L872,306 L828,332 L768,342 L702,350 L642,354 L592,358 L552,374 L510,362 L460,360 L404,376 L352,388 L294,374 L240,366 L192,352 L152,324 L126,288 L118,244 L128,196 L112,162 Z"
                className="fill-slate-200/80 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="2.5"
              />
              {/* Thrace peninsula */}
              <path
                d="M90,94 L126,64 L190,62 L236,84 L232,114 L182,126 L124,126 L92,114 Z"
                className="fill-slate-200/80 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="2.5"
              />
              {/* Subtle Route Lines between Depots & Critical Branches */}
              <line x1="155" y1="266" x2="415" y2="196" stroke="#165DFF" strokeDasharray="6 6" strokeOpacity="0.45" strokeWidth="2" />
              <line x1="245" y1="122" x2="332" y2="356" stroke="#165DFF" strokeDasharray="6 6" strokeOpacity="0.35" strokeWidth="2" />
              <line x1="155" y1="266" x2="685" y2="334" stroke="#F59E0B" strokeDasharray="6 6" strokeOpacity="0.35" strokeWidth="2" />

              {/* Interactive Regional / City Bubbles */}
              {visibleBranches.map((br) => {
                const meta = getHealthMeta(br.health);
                const isSelected = br.id === selectedBranchId;
                const radius = br.type === 'Merkez Depo' ? 22 : br.type === 'Bölge Depo' ? 19 : 15;

                return (
                  <g
                    key={br.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedBranchId(br.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${br.name}, doluluk yüzde ${br.occupancyPct}, ${meta.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBranchId(br.id);
                      }
                    }}
                  >
                    <circle
                      cx={br.x}
                      cy={br.y}
                      r={isSelected ? radius + 12 : radius + 6}
                      fill={meta.ring}
                    />
                    <circle
                      cx={br.x}
                      cy={br.y}
                      r={radius}
                      fill={meta.fill}
                      stroke={isSelected ? '#0F172A' : '#FFFFFF'}
                      strokeWidth={isSelected ? 3.5 : 2}
                    />
                    <text
                      x={br.x}
                      y={br.y + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#FFFFFF"
                    >
                      %{br.occupancyPct}
                    </text>
                    <text
                      x={br.city === 'İstanbul' ? br.x - 4 : br.x}
                      y={br.city === 'İstanbul' ? br.y - radius - 10 : br.y + radius + 16}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight={isSelected ? '700' : '600'}
                      className="fill-slate-800 dark:fill-slate-100"
                    >
                      {br.city}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Quick Branch Selector Pills Below Map */}
          <div className="mt-4 flex flex-wrap gap-2">
            {branches.map((b) => {
              const meta = getHealthMeta(b.health);
              const active = b.id === selectedBranchId;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBranchId(b.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#165DFF] bg-blue-50/70 dark:bg-blue-950/30 text-[#165DFF] dark:text-blue-400 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: meta.fill }} aria-hidden="true" />
                  <span>{b.city}</span>
                  <span className="font-mono-num opacity-75">%{b.occupancyPct}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side Detail Drawer */}
        {selectedBranch && (
          <div className="xl:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#165DFF] dark:text-blue-400" />
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {selectedBranch.type} · {selectedBranch.region}
                    </span>
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                    {selectedBranch.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBranchId(null)}
                  aria-label="Detay çekmecesini kapat"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Occupancy & Value */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 p-3.5 border border-slate-200/70 dark:border-slate-700/60">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Doluluk Oranı</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                    %{selectedBranch.occupancyPct}
                  </p>
                  <span
                    className={`mt-1 inline-block text-[11px] font-semibold ${
                      getHealthMeta(selectedBranch.health).text
                    }`}
                  >
                    {getHealthMeta(selectedBranch.health).label}
                  </span>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 p-3.5 border border-slate-200/70 dark:border-slate-700/60">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Stok Değeri</p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                    {formatChainTl(selectedBranch.stockValueTl)}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                    GMROI {selectedBranch.gmroi}x
                  </p>
                </div>
              </div>

              {/* Top 5 Critical Missing */}
              <div>
                <h4 className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wide">
                  En Kritik 5 Eksik Ürün
                </h4>
                <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {selectedBranch.criticalMissing.map((item) => (
                    <li key={item.sku} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {item.name}
                      </span>
                      <span className="font-mono-num font-bold text-red-600 dark:text-red-400 shrink-0">
                        -{item.missingQty} adet
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Top 5 Overstocked */}
              <div>
                <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide">
                  En Fazla Biriken 5 Ürün
                </h4>
                <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {selectedBranch.overstockedItems.map((item) => (
                    <li key={item.sku} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {item.name}
                      </span>
                      <span className="font-mono-num font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                        +{item.excessQty} adet
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStartTransferToBranch(selectedBranch.id)}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#165DFF] text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <span>Bu Şubeye Transfer Başlat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

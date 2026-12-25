import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  Zap,
} from 'lucide-react';
import type {
  AutomationMode,
  DataSourceItem,
  MlAlgorithmId,
  MlEngineState,
} from '../../data/mlEngineData';
import type { CustomerCategory } from '../../types/domain';
import {
  DailyDigestSettingsCard,
  type DigestChannel,
} from './DailyDigestSettingsCard';

interface MlControlCenterViewProps {
  category: CustomerCategory;
  businessName: string;
  mlState: MlEngineState;
  dailyDigestEnabled: boolean;
  dailyDigestChannel: DigestChannel;
  onToggleDailyDigest: (next: boolean) => void;
  onChangeDailyDigestChannel: (next: DigestChannel) => void;
  onOpenWizard?: () => void;
  onChangeModel: (modelId: MlAlgorithmId) => void;
  onRetrainModel: (modelId: MlAlgorithmId) => void;
  onSyncDataSource: (category: CustomerCategory, sourceId: string) => void;
  onChangeAutomationMode: (mode: AutomationMode) => void;
  titleOverride?: string;
  subtitleOverride?: string;
}

const AUTOMATION_OPTIONS: Array<{
  id: AutomationMode;
  title: string;
  badge: string;
  desc: string;
  ruleSummary: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'suggest',
    title: 'Sadece Öneri Ver',
    badge: 'Güvenli Kontrol',
    desc: 'Tüm sipariş, transfer ve indirim kararları kullanıcı onayına düşer.',
    ruleSummary: 'Hiçbir aksiyon onayınız olmadan tedarikçiye veya pazaryerine gönderilmez.',
    icon: ShieldCheck,
  },
  {
    id: 'semi_auto',
    title: 'Yarı Otomatik',
    badge: 'Önerilen',
    desc: 'Kritik eşik altı ürünlerde otomatik sipariş taslağı ve uyarı oluşturur.',
    ruleSummary: 'Stok 3 günün altına düştüğünde taslak hazırlanır, tek tıkla gönderim sizde kalır.',
    icon: Sparkles,
  },
  {
    id: 'full_auto',
    title: 'Tam Otomatik',
    badge: 'Yüksek Hız',
    desc: 'Onaylı kurallara göre tedarikçiye veya pazaryerine doğrudan aksiyon gönderir.',
    ruleSummary: 'Önceden tanımlanan bütçe ve stok sınırları içindeki işlemler otomatik uygulanır.',
    icon: Zap,
  },
];

export function MlControlCenterView({
  category,
  businessName,
  mlState,
  dailyDigestEnabled,
  dailyDigestChannel,
  onToggleDailyDigest,
  onChangeDailyDigestChannel,
  onOpenWizard,
  onChangeModel,
  onRetrainModel,
  onSyncDataSource,
  onChangeAutomationMode,
  titleOverride,
  subtitleOverride,
}: MlControlCenterViewProps) {
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [retraining, setRetraining] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const dataSources: DataSourceItem[] = mlState.dataSourcesByCategory[category] || [];
  const activeModel = mlState.metricsByModel[mlState.selectedModel];
  const allModels = Object.values(mlState.metricsByModel);

  const handleSync = (source: DataSourceItem) => {
    setSyncingId(source.id);
    window.setTimeout(() => {
      onSyncDataSource(category, source.id);
      setSyncingId(null);
      setNotice(`${source.name} başarıyla senkronize edildi.`);
      window.setTimeout(() => setNotice(null), 2600);
    }, 650);
  };

  const handleRetrain = () => {
    setRetraining(true);
    window.setTimeout(() => {
      onRetrainModel(mlState.selectedModel);
      setRetraining(false);
      setNotice(`${activeModel.name} modeli güncel verilerle yeniden eğitildi.`);
      window.setTimeout(() => setNotice(null), 3000);
    }, 900);
  };

  const selectedModeMeta =
    AUTOMATION_OPTIONS.find((m) => m.id === mlState.automationMode) || AUTOMATION_OPTIONS[1];

  return (
    <div className="space-y-6">
      {(titleOverride || subtitleOverride) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            {titleOverride && (
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {titleOverride}
              </h2>
            )}
            {subtitleOverride && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {subtitleOverride}
              </p>
            )}
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/30 px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#0F766E] dark:text-teal-300"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* PANEL 1: Bağlı Veri Kaynakları */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#165DFF] dark:text-blue-400 flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                1. Bağlı Veri Kaynakları
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tahmin motorunun beslendiği satış, stok, ERP ve tedarikçi akışları.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-[#0F766E] dark:text-teal-400 font-mono-num">
              {dataSources.filter((s) => s.status === 'active').length}/{dataSources.length} Aktif
            </span>
            {onOpenWizard && (
              <button
                type="button"
                onClick={onOpenWizard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Veri Yükle / Kurulum Sihirbazı</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {dataSources.map((src) => {
            const isSyncing = syncingId === src.id;
            const isActive = src.status === 'active';
            return (
              <div
                key={src.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {src.name}
                      </h4>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        · {src.categoryLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {src.description}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-teal-50 text-[#0F766E] border border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900'
                        : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900'
                    }`}
                  >
                    {isActive ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    <span>{isActive ? 'Aktif' : 'Bekliyor'}</span>
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-slate-500 dark:text-slate-400 space-x-2">
                    <span>Son çekme:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono-num">
                      {src.lastSync}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{src.recordCount}</span>
                  </div>

                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={() => handleSync(src)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#165DFF] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Çekiliyor...' : 'Şimdi Senkronize Et'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* PANEL 2: Aktif ML Modeli & Performans Kartı (SHAP Factor Weights) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-[#0F766E] dark:text-teal-400 flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                2. Aktif ML Modeli &amp; Performans Kartı
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Talep tahmini algoritmasını değiştirin, doğruluğu izleyin ve etken ağırlıklarını inceleyin.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Aktif ML algoritması seç"
              value={mlState.selectedModel}
              onChange={(e) => {
                const nextId = e.target.value as MlAlgorithmId;
                onChangeModel(nextId);
                setNotice(`Aktif model ${mlState.metricsByModel[nextId].name} olarak değiştirildi.`);
                window.setTimeout(() => setNotice(null), 2400);
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              {allModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (%{m.accuracyPct.toFixed(1)})
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={retraining}
              onClick={handleRetrain}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${retraining ? 'animate-spin' : ''}`} />
              <span>{retraining ? 'Eğitiliyor...' : 'Modeli Yeniden Eğit'}</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 -mt-2">
          <strong className="text-slate-900 dark:text-slate-100">{activeModel.name}:</strong>{' '}
          {activeModel.shortDesc}
        </p>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Model Doğruluk Oranı</p>
            <p className="mt-1.5 text-2xl font-bold text-[#0F766E] dark:text-teal-400 font-mono-num">
              %{activeModel.accuracyPct.toFixed(1)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">WAPE Hata Oranı</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
              %{activeModel.wapePct.toFixed(1)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">RMSE Sapma</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
              {activeModel.rmse.toFixed(1)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Son Eğitim Tarihi</p>
            <p className="mt-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 font-mono-num">
              {activeModel.lastTrainedAt}
            </p>
          </div>
        </div>

        {/* SHAP-like Horizontal Factor Weights Chart */}
        <div className="pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Tahminleri Etkileyen Faktör Ağırlıkları (SHAP Özeti)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Her bir sinyalin son 30 günlük sipariş önerilerine katkı oranı.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Toplam Etki = %100
            </span>
          </div>

          <div className="space-y-3.5">
            {activeModel.factors.map((factor) => {
              const barColor =
                factor.direction === 'positive'
                  ? 'bg-[#165DFF]'
                  : factor.direction === 'negative'
                    ? 'bg-amber-500'
                    : 'bg-slate-400 dark:bg-slate-500';
              return (
                <div key={factor.label} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {factor.label}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        ({factor.note})
                      </span>
                    </div>
                    <span className="font-bold font-mono-num text-slate-900 dark:text-slate-100 shrink-0">
                      %{factor.weightPct}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${Math.min(100, factor.weightPct * 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PANEL 3: Otomasyon & Karar Seviyesi (3-Mode Switch) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            3. Otomasyon &amp; Karar Seviyesi
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Karar motorunun önerileri nasıl aksiyona dönüştüreceğini belirleyin.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Otomasyon ve karar seviyesi"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {AUTOMATION_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = mlState.automationMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  onChangeAutomationMode(opt.id);
                  setNotice(`Otomasyon seviyesi "${opt.title}" olarak güncellendi.`);
                  window.setTimeout(() => setNotice(null), 2400);
                }}
                className={`text-left rounded-xl p-5 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  active
                    ? 'border-[#165DFF] bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-[#165DFF]'
                    : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        active
                          ? 'bg-[#165DFF] text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                        active
                          ? 'bg-[#165DFF]/10 text-[#165DFF] dark:text-blue-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {opt.badge}
                    </span>
                  </div>
                  <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {opt.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {opt.desc}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      active ? 'bg-[#165DFF]' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                  <span className={active ? 'text-[#165DFF] dark:text-blue-400' : 'text-slate-500'}>
                    {active ? 'Aktif Mod' : 'Seç'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-slate-100">Aktif Kural:</strong>{' '}
          {selectedModeMeta.ruleSummary}
        </div>
      </section>

      {/* PANEL 4: Günlük Özet Bildirimi */}
      <DailyDigestSettingsCard
        category={category}
        businessName={businessName}
        enabled={dailyDigestEnabled}
        channel={dailyDigestChannel}
        onToggleEnabled={(next) => {
          onToggleDailyDigest(next);
          setNotice(
            next
              ? 'Sabah 08:30 günlük özet bildirimi açıldı.'
              : 'Günlük özet bildirimi kapatıldı.'
          );
          window.setTimeout(() => setNotice(null), 2200);
        }}
        onChangeChannel={onChangeDailyDigestChannel}
      />
    </div>
  );
}

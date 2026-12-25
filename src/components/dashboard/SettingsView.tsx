import React, { useState } from 'react';
import {
  Bell,
  Building2,
  Check,
  CreditCard,
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { PLAN_LABELS } from '../../config/entitlements';
import { PRICING_CONFIG } from '../../config/pricing';
import type { AutomationMode, MlEngineState } from '../../data/mlEngineData';
import {
  generateProductsCsv,
  type BusinessSettings,
  type SmallBizProduct,
} from '../../data/smallBusinessData';
import type { CustomerCategory, PlanTier } from '../../types/domain';
import {
  DailyDigestSettingsCard,
  type DigestChannel,
} from '../ml/DailyDigestSettingsCard';

interface SettingsViewProps {
  settings: BusinessSettings;
  products: SmallBizProduct[];
  currentPlan: PlanTier;
  mlState: MlEngineState;
  dailyDigestEnabled: boolean;
  dailyDigestChannel: DigestChannel;
  onToggleDailyDigest: (next: boolean) => void;
  onChangeDailyDigestChannel: (next: DigestChannel) => void;
  onOpenWizard: () => void;
  onChangeAutomationMode: (mode: AutomationMode) => void;
  onSyncDataSource: (category: CustomerCategory, sourceId: string) => void;
  onSaveSettings: (next: BusinessSettings) => void;
  onChangePlan: (plan: PlanTier) => Promise<void>;
  onResetDemoData: () => void;
}

type SettingsTab = 'business' | 'notifications' | 'ml_simple' | 'billing' | 'data';

const SETTINGS_TABS: Array<{
  id: SettingsTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'business', label: 'İşletme Bilgileri', icon: Building2 },
  { id: 'notifications', label: 'Bildirim Tercihleri', icon: Bell },
  { id: 'ml_simple', label: 'Akıllı Tahmin & Otomasyon', icon: Sparkles },
  { id: 'billing', label: 'Paket & Abonelik', icon: CreditCard },
  { id: 'data', label: 'Veri Yönetimi', icon: Database },
];

export function SettingsView({
  settings,
  products,
  currentPlan,
  mlState,
  dailyDigestEnabled,
  dailyDigestChannel,
  onToggleDailyDigest,
  onChangeDailyDigestChannel,
  onOpenWizard,
  onChangeAutomationMode,
  onSyncDataSource,
  onSaveSettings,
  onChangePlan,
  onResetDemoData,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('business');
  const [draft, setDraft] = useState<BusinessSettings>(settings);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [simpleSignals, setSimpleSignals] = useState({
    weekend: true,
    weather: true,
    holidays: true,
  });

  const handleSaveBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
    setSavedNotice('İşletme bilgileri kaydedildi.');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleToggleNotification = (key: keyof BusinessSettings['notifications']) => {
    const next: BusinessSettings = {
      ...draft,
      notifications: {
        ...draft.notifications,
        [key]: !draft.notifications[key],
      },
    };
    setDraft(next);
    onSaveSettings(next);
    setSavedNotice('Bildirim tercihleri güncellendi.');
    window.setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleExportCsv = () => {
    const csv = generateProductsCsv(products);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cc-akilli-stok-urunler-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setSavedNotice('Ürün ve stok veriniz CSV olarak indirildi.');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const pricingPlans = PRICING_CONFIG.kucuk_market.plans;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Settings Navigation */}
      <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 flex lg:flex-col gap-1 overflow-x-auto">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setSavedNotice(null);
              }}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#165DFF] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Right Settings Content */}
      <div className="lg:col-span-9 space-y-4">
        {savedNotice && (
          <div
            role="status"
            className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/30 px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#0F766E] dark:text-teal-300"
          >
            <Check className="w-4 h-4" />
            <span>{savedNotice}</span>
          </div>
        )}

        {activeTab === 'business' && (
          <form
            onSubmit={handleSaveBusiness}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5"
          >
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                İşletme Bilgileri
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                WhatsApp sipariş listeleri ve tedarik hesaplamalarında kullanılan temel dükkân bilgileri.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="set-biz-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  İşletme / Market Adı
                </label>
                <input
                  id="set-biz-name"
                  type="text"
                  value={draft.businessName}
                  onChange={(e) => setDraft((s) => ({ ...s, businessName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="set-biz-address"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Dükkân Adresi
                </label>
                <textarea
                  id="set-biz-address"
                  rows={2}
                  value={draft.address}
                  onChange={(e) => setDraft((s) => ({ ...s, address: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="set-biz-currency"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Para Birimi
                </label>
                <select
                  id="set-biz-currency"
                  value={draft.currency}
                  onChange={(e) =>
                    setDraft((s) => ({
                      ...s,
                      currency: e.target.value as BusinessSettings['currency'],
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm"
                >
                  <option value="TRY">Türk Lirası (₺ TRY)</option>
                  <option value="USD">ABD Doları ($ USD)</option>
                  <option value="EUR">Euro (€ EUR)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="set-biz-lead"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Varsayılan Tedarik Günü
                </label>
                <input
                  id="set-biz-lead"
                  type="number"
                  min={1}
                  max={30}
                  value={draft.defaultLeadDays}
                  onChange={(e) =>
                    setDraft((s) => ({
                      ...s,
                      defaultLeadDays: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#165DFF] text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Bilgileri Kaydet
              </button>
            </div>
          </form>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <DailyDigestSettingsCard
              category="kucuk_isletme"
              businessName={draft.businessName}
              enabled={dailyDigestEnabled}
              channel={dailyDigestChannel}
              onToggleEnabled={(next) => {
                onToggleDailyDigest(next);
                setSavedNotice(
                  next
                    ? 'Sabah 08:30 günlük özet bildirimi açıldı.'
                    : 'Günlük özet bildirimi kapatıldı.'
                );
                window.setTimeout(() => setSavedNotice(null), 2200);
              }}
              onChangeChannel={onChangeDailyDigestChannel}
            />

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Bildirim Tercihleri
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Hangi uyarıları WhatsApp, E-posta veya SMS ile almak istediğinizi seçin.
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
              {(
                [
                  {
                    key: 'whatsappCriticalStock',
                    channel: 'WhatsApp',
                    title: 'Kritik Stok Uyarıları',
                    desc: 'Temel ürünleriniz 3 günlük stoğun altına indiğinde anında bildirim gönder.',
                  },
                  {
                    key: 'whatsappOrderReminder',
                    channel: 'WhatsApp',
                    title: 'Toptancı Servis Günü Hatırlatması',
                    desc: 'Toptancı ziyaretinden bir akşam önce hazır sipariş listesini paylaş.',
                  },
                  {
                    key: 'emailWeeklySummary',
                    channel: 'E-posta',
                    title: 'Haftalık Kâr ve Stok Özeti',
                    desc: 'Her Pazartesi en çok satanlar ve haftalık tahmini kâr raporunu gönder.',
                  },
                  {
                    key: 'emailPriceChanges',
                    channel: 'E-posta',
                    title: 'Toptancı Fiyat Değişiklikleri',
                    desc: 'Alış maliyetinde artış olduğunda raf fiyatını korumanız için uyar.',
                  },
                  {
                    key: 'smsUrgentDelay',
                    channel: 'SMS',
                    title: 'Acil Teslimat Gecikmeleri',
                    desc: 'Onaylanan siparişin teslimatı geciktiğinde kısa mesaj ile bilgilendir.',
                  },
                ] as const
              ).map((item) => {
                const enabled = draft.notifications[item.key];
                return (
                  <div
                    key={item.key}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#165DFF] dark:text-blue-400">
                          {item.channel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.desc}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`${item.channel} - ${item.title}`}
                      onClick={() => handleToggleNotification(item.key)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                        enabled ? 'bg-[#165DFF]' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
            </div>
          </div>
        )}

        {activeTab === 'ml_simple' && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Akıllı Tahmin &amp; Otomasyon
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sizin yerinize satışları takip edip hangi gün ne kadar almanız gerektiğini nasıl hazırlayalım?
              </p>
            </div>

            {/* 1. Hangi verilerle tahmin yapalım? */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Hangi verilerle tahmin yapalım?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mlState.dataSourcesByCategory.kucuk_isletme.map((src) => {
                  const isSyncing = syncingId === src.id;
                  return (
                    <div
                      key={src.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/40 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {src.name}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              src.status === 'active'
                                ? 'bg-teal-50 text-[#0F766E] dark:bg-teal-950/50 dark:text-teal-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                            }`}
                          >
                            {src.status === 'active' ? 'Bağlı' : 'Bekliyor'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {src.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500 dark:text-slate-400 font-mono-num">
                          Son: {src.lastSync}
                        </span>
                        <button
                          type="button"
                          disabled={isSyncing}
                          onClick={() => {
                            setSyncingId(src.id);
                            window.setTimeout(() => {
                              onSyncDataSource('kucuk_isletme', src.id);
                              setSyncingId(null);
                              setSavedNotice(`${src.name} güncellendi.`);
                              window.setTimeout(() => setSavedNotice(null), 2200);
                            }, 550);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#165DFF] dark:text-blue-400 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                          <span>{isSyncing ? 'Alınıyor' : 'Güncelle'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(
                  [
                    { key: 'weekend', label: 'Hafta sonu yoğunluğu' },
                    { key: 'weather', label: 'Sıcak / yağışlı hava etkisi' },
                    { key: 'holidays', label: 'Bayram & tatil günleri' },
                  ] as const
                ).map((sig) => {
                  const on = simpleSignals[sig.key];
                  return (
                    <button
                      key={sig.key}
                      type="button"
                      onClick={() =>
                        setSimpleSignals((prev) => ({ ...prev, [sig.key]: !prev[sig.key] }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        on
                          ? 'border-[#165DFF] bg-blue-50/70 dark:bg-blue-950/30 text-[#165DFF] dark:text-blue-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {on && <Check className="w-3.5 h-3.5" />}
                      <span>{sig.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Stok azalınca bana haber ver / liste hazırla */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Stok azalınca bana haber ver / liste hazırla
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'suggest' as AutomationMode,
                      title: 'Sadece Öneri Ver',
                      desc: 'Biten ürünleri göster, karar ve liste hazırlama bende olsun.',
                    },
                    {
                      id: 'semi_auto' as AutomationMode,
                      title: 'Hazır Liste Hazırla (Önerilen)',
                      desc: 'Azalan ürünler için WhatsApp toptancı listesini otomatik hazırla, ben onaylayayım.',
                    },
                    {
                      id: 'full_auto' as AutomationMode,
                      title: 'Otomatik Hatırlat & İlet',
                      desc: 'Belirlediğim limitin altındaki düzenli ürünlerde siparişi otomatik bildir.',
                    },
                  ] as const
                ).map((mode) => {
                  const active = mlState.automationMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        onChangeAutomationMode(mode.id);
                        setSavedNotice(`Otomasyon tercihiniz "${mode.title}" olarak kaydedildi.`);
                        window.setTimeout(() => setSavedNotice(null), 2400);
                      }}
                      className={`text-left rounded-xl p-4 border transition-all cursor-pointer ${
                        active
                          ? 'border-[#165DFF] bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-[#165DFF]'
                          : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/40'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {mode.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {mode.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Şu an aktif akıllı tahmin doğruluğu:{' '}
                <strong className="font-mono-num text-[#0F766E] dark:text-teal-400">
                  %{mlState.metricsByModel[mlState.selectedModel].accuracyPct.toFixed(1)}
                </strong>{' '}
                (son 30 günlük dükkân satışlarınıza göre)
              </p>
            </div>
          </div>
        )}

        {activeTab === 'billing' && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Paket &amp; Abonelik
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Aktif planınızı görüntüleyin veya ihtiyacınıza göre yükseltin.
                </p>
              </div>
              <span className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-xs font-bold text-[#165DFF] dark:text-blue-400">
                Aktif Plan: {PLAN_LABELS[currentPlan]}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pricingPlans.map((plan) => {
                const isCurrent = plan.tier === currentPlan;
                return (
                  <div
                    key={plan.tier}
                    className={`rounded-xl p-4 border flex flex-col justify-between ${
                      isCurrent
                        ? 'border-[#165DFF] bg-blue-50/40 dark:bg-blue-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {plan.name}
                        </h3>
                        {isCurrent && (
                          <span className="text-[11px] font-semibold text-[#165DFF] dark:text-blue-400">
                            Seçili
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                        {plan.monthlyPriceTl !== null
                          ? `₺${plan.monthlyPriceTl.toLocaleString('tr-TR')}/ay`
                          : 'Teklif Alın'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {plan.limits.warehouses} · {plan.limits.products}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={async () => {
                        await onChangePlan(plan.tier);
                        setSavedNotice(`Paketiniz ${plan.name} olarak güncellendi.`);
                        window.setTimeout(() => setSavedNotice(null), 2600);
                      }}
                      className={`mt-4 w-full py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 cursor-default'
                          : 'bg-[#165DFF] text-white hover:bg-blue-700'
                      }`}
                    >
                      {isCurrent ? 'Mevcut Planınız' : `${plan.name} Planına Geç`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Veri Yönetimi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Ürün ve stok kayıtlarınızı yedekleyin veya örnek demo verilerini başa sarın.
              </p>
            </div>

            <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Veri Yükle / Kurulum Sihirbazı
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  CSV veya Excel dosyanızı yükleyin, sütunları eşleştirin ve tahmin motorunu saniyeler içinde güncelleyin.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenWizard}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Kurulum Sihirbazını Aç</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-5 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    CSV Olarak Dışa Aktar
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Güncel {products.length} ürününüzü maliyet, satış fiyatı ve stok bilgileriyle Excel uyumlu CSV dosyası olarak indirin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Ürünleri CSV İndir</span>
                </button>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-5 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Demo Veriyi Sıfırla
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Tüm ürün stoklarını, siparişleri, uyarıları ve işletme ayarlarını ilk varsayılan örnek haline döndürür.
                  </p>
                </div>

                {confirmReset ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDemoData();
                        setConfirmReset(false);
                        setSavedNotice('Demo verileri başlangıç durumuna sıfırlandı.');
                        window.setTimeout(() => setSavedNotice(null), 2600);
                      }}
                      className="flex-1 px-3 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                    >
                      Evet, Sıfırla
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Demo Veriyi Sıfırla</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

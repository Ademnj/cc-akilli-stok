import React, { useState } from 'react';
import {
  BellRing,
  CheckCheck,
  Mail,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import type { CustomerCategory } from '../../types/domain';

export type DigestChannel = 'whatsapp' | 'telegram' | 'email';

interface DailyDigestSettingsCardProps {
  category: CustomerCategory;
  businessName: string;
  enabled: boolean;
  channel: DigestChannel;
  onToggleEnabled: (next: boolean) => void;
  onChangeChannel: (next: DigestChannel) => void;
}

const CHANNEL_META: Record<
  DigestChannel,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    headerBg: string;
    bubbleAccent: string;
    sender: string;
  }
> = {
  whatsapp: {
    label: 'WhatsApp',
    icon: MessageCircle,
    headerBg: 'bg-[#0F766E] text-white',
    bubbleAccent: 'bg-teal-50/90 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800',
    sender: 'CC Akıllı Stok Asistanı',
  },
  telegram: {
    label: 'Telegram',
    icon: Send,
    headerBg: 'bg-[#165DFF] text-white',
    bubbleAccent: 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800',
    sender: '@CCAkilliStokBot',
  },
  email: {
    label: 'E-posta',
    icon: Mail,
    headerBg: 'bg-slate-900 text-white dark:bg-slate-800',
    bubbleAccent: 'bg-[#F8FAFC] dark:bg-slate-800/70 border-slate-200 dark:border-slate-700',
    sender: 'ozet@ccakillistok.com',
  },
};

function getTopThreeDecisionsForCategory(category: CustomerCategory): Array<{
  title: string;
  detail: string;
  impactTl: string;
}> {
  switch (category) {
    case 'kucuk_isletme':
      return [
        {
          title: '1. Sızma Zeytinyağı & Süt Siparişi',
          detail: 'Rafta 2 günlük stok kaldı. Ege Süt servisinden önce onaylayın.',
          impactTl: '+₺4.850 ciro koruması',
        },
        {
          title: '2. Çay & Kahve Hafta Sonu Takviyesi',
          detail: 'Cuma–Pazar talebi +%22 artıyor; 18 adet ek alım önerildi.',
          impactTl: '+₺2.340 net kâr',
        },
        {
          title: '3. Yavaş Satan Bisküvi Kampanyası',
          detail: 'Rafta 34 gündür bekleyen 24 pakete %15 indirim uygulayın.',
          impactTl: '+₺1.620 nakit dönüşü',
        },
      ];
    case 'zincir_market':
      return [
        {
          title: '1. İzmir Depo → Ankara Şube Transferi',
          detail: '120 adet Ayçiçek Yağı 5L taşıyarak yok satmayı önleyin.',
          impactTl: '+₺18.400 net etki',
        },
        {
          title: '2. SKT Yaklaşan Yoğurt Lotu (%20 İndirim)',
          detail: 'Bursa Nilüfer şubesinde son 3 güne giren 85 adet parti.',
          impactTl: '+₺6.950 fire önleme',
        },
        {
          title: '3. Dana Kıyma Otomatik Yenileme',
          detail: 'Hafta sonu tahmini +%28 artış; 3 bölgeye ek sevkiyat onayı.',
          impactTl: '+₺24.100 ciro koruması',
        },
      ];
    case 'eticaret_stoklu':
      return [
        {
          title: '1. Keten Midi Elbise (M / Bej) Reklam Durdur',
          detail: 'Stok 2 günün altında; yüksek reklam harcamasını koruma altına alın.',
          impactTl: '+₺9.200 bütçe tasarrufu',
        },
        {
          title: '2. Oversize Sweatshirt Üretim PO Onayı',
          detail: 'Tedarik süresi 9 gün; en geç bugün 140 adet sipariş verilmeli.',
          impactTl: '+₺32.600 net kâr',
        },
        {
          title: '3. İade Oranı Yüksek SKU İncelemesi',
          detail: 'Deri Çanta iade oranı %14,2 oldu; beden/açıklama kontrolü önerildi.',
          impactTl: '+₺5.400 kargo tasarrufu',
        },
      ];
    case 'dropshipping':
    default:
      return [
        {
          title: '1. Manyetik Telefon Standı Tedarikçi Değişikliği',
          detail: 'Mevcut tedarikçide fiyat +%11 arttı; alternatif tedarikçiye geçin.',
          impactTl: '+₺7.800 marj koruması',
        },
        {
          title: '2. Mini Blender Stok Anomali Alarmı',
          detail: 'Tedarikçi stoğu 18 adede düştü; kampanya bütçesini yavaşlatın.',
          impactTl: '+₺4.350 iptal önleme',
        },
        {
          title: '3. LED Masa Lambası Fırsat Artışı',
          detail: 'Son 14 günde arama hızı +%34; teslim süresi 4 güne indi.',
          impactTl: '+₺12.900 ek kâr tahmini',
        },
      ];
  }
}

export function DailyDigestSettingsCard({
  category,
  businessName,
  enabled,
  channel,
  onToggleEnabled,
  onChangeChannel,
}: DailyDigestSettingsCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  const meta = CHANNEL_META[channel];
  const ChannelIcon = meta.icon;
  const topDecisions = getTopThreeDecisionsForCategory(category);

  return (
    <>
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-[#0F766E] dark:text-teal-400 flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Günlük Özet Bildirimi
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                Her sabah 08:30&apos;da sadece bugünün en kritik 3 kararını Telegram / WhatsApp / E-posta ile gönder
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Her sabah 08:30 günlük özet bildirimi"
            onClick={() => onToggleEnabled(!enabled)}
            className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
              enabled ? 'bg-[#0F766E]' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Gönderim Kanalı
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {(['whatsapp', 'telegram', 'email'] as DigestChannel[]).map((ch) => {
                const cMeta = CHANNEL_META[ch];
                const Icon = cMeta.icon;
                const active = channel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => onChangeChannel(ch)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#165DFF] bg-blue-50/70 dark:bg-blue-950/35 text-[#165DFF] dark:text-blue-400'
                        : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cMeta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChannelIcon className="w-4 h-4" />
            <span>Örnek Bildirim Gönder</span>
          </button>
        </div>
      </section>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="digest-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {/* Channel Header */}
            <div className={`px-5 py-4 flex items-center justify-between gap-3 ${meta.headerBg}`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <ChannelIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 id="digest-preview-title" className="text-sm font-bold truncate">
                    {meta.sender}
                  </h4>
                  <p className="text-[11px] opacity-85 truncate">
                    {meta.label} Önizleme · Bugün 08:30
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Önizlemeyi kapat"
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Body */}
            <div className="p-5 bg-[#F8FAFC] dark:bg-[#0B1120] space-y-3">
              {channel === 'email' && (
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs space-y-0.5">
                  <p className="text-slate-500 dark:text-slate-400">
                    Konu:{' '}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {businessName} — Bugünün En Kritik 3 Kararı
                    </strong>
                  </p>
                  <p className="text-[11px] text-slate-400">Kime: Yönetici Hesabı · Her sabah 08:30</p>
                </div>
              )}

              <div className={`rounded-2xl border p-4 space-y-3 ${meta.bubbleAccent}`}>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Günaydın {businessName} Ekibi,
                  <br />
                  <span className="font-normal text-slate-600 dark:text-slate-300">
                    Bugün öne çıkan en kritik 3 stok ve kârlılık kararı:
                  </span>
                </p>

                <div className="space-y-2.5">
                  {topDecisions.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 p-3 space-y-1"
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.detail}
                      </p>
                      <p className="text-[11px] font-bold font-mono-num text-[#0F766E] dark:text-teal-400 pt-0.5">
                        {item.impactTl}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Durum: {enabled ? 'Otomatik gönderim açık' : 'Şu an kapalı'}</span>
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <span>08:30</span>
                    {channel !== 'email' && <CheckCheck className="w-3.5 h-3.5 text-[#165DFF]" />}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(['whatsapp', 'telegram', 'email'] as DigestChannel[]).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => onChangeChannel(ch)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      channel === ch
                        ? 'bg-[#165DFF] text-white'
                        : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {CHANNEL_META[ch].label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

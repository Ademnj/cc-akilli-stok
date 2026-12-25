import type { CustomerCategory } from '../types/domain';

export type AssistantMode = CustomerCategory | 'landing';

export interface AssistantActionButton {
  label: string;
  type: 'navigate' | 'copy' | 'open_wizard' | 'open_demo';
  targetTab?: string;
  copyText?: string;
  copiedToast?: string;
}

export interface AssistantResponse {
  text: string;
  highlights?: string[];
  actions?: AssistantActionButton[];
}

export interface AssistantLiveContext {
  criticalCount?: number;
  estimatedNeedTl?: number;
  weeklyNetProfitTl?: number;
  topProductName?: string;
  topProductMonthlyQty?: number;
  whatsappText?: string;
  pendingDecisionsCount?: number;
  openExpiryLotsCount?: number;
  expiryRiskTl?: number;
  criticalBranchNames?: string[];
  openTransfersCount?: number;
  ecomReturnRatePct?: number;
  topReturnProduct?: string;
  lowStockAdProduct?: string;
  businessName?: string;
}

export const MODE_BADGE_LABELS: Record<AssistantMode, string> = {
  kucuk_isletme: 'Küçük İşletme Modu • Canlı Veri Bağlı',
  zincir_market: 'Zincir Market Modu • Canlı Veri Bağlı',
  eticaret_stoklu: 'E-Ticaret Modu • Canlı Veri Bağlı',
  dropshipping: 'Dropshipping Modu • Canlı Veri Bağlı',
  landing: 'Demo Asistanı • Genel Bilgi',
};

export const QUICK_CHIPS_BY_MODE: Record<AssistantMode, string[]> = {
  kucuk_isletme: [
    'Bugün ne sipariş vermeliyim?',
    'En çok nakit getiren ürün hangisi?',
    'WhatsApp toptancı listesini hazırla',
  ],
  zincir_market: [
    'Hangi şubede acil açık var?',
    "SKT'si yaklaşan ürünler neler?",
    'Önümüzdeki hafta transfer önerisi ver',
  ],
  eticaret_stoklu: [
    'İade oranı en yüksek ürün hangisi?',
    'Reklamını durdurmam gereken ürün var mı?',
    'Efsane Cuma simülasyonu yap',
  ],
  dropshipping: [
    'Tedarikçide stoğu biten ürün var mı?',
    'Kâr marjı düşen ürünleri listele',
    'Trend yükselen fırsat ürünü öner',
  ],
  landing: [
    'Hangi işletme tipine uygun?',
    'Excel/CSV ile nasıl başlarım?',
    'Demo panelde neler görebilirim?',
  ],
};

function fmtTl(amount: number): string {
  return `₺${Math.round(amount).toLocaleString('tr-TR')}`;
}

function normalizeTr(text: string): string {
  return text
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLowerCase()
    .replace(/\u0307/g, '')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

export function buildWelcomeMessage(mode: AssistantMode, ctx: AssistantLiveContext): AssistantResponse {
  if (mode === 'landing') {
    return {
      text: 'Merhaba! Ben CC Asistan. İşletme modelinize en uygun stok yönetimi modülünü seçmenize veya canlı demoya geçmenize yardımcı olabilirim.',
      actions: [{ label: 'Canlı Demoyu Aç', type: 'open_demo' }],
    };
  }
  const biz = ctx.businessName ? `${ctx.businessName} için` : 'İşletmeniz için';
  if (mode === 'kucuk_isletme') {
    return {
      text: `Merhaba! ${biz} canlı stok verilerini taradım. Şu an ${ctx.criticalCount ?? 6} kritik ürün bulunuyor. Aşağıdaki hızlı sorulardan birini seçin veya serbestçe sorun.`,
    };
  }
  if (mode === 'zincir_market') {
    return {
      text: `Merhaba! ${biz} şube ağını taradım. ${ctx.pendingDecisionsCount ?? 6} onay bekleyen karar ve ${ctx.openExpiryLotsCount ?? 4} SKT riskli parti tespit edildi.`,
    };
  }
  if (mode === 'eticaret_stoklu') {
    return {
      text: `Merhaba! ${biz} 4 satış kanalını (Trendyol, Hepsiburada, Amazon, Shopify) izliyorum. Reklam, iade ve üretim önerileri için hazırım.`,
    };
  }
  return {
    text: `Merhaba! ${biz} tedarikçi stoklarını, fiyat anomalilerini ve ürün marjlarını gerçek zamanlı analiz ediyorum. Size nasıl yardımcı olayım?`,
  };
}

export function generateAssistantReply(
  rawQuery: string,
  mode: AssistantMode,
  ctx: AssistantLiveContext = {}
): AssistantResponse {
  const q = normalizeTr(rawQuery);

  // --- LANDING ---
  if (mode === 'landing') {
    if (q.includes('isletme') || q.includes('uygun') || q.includes('kim')) {
      return {
        text: 'CC Akıllı Stok 5 ayrı iş modeline özel panel sunar:',
        highlights: [
          'Dropshipping: Tedarikçi fiyat/stok alarmı ve net kâr koruması',
          'E-Ticaret: Beden/renk eğrisi, iade tahmini ve 4 kanal senkronu',
          'Küçük / Orta / Zincir Market: WhatsApp listesi, FEFO/SKT indirimi ve şube transferi',
        ],
        actions: [{ label: 'Canlı Demoyu Aç', type: 'open_demo' }],
      };
    }
    if (q.includes('excel') || q.includes('csv') || q.includes('basla') || q.includes('kurulum')) {
      return {
        text: 'Hazır Türkçe CSV şablonu veya kendi Excel listenizle 3 adımda başlayabilirsiniz. Sistem sütunları otomatik eşleştirir ve ilk tahminleri saniyeler içinde üretir.',
        actions: [{ label: 'Demoda Dene', type: 'open_demo' }],
      };
    }
    return {
      text: 'Canlı demo panelde Karar Kutusu, stok/nakit denge çubuğu, Türkiye şube haritası, kampanya simülatörü ve günlük WhatsApp/Telegram özet önizlemesini hemen deneyebilirsiniz.',
      actions: [{ label: 'Canlı Demoyu Aç', type: 'open_demo' }],
    };
  }

  // --- KÜÇÜK İŞLETME ---
  if (mode === 'kucuk_isletme') {
    const needTl = ctx.estimatedNeedTl ?? 10962;
    const crit = ctx.criticalCount ?? 6;
    const profitTl = ctx.weeklyNetProfitTl ?? 7064;
    const topName = ctx.topProductName || 'Günlük Tam Yağlı Süt 1L';
    const topQty = ctx.topProductMonthlyQty ?? 270;

    if (q.includes('whatsapp') || q.includes('liste') || q.includes('kopyala')) {
      const sampleText =
        ctx.whatsappText ||
        `Merhaba, ${ctx.businessName || 'Yıldız Mahalle Marketi'} haftalık sipariş listemiz:\n- Günlük Tam Yağlı Süt 1L: 48 Adet\n- Kovadan Yoğurt 1,5kg: 20 Adet\n- Sızma Zeytinyağı 1L: 12 Adet`;
      return {
        text: 'Tüm kritik ürünler toptancı bazında gruplandı ve WhatsApp mesajı olarak hazırlandı. Tek tıkla kopyalayıp doğrudan toptancınıza gönderebilirsiniz.',
        highlights: [
          'Ege Süt & Şarküteri: 2 kritik kalem (Pazartesi sabah servisi)',
          'Toplam tahmini tutar: ' + fmtTl(needTl),
        ],
        actions: [
          {
            label: 'Listeyi Kopyala',
            type: 'copy',
            copyText: sampleText,
            copiedToast: 'WhatsApp sipariş listesi panoya kopyalandı!',
          },
          { label: 'Siparişlere Git', type: 'navigate', targetTab: 'orders' },
        ],
      };
    }

    if (q.includes('nakit') || q.includes('kar') || q.includes('cok satan') || q.includes('kazandiran')) {
      return {
        text: `Son 30 günlük satış verisine göre en yüksek devir ve nakit katkısını "${topName}" (${topQty} adet) sağlıyor.`,
        highlights: [
          `Haftalık beklenen net kâr: ${fmtTl(profitTl)}`,
          'Hafta sonu süt ve kahvaltılık talebi +%22 yükseliyor',
          'Yavaş satan 2 üründe %15 indirimle nakit dönüşü önerildi',
        ],
        actions: [
          { label: 'Ürünler & Stok Ekranı', type: 'navigate', targetTab: 'products' },
        ],
      };
    }

    if (q.includes('siparis') || q.includes('bugun') || q.includes('stok') || q.includes('kritik')) {
      return {
        text: `Bugün toplam ${crit} kritik ürün için yaklaşık ${fmtTl(needTl)} tutarında sipariş öneriyorum. Öncelik 2 günün altında stoğu kalan süt ve zeytinyağı kalemlerinde.`,
        highlights: [
          'Günlük Tam Yağlı Süt 1L: 48 Adet (2 günlük stok kaldı)',
          'Kovadan Yoğurt 1,5kg: 20 Adet (2 günlük stok kaldı)',
          'Bu alımla tahmini ciro kaybı önleniyor',
        ],
        actions: [
          { label: 'Siparişlere Git', type: 'navigate', targetTab: 'orders' },
          { label: 'Uyarıları İncele', type: 'navigate', targetTab: 'alerts' },
        ],
      };
    }

    if (q.includes('csv') || q.includes('excel') || q.includes('yukle') || q.includes('tahmin')) {
      return {
        text: 'Güncel satış ve stok listenizi yükleyerek tahmin doğruluğunu hemen artırabilirsiniz. Kurulum sihirbazı sütunlarınızı otomatik eşleştirir.',
        actions: [{ label: 'Veri Sihirbazını Aç', type: 'open_wizard' }],
      };
    }

    return {
      text: `Şu an ${crit} kritik ürün ve ${fmtTl(needTl)} tahmini sipariş ihtiyacınız var. Haftalık beklenen net kârınız ${fmtTl(profitTl)}. Detaylar için ilgili ekrana geçebilirsiniz.`,
      actions: [
        { label: 'Siparişlere Git', type: 'navigate', targetTab: 'orders' },
        { label: 'Ürünler & Stok', type: 'navigate', targetTab: 'products' },
      ],
    };
  }

  // --- PERAKENDE / ZİNCİR MARKET ---
  if (mode === 'zincir_market') {
    const branches = ctx.criticalBranchNames?.length
      ? ctx.criticalBranchNames
      : ['Ankara Yenimahalle', 'Antalya Muratpaşa', 'Gaziantep Şahinbey'];
    const expiryCount = ctx.openExpiryLotsCount ?? 4;
    const expiryTl = ctx.expiryRiskTl ?? 48200;

    if (q.includes('skt') || q.includes('fire') || q.includes('bozul') || q.includes('indirim')) {
      return {
        text: `Şu an ağ genelinde SKT riski taşıyan ${expiryCount} açık parti var (toplam ${fmtTl(expiryTl)} değerinde). İlk aksiyon Bursa Nilüfer şubesindeki yoğurt ve süt partilerinde olmalı.`,
        highlights: [
          'Probiyotik Yoğurt 750g: Son 3 gün — %20 indirim önerisi',
          'Hızlı satan şubeye kaydırma ile +%65 fire önleme',
        ],
        actions: [
          { label: 'SKT & Fire Ekranına Git', type: 'navigate', targetTab: 'waste' },
          { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
        ],
      };
    }

    if (q.includes('transfer') || q.includes('tasi') || q.includes('onumuzdeki') || q.includes('depo')) {
      return {
        text: 'Önümüzdeki hafta için en kârlı 2 şubeler arası transfer planı hazır. Yeni dış alım yerine mevcut fazlayı taşımak nakliyede %34 tasarruf sağlar.',
        highlights: [
          'İzmir Depo → Ankara Şube: 180 Adet Zeytinyağı 2L (+₺38.700 net etki)',
          'İstanbul Merkez → Gaziantep Şube: 120 Adet Ayçiçek Yağı 5L',
        ],
        actions: [
          { label: 'Transfer Emri Oluştur', type: 'navigate', targetTab: 'transfer' },
          { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
        ],
      };
    }

    if (q.includes('acik') || q.includes('sube') || q.includes('kritik') || q.includes('stok')) {
      return {
        text: `Acil müdahale bekleyen ${branches.length} şube %35 doluluk eşiğinin altında: ${branches.join(', ')}.`,
        highlights: [
          'Ankara Yenimahalle: %28 doluluk — 1 günlük zeytinyağı stoğu',
          'Antalya Muratpaşa: Hafta sonu talebi +%24 yukarıda',
          'Transfer önerisi ile 24 saat içinde denge sağlanabilir',
        ],
        actions: [
          { label: 'Şube Haritasını Aç', type: 'navigate', targetTab: 'map' },
          { label: 'Transfer Emri Oluştur', type: 'navigate', targetTab: 'transfer' },
        ],
      };
    }

    if (q.includes('tahmin') || q.includes('kar') || q.includes('siparis')) {
      return {
        text: `Aktif model ${ctx.pendingDecisionsCount ?? 6} yeni optimizasyon kararı üretti. Hafta sonu yağışlı hava ve maaş günü etkisiyle taze gıda talebi +%14 artacak.`,
        actions: [
          { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
          { label: 'Tahminlere Git', type: 'navigate', targetTab: 'forecasts' },
        ],
      };
    }

    return {
      text: `Şube ağında ${branches.length} kritik şube, ${expiryCount} SKT riskli parti ve ${ctx.pendingDecisionsCount ?? 6} bekleyen karar bulunuyor. Hangisini önce açmamı istersiniz?`,
      actions: [
        { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
        { label: 'Transfer Emri Oluştur', type: 'navigate', targetTab: 'transfer' },
      ],
    };
  }

  // --- E-TİCARET (STOKLU) ---
  if (mode === 'eticaret_stoklu') {
    const returnPct = ctx.ecomReturnRatePct ?? 8.4;
    const topReturn = ctx.topReturnProduct || 'Deri Omuz Çantası (Kahve)';
    const lowStockAd = ctx.lowStockAdProduct || 'Keten Midi Elbise (M / Bej)';

    if (q.includes('iade') || q.includes('donus') || q.includes('degisim')) {
      return {
        text: `Genel iade oranınız %${returnPct.toFixed(1)}. En yüksek iade oranı "${topReturn}" (%14,2) ürününde görülüyor; ana neden kalıp ve renk beklentisi farkı.`,
        highlights: [
          'Kargo + geri alım ek maliyeti aylık ₺18.600',
          'Ürün açıklama ve ölçü tablosu güncellemesi öneriliyor',
        ],
        actions: [
          { label: 'İadeler Sekmesine Git', type: 'navigate', targetTab: 'returns' },
          { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
        ],
      };
    }

    if (q.includes('reklam') || q.includes('durdur') || q.includes('stok az') || q.includes('tuken')) {
      return {
        text: `Dikkat: "${lowStockAd}" ürününde aktif reklam açık olmasına rağmen stok 2 günün altına indi. Bütçe israfını önlemek için reklamı geçici olarak durdurun.`,
        highlights: [
          'Tahmini korunan reklam bütçesi: +₺9.200',
          'Yeni üretim PO süresi 9 gün — acil sipariş önerildi',
        ],
        actions: [
          { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
          { label: 'Tedarik & PO Planı', type: 'navigate', targetTab: 'po' },
        ],
      };
    }

    if (q.includes('efsane') || q.includes('cuma') || q.includes('kampanya') || q.includes('simulasyon') || q.includes('tahmin')) {
      return {
        text: 'Efsane Cuma (%30 indirim + %40 reklam artışı) simülasyonu hazır: Tahmini talep 2,4 katına çıkıyor. Mevcut stok 4. günde tükenebilir.',
        highlights: [
          'Gereken ek üretim adedi: +620 varyant',
          'Tahmini ek net kâr: +₺148.000',
          'En geç sipariş tarihi: 6 gün içinde',
        ],
        actions: [
          { label: 'Kampanya Planlayıcıyı Aç', type: 'navigate', targetTab: 'campaigns' },
          { label: 'Tedarik & PO Planı', type: 'navigate', targetTab: 'po' },
        ],
      };
    }

    return {
      text: `4 kanalda senkronizasyon aktif. İade oranı %${returnPct.toFixed(1)} seviyesinde; "${lowStockAd}" reklam koruması bekliyor.`,
      actions: [
        { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
        { label: 'Kampanya Planlayıcı', type: 'navigate', targetTab: 'campaigns' },
      ],
    };
  }

  // --- DROPSHIPPING ---
  if (q.includes('biten') || q.includes('stok') || q.includes('tedarik') || q.includes('anomali')) {
    return {
      text: '2 üründe kritik tedarikçi stok düşüşü tespit edildi. İptal ve olumsuz yorum riskini önlemek için otomatik durdurma veya yedek tedarikçi öneriyorum.',
      highlights: [
        'Taşınabilir Mini Blender: 18 adet kaldı (2 gün içinde bitebilir)',
        'Araç İçi Kablosuz Şarj: Ana tedarikçide 0 — yedek tedarikçi hazır',
      ],
      actions: [
        { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
        { label: 'Tedarikçileri Gör', type: 'navigate', targetTab: 'suppliers' },
      ],
    };
  }

  if (q.includes('marj') || q.includes('kar') || q.includes('dus') || q.includes('zarar')) {
    return {
      text: 'Kargo zammı ve reklam maliyeti artışı nedeniyle 3 üründe net kâr marjı hedef %18 sınırının altına düştü.',
      highlights: [
        'Manyetik Telefon Standı Pro: Marj %11,2 (alış fiyatı +%11 arttı)',
        'Akıllı Saat Kordonu Seti: Yüksek iade (%12,8) kârı eritiyor',
      ],
      actions: [
        { label: 'Kârlılık Analizine Git', type: 'navigate', targetTab: 'profit' },
        { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
      ],
    };
  }

  if (q.includes('trend') || q.includes('firsat') || q.includes('oner') || q.includes('tahmin')) {
    return {
      text: 'Son 14 günde arama hızı ve tedarikçi kapasitesi dengeli 2 yükselen fırsat ürünü yakaladım:',
      highlights: [
        'LED Masa Lambası Dokunmatik: Talep +%34 · Teslim 4 gün · Tahmini marj %29',
        'Mini Termal Etiket Yazıcı: Talep +%27 · İade %3,1 · Yüksek dönüşüm',
      ],
      actions: [
        { label: 'Trend Tahminlerini Aç', type: 'navigate', targetTab: 'trends' },
      ],
    };
  }

  return {
    text: 'Tedarikçi stok anomalileri, düşen kâr marjları veya yükselen fırsat ürünlerini anında inceleyebilirim. Hangi raporla devam edelim?',
    actions: [
      { label: 'Trend Tahminlerini Aç', type: 'navigate', targetTab: 'trends' },
      { label: 'Karar Kutusuna Git', type: 'navigate', targetTab: 'decisions' },
    ],
  };
}

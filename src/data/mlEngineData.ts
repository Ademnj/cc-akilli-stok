import type { CustomerCategory } from '../types/domain';

export type MlAlgorithmId = 'xgboost' | 'lightgbm' | 'sarima' | 'prophet';
export type AutomationMode = 'suggest' | 'semi_auto' | 'full_auto';

export interface DataSourceItem {
  id: string;
  name: string;
  categoryLabel: string;
  status: 'active' | 'pending';
  lastSync: string;
  recordCount: string;
  description: string;
}

export interface ShapFactorWeight {
  label: string;
  weightPct: number;
  direction: 'positive' | 'negative' | 'neutral';
  note: string;
}

export interface MlModelProfile {
  id: MlAlgorithmId;
  name: string;
  shortDesc: string;
  accuracyPct: number;
  wapePct: number;
  rmse: number;
  lastTrainedAt: string;
  factors: ShapFactorWeight[];
}

export interface MlEngineState {
  selectedModel: MlAlgorithmId;
  automationMode: AutomationMode;
  metricsByModel: Record<MlAlgorithmId, MlModelProfile>;
  dataSourcesByCategory: Record<CustomerCategory, DataSourceItem[]>;
}

export const INITIAL_ML_MODELS: Record<MlAlgorithmId, MlModelProfile> = {
  xgboost: {
    id: 'xgboost',
    name: 'XGBoost',
    shortDesc: 'Hava durumu, kampanya ve fiyat esnekliğini birlikte işleyen ana tahmin modeli.',
    accuracyPct: 91.3,
    wapePct: 8.7,
    rmse: 14.2,
    lastTrainedAt: '24 Ara 2026 · 04:15',
    factors: [
      { label: 'Mevsimsellik', weightPct: 32, direction: 'positive', note: 'Kış ve yılbaşı talep eğrisi' },
      { label: 'Hafta Sonu', weightPct: 24, direction: 'positive', note: 'Cuma–Pazar yoğunluk artışı' },
      { label: 'Kampanya', weightPct: 19, direction: 'positive', note: 'İndirim ve reklam pikleri' },
      { label: 'Hava Durumu', weightPct: 15, direction: 'positive', note: 'Yağışlı gün sepet değişimi' },
      { label: 'Tedarik Süresi', weightPct: 10, direction: 'negative', note: 'Gecikme tampon düzeltmesi' },
    ],
  },
  lightgbm: {
    id: 'lightgbm',
    name: 'LightGBM',
    shortDesc: 'Yüksek SKU hacminde hızlı eğitim ve şube kırılımlı talep tahmini için ideal.',
    accuracyPct: 90.8,
    wapePct: 9.2,
    rmse: 15.1,
    lastTrainedAt: '23 Ara 2026 · 22:40',
    factors: [
      { label: 'Kampanya', weightPct: 29, direction: 'positive', note: 'Pazaryeri flaş indirim etkisi' },
      { label: 'Mevsimsellik', weightPct: 26, direction: 'positive', note: 'Aylık dönem salınımları' },
      { label: 'Hafta Sonu', weightPct: 21, direction: 'positive', note: 'Haftalık tekrar eden ritim' },
      { label: 'Tedarik Süresi', weightPct: 14, direction: 'negative', note: 'Lead time kaynaklı kayma' },
      { label: 'Hava Durumu', weightPct: 10, direction: 'positive', note: 'Bölgesel sıcaklık değişimi' },
    ],
  },
  sarima: {
    id: 'sarima',
    name: 'SARIMA',
    shortDesc: 'Düzenli satış geçmişi olan temel gıda ve günlük tüketim ürünlerinde istatistiksel model.',
    accuracyPct: 88.6,
    wapePct: 11.4,
    rmse: 18.7,
    lastTrainedAt: '22 Ara 2026 · 03:00',
    factors: [
      { label: 'Mevsimsellik', weightPct: 44, direction: 'positive', note: 'Tarihsel yıllık tekrar' },
      { label: 'Hafta Sonu', weightPct: 28, direction: 'positive', note: '7 günlük periyot ağırlığı' },
      { label: 'Tedarik Süresi', weightPct: 12, direction: 'negative', note: 'Sabit güvenlik stoğu' },
      { label: 'Kampanya', weightPct: 9, direction: 'neutral', note: 'Dışsal etki sınırlı' },
      { label: 'Hava Durumu', weightPct: 7, direction: 'neutral', note: 'Düşük duyarlılık' },
    ],
  },
  prophet: {
    id: 'prophet',
    name: 'Prophet',
    shortDesc: 'Resmi tatiller, bayramlar ve sezon geçişlerinde açıklanabilir trend ayrıştırma modeli.',
    accuracyPct: 89.4,
    wapePct: 10.6,
    rmse: 17.3,
    lastTrainedAt: '23 Ara 2026 · 05:10',
    factors: [
      { label: 'Mevsimsellik', weightPct: 36, direction: 'positive', note: 'Uzun dönem trend bileşeni' },
      { label: 'Hafta Sonu', weightPct: 22, direction: 'positive', note: 'Haftalık tatil etkisi' },
      { label: 'Kampanya', weightPct: 18, direction: 'positive', note: 'Özel gün / bayram artışı' },
      { label: 'Hava Durumu', weightPct: 14, direction: 'positive', note: 'Sıcaklık anomali düzeltmesi' },
      { label: 'Tedarik Süresi', weightPct: 10, direction: 'neutral', note: 'Standart teslim penceresi' },
    ],
  },
};

export function getInitialDataSources(category: CustomerCategory): DataSourceItem[] {
  switch (category) {
    case 'kucuk_isletme':
      return [
        {
          id: 'ds-sb-excel',
          name: 'Excel / CSV Satış Listesi',
          categoryLabel: 'Dosya Aktarımı',
          status: 'active',
          lastSync: 'Bugün 09:20',
          recordCount: '1.240 satır',
          description: 'Ürün, alış maliyeti ve kasa çıkış geçmişi.',
        },
        {
          id: 'ds-sb-pos',
          name: 'POS / Kasa Programı',
          categoryLabel: 'Yerel Entegrasyon',
          status: 'pending',
          lastSync: 'Henüz bağlanmadı',
          recordCount: '—',
          description: 'Barkod okuyuculu satış verisini günlük otomatik çeker.',
        },
      ];
    case 'zincir_market':
      return [
        {
          id: 'ds-ch-erp',
          name: 'POS / ERP (Logo & Netsis)',
          categoryLabel: 'Kurumsal ERP',
          status: 'active',
          lastSync: 'Bugün 10:12',
          recordCount: '148.620 hareket',
          description: '10 şube satış, irsaliye ve mal kabul kayıtları.',
        },
        {
          id: 'ds-ch-pos',
          name: 'Merkez Kasa / POS Ağı',
          categoryLabel: 'Canlı Akış',
          status: 'active',
          lastSync: '5 dk önce',
          recordCount: '10 şube bağlı',
          description: 'Anlık fiş bazlı raf tüketim verisi.',
        },
        {
          id: 'ds-ch-csv',
          name: 'Excel / CSV Toptancı Fiyat Listesi',
          categoryLabel: 'Dosya Aktarımı',
          status: 'active',
          lastSync: 'Dün 18:45',
          recordCount: '3.480 SKU',
          description: 'Aylık tedarikçi fiyat güncellemeleri ve iskontolar.',
        },
        {
          id: 'ds-ch-weather',
          name: 'Hava Durumu & Tatil Takvimi',
          categoryLabel: 'Dışsal Veri',
          status: 'active',
          lastSync: 'Bugün 06:00',
          recordCount: '81 il · 90 gün',
          description: 'Bölgesel yağış, sıcaklık ve resmi tatil sinyalleri.',
        },
      ];
    case 'eticaret_stoklu':
      return [
        {
          id: 'ds-ec-trendyol',
          name: 'Trendyol API',
          categoryLabel: 'Pazaryeri',
          status: 'active',
          lastSync: 'Bugün 10:42',
          recordCount: '1.428 SKU',
          description: 'Sipariş, iade, komisyon ve stok eşleme.',
        },
        {
          id: 'ds-ec-hb',
          name: 'Hepsiburada API',
          categoryLabel: 'Pazaryeri',
          status: 'active',
          lastSync: 'Bugün 10:39',
          recordCount: '1.190 SKU',
          description: 'Katalog fiyatları, kampanya ve teslimat SLA verisi.',
        },
        {
          id: 'ds-ec-amazon',
          name: 'Amazon TR API',
          categoryLabel: 'Pazaryeri',
          status: 'active',
          lastSync: 'Bugün 10:35',
          recordCount: '640 SKU',
          description: 'FBA/FBM stok ve buy-box fiyat sinyalleri.',
        },
        {
          id: 'ds-ec-shopify',
          name: 'Shopify Storefront',
          categoryLabel: 'Web Sitesi',
          status: 'active',
          lastSync: 'Bugün 10:44',
          recordCount: '1.428 SKU',
          description: 'Doğrudan web satışları ve sepet terk oranları.',
        },
        {
          id: 'ds-ec-erp',
          name: 'Excel / CSV & ERP',
          categoryLabel: 'Depo Maliyeti',
          status: 'pending',
          lastSync: '2 gün önce',
          recordCount: '420 maliyet satırı',
          description: 'Atölye üretim maliyetleri ve kumaş tedarik planı.',
        },
      ];
    case 'dropshipping':
      return [
        {
          id: 'ds-dr-shopify',
          name: 'Shopify',
          categoryLabel: 'Mağaza',
          status: 'active',
          lastSync: 'Bugün 10:48',
          recordCount: '312 aktif ürün',
          description: 'Anlık sipariş, iade ve dönüşüm verisi.',
        },
        {
          id: 'ds-dr-woo',
          name: 'WooCommerce',
          categoryLabel: 'Mağaza',
          status: 'pending',
          lastSync: 'Yetki bekleniyor',
          recordCount: '—',
          description: 'Alternatif mağaza sipariş ve stok senkronizasyonu.',
        },
        {
          id: 'ds-dr-cj',
          name: 'CJ Dropshipping',
          categoryLabel: 'Tedarikçi API',
          status: 'active',
          lastSync: 'Bugün 10:41',
          recordCount: '218 eşleşme',
          description: 'Stok miktarı, birim fiyat ve kargo SLA izleme.',
        },
        {
          id: 'ds-dr-ali',
          name: 'AliExpress',
          categoryLabel: 'Tedarikçi API',
          status: 'active',
          lastSync: 'Bugün 10:26',
          recordCount: '94 eşleşme',
          description: 'Fiyat dalgalanması ve teslimat gecikme sinyalleri.',
        },
      ];
  }
}

export function createInitialMlState(): MlEngineState {
  return {
    selectedModel: 'xgboost',
    automationMode: 'semi_auto',
    metricsByModel: { ...INITIAL_ML_MODELS },
    dataSourcesByCategory: {
      kucuk_isletme: getInitialDataSources('kucuk_isletme'),
      zincir_market: getInitialDataSources('zincir_market'),
      eticaret_stoklu: getInitialDataSources('eticaret_stoklu'),
      dropshipping: getInitialDataSources('dropshipping'),
    },
  };
}

export function retrainModelMetrics(profile: MlModelProfile, trainedAtLabel: string): MlModelProfile {
  const nextAccuracy = Math.min(96.8, Number((profile.accuracyPct + 0.4).toFixed(1)));
  const nextWape = Math.max(3.2, Number((100 - nextAccuracy).toFixed(1)));
  const nextRmse = Math.max(6.5, Number((profile.rmse - 0.6).toFixed(1)));
  return {
    ...profile,
    accuracyPct: nextAccuracy,
    wapePct: nextWape,
    rmse: nextRmse,
    lastTrainedAt: trainedAtLabel,
  };
}

// --- E-Ticaret (Stoklu): Tedarik & Siparişler (PO) ---
export interface EcomPurchaseOrder {
  id: string;
  poNumber: string;
  supplierName: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCostTl: number;
  leadTimeDays: number;
  currentStock: number;
  dailyVelocity: number;
  status: 'draft' | 'open' | 'received';
  etaLabel: string;
}

export function computeStockoutRisk(po: Pick<EcomPurchaseOrder, 'currentStock' | 'dailyVelocity' | 'leadTimeDays'>) {
  const daysLeft = Math.max(0, Math.floor(po.currentStock / Math.max(0.1, po.dailyVelocity)));
  const stockoutDays = Math.max(0, po.leadTimeDays - daysLeft);
  const daysUntilLatestOrder = daysLeft - po.leadTimeDays;
  return {
    daysLeft,
    stockoutDays,
    daysUntilLatestOrder,
    isUrgent: stockoutDays > 0,
  };
}

export const INITIAL_ECOM_PURCHASE_ORDERS: EcomPurchaseOrder[] = [
  {
    id: 'po-1',
    poNumber: 'PO-2026-412',
    supplierName: 'Ege Tekstil Atölyesi (İzmir)',
    productName: 'Keten Midi Elbise — Siyah / M',
    sku: 'ELB-SYH-M',
    quantity: 250,
    unitCostTl: 340,
    leadTimeDays: 30,
    currentStock: 126,
    dailyVelocity: 7,
    status: 'draft',
    etaLabel: 'Sipariş verilirse 30 gün',
  },
  {
    id: 'po-2',
    poNumber: 'PO-2026-409',
    supplierName: 'Marmara Örme Sanayi (Bursa)',
    productName: 'Oversize Pamuk Tişört — Beyaz / L',
    sku: 'TSH-BYZ-L',
    quantity: 400,
    unitCostTl: 118,
    leadTimeDays: 14,
    currentStock: 90,
    dailyVelocity: 9,
    status: 'open',
    etaLabel: '10 gün içinde teslim',
  },
  {
    id: 'po-3',
    poNumber: 'PO-2026-405',
    supplierName: 'Anadolu Ayakkabı Üretim (Konya)',
    productName: 'Deri Günlük Sneaker — Krem / 41',
    sku: 'SNK-KRM-41',
    quantity: 120,
    unitCostTl: 580,
    leadTimeDays: 21,
    currentStock: 135,
    dailyVelocity: 4.5,
    status: 'open',
    etaLabel: '6 gün içinde teslim',
  },
  {
    id: 'po-4',
    poNumber: 'PO-2026-398',
    supplierName: 'Kuzey Dış Giyim (İstanbul)',
    productName: 'Klasik Trençkot — Bej / S',
    sku: 'TRN-BEJ-S',
    quantity: 90,
    unitCostTl: 720,
    leadTimeDays: 24,
    currentStock: 21,
    dailyVelocity: 3,
    status: 'draft',
    etaLabel: 'Sipariş verilirse 24 gün',
  },
];

// --- Dropshipping: Tahminler & Trend Analizi ---
export interface DropshipTrendProduct {
  id: string;
  name: string;
  supplierName: string;
  trendSource: string;
  trendVelocityScore: number; // 0-100
  forecast14dOrders: number;
  supplierDailyCapacity: number;
  fulfillmentRiskScore: number; // 0-100 (higher = riskier)
  recommendation: string;
  tone: 'danger' | 'amber' | 'teal';
}

export const INITIAL_DROPSHIP_TRENDS: DropshipTrendProduct[] = [
  {
    id: 'dt-1',
    name: 'Taşınabilir Mini Espresso Makinesi',
    supplierName: 'CJ Dropshipping (AB Depo)',
    trendSource: 'TikTok & Reels (+%184)',
    trendVelocityScore: 94,
    forecast14dOrders: 620,
    supplierDailyCapacity: 32,
    fulfillmentRiskScore: 78,
    recommendation: 'Hemen yedek tedarikçi ata',
    tone: 'danger',
  },
  {
    id: 'dt-2',
    name: 'Manyetik Araç İçi Hızlı Şarj',
    supplierName: 'AliExpress Choice',
    trendSource: 'Meta Ads (+%96)',
    trendVelocityScore: 81,
    forecast14dOrders: 410,
    supplierDailyCapacity: 36,
    fulfillmentRiskScore: 52,
    recommendation: 'Reklam bütçesini kontrollü artır',
    tone: 'amber',
  },
  {
    id: 'dt-3',
    name: 'Akıllı LED Makyaj Aynası',
    supplierName: 'CJ Dropshipping (İstanbul Depo)',
    trendSource: 'Instagram (+%64)',
    trendVelocityScore: 72,
    forecast14dOrders: 280,
    supplierDailyCapacity: 48,
    fulfillmentRiskScore: 22,
    recommendation: 'Ölçeklemeye uygun',
    tone: 'teal',
  },
  {
    id: 'dt-4',
    name: 'Termal Boyun Masaj Cihazı',
    supplierName: 'AliExpress Standart',
    trendSource: 'Google Trends (+%118)',
    trendVelocityScore: 86,
    forecast14dOrders: 510,
    supplierDailyCapacity: 26,
    fulfillmentRiskScore: 84,
    recommendation: 'Kargo gecikmesi riski yüksek',
    tone: 'danger',
  },
];

export const DROPSHIP_14D_SERIES = Array.from({ length: 14 }, (_, idx) => {
  const day = idx + 1;
  const wave = Math.sin(idx * 0.65) * 18;
  const predicted = Math.round(92 + idx * 6.5 + wave);
  const supplierCapacity = 138;
  return {
    day: `G${day}`,
    tahminiSiparis: predicted,
    tedarikciKapasite: supplierCapacity,
  };
});

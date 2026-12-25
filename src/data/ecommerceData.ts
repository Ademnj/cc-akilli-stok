export interface EcomChannel {
  id: 'trendyol' | 'hepsiburada' | 'amazon' | 'shopify';
  name: string;
  connected: boolean;
  lastSync: string;
  commissionPct: number;
  revenueTl: number;
  netProfitTl: number;
  ordersCount: number;
}

export interface EcomSyncRow {
  id: string;
  sku: string;
  productName: string;
  warehouseStock: number;
  trendyolStock: number;
  hepsiburadaStock: number;
  shopifyStock: number;
  criticalThreshold: number;
  oversellLock: boolean;
  adActive: boolean;
  daysLeft: number;
}

export type EcomDecisionType = 'uretim' | 'fiyat' | 'reklam_durdur' | 'iade_incele';

export interface EcomDecisionItem {
  id: string;
  type: EcomDecisionType;
  typeLabel: string;
  sku: string;
  productName: string;
  marketplace: string;
  recommendedAction: string;
  quantity: number;
  unitLabel: string;
  unitProfitImpactTl: number;
  confidencePct: number;
  reasons: [string, string, string];
  status: 'pending' | 'approved' | 'snoozed';
}

export interface EcomAbcSku {
  sku: string;
  name: string;
  category: string;
  abc: 'A' | 'B' | 'C';
  xyz: 'X' | 'Y' | 'Z';
  tiedValueTl: number;
  sellThroughPct: number;
}

export interface EcomCampaignPreset {
  id: string;
  title: string;
  dateRange: string;
  discountPct: number;
  adBoostPct: number;
  demandMult: number;
}

export interface EcomReturnRow {
  id: string;
  sku: string;
  productName: string;
  variant: string;
  category: string;
  soldQty: number;
  returnedQty: number;
  returnAmountTl: number;
  shippingLossTl: number;
  mainReason: 'Beden Uymadı' | 'Hasarlı' | 'Beklentiyi Karşılamadı';
  netProfitImpactTl: number;
  underReview: boolean;
}

export interface EcomStockoutEta {
  sku: string;
  productName: string;
  variant: string;
  channel: string;
  currentStock: number;
  dailyVelocity: number;
  leadTimeDays: number;
  stockoutDate: string;
  latestOrderDate: string;
  urgent: boolean;
}

export const INITIAL_ECOM_CHANNELS: EcomChannel[] = [
  {
    id: 'trendyol',
    name: 'Trendyol',
    connected: true,
    lastSync: 'Bugün 10:42',
    commissionPct: 21.5,
    revenueTl: 642000,
    netProfitTl: 118400,
    ordersCount: 1284,
  },
  {
    id: 'hepsiburada',
    name: 'Hepsiburada',
    connected: true,
    lastSync: 'Bugün 10:39',
    commissionPct: 19.0,
    revenueTl: 418000,
    netProfitTl: 86200,
    ordersCount: 812,
  },
  {
    id: 'amazon',
    name: 'Amazon TR',
    connected: true,
    lastSync: 'Bugün 10:35',
    commissionPct: 15.0,
    revenueTl: 234000,
    netProfitTl: 62800,
    ordersCount: 416,
  },
  {
    id: 'shopify',
    name: 'Shopify',
    connected: true,
    lastSync: 'Bugün 10:44',
    commissionPct: 2.9,
    revenueTl: 312000,
    netProfitTl: 124500,
    ordersCount: 540,
  },
];

export const INITIAL_ECOM_SYNC_ROWS: EcomSyncRow[] = [
  {
    id: 'es-1',
    sku: 'ELB-SYH-M',
    productName: 'Keten Midi Elbise — Siyah / M',
    warehouseStock: 14,
    trendyolStock: 8,
    hepsiburadaStock: 4,
    shopifyStock: 2,
    criticalThreshold: 20,
    oversellLock: true,
    adActive: true,
    daysLeft: 2,
  },
  {
    id: 'es-2',
    sku: 'TSH-BYZ-L',
    productName: 'Oversize Pamuk Tişört — Beyaz / L',
    warehouseStock: 18,
    trendyolStock: 10,
    hepsiburadaStock: 5,
    shopifyStock: 3,
    criticalThreshold: 25,
    oversellLock: true,
    adActive: true,
    daysLeft: 2,
  },
  {
    id: 'es-3',
    sku: 'SNK-KRM-41',
    productName: 'Deri Günlük Sneaker — Krem / 41',
    warehouseStock: 64,
    trendyolStock: 32,
    hepsiburadaStock: 18,
    shopifyStock: 14,
    criticalThreshold: 15,
    oversellLock: true,
    adActive: true,
    daysLeft: 14,
  },
  {
    id: 'es-4',
    sku: 'JNS-MVI-32',
    productName: 'Slim Fit Jean Pantolon — Mavi / 32',
    warehouseStock: 46,
    trendyolStock: 22,
    hepsiburadaStock: 14,
    shopifyStock: 10,
    criticalThreshold: 18,
    oversellLock: false,
    adActive: false,
    daysLeft: 9,
  },
  {
    id: 'es-5',
    sku: 'TRN-BEJ-S',
    productName: 'Klasik Trençkot — Bej / S',
    warehouseStock: 9,
    trendyolStock: 5,
    hepsiburadaStock: 2,
    shopifyStock: 2,
    criticalThreshold: 12,
    oversellLock: true,
    adActive: true,
    daysLeft: 3,
  },
  {
    id: 'es-6',
    sku: 'CNT-TBK-STD',
    productName: 'Süet Omuz Çantası — Taba / Tek Beden',
    warehouseStock: 38,
    trendyolStock: 16,
    hepsiburadaStock: 12,
    shopifyStock: 10,
    criticalThreshold: 10,
    oversellLock: true,
    adActive: false,
    daysLeft: 18,
  },
];

export const TOP_FIVE_VARIANTS = [
  { name: 'Oversize Pamuk Tişört · Beyaz / M', sold: '842 adet', channel: 'Trendyol & Shopify' },
  { name: 'Keten Midi Elbise · Siyah / M', sold: '618 adet', channel: 'Trendyol' },
  { name: 'Deri Günlük Sneaker · Krem / 41', sold: '494 adet', channel: 'Hepsiburada' },
  { name: 'Slim Fit Jean · Koyu Mavi / 32', sold: '412 adet', channel: 'Amazon & Trendyol' },
  { name: 'Klasik Trençkot · Bej / L', sold: '326 adet', channel: 'Shopify' },
];

export const INITIAL_ECOM_DECISIONS: EcomDecisionItem[] = [
  {
    id: 'ed-1',
    type: 'reklam_durdur',
    typeLabel: 'Reklamı Durdur (Stok Az)',
    sku: 'ELB-SYH-M',
    productName: 'Keten Midi Elbise — Siyah / M',
    marketplace: 'Trendyol',
    recommendedAction: 'Sponsorlu reklam bütçesini geçici duraklat',
    quantity: 14,
    unitLabel: 'Adet Kaldı',
    unitProfitImpactTl: 1240,
    confidencePct: 96,
    reasons: [
      'Reklam açık ancak stok 2 günde tükenecek',
      'İptal cezası ve puan kaybı riski yüksek',
      'Üretimden yeni parti 6 gün sonra girecek',
    ],
    status: 'pending',
  },
  {
    id: 'ed-2',
    type: 'uretim',
    typeLabel: 'Yeniden Sipariş (Üretim)',
    sku: 'TSH-BYZ-SERIES',
    productName: 'Oversize Pamuk Tişört — Beyaz (Seri)',
    marketplace: 'Tüm Kanallar',
    recommendedAction: 'Size curve oranına göre atölye siparişi aç',
    quantity: 200,
    unitLabel: 'Adet',
    unitProfitImpactTl: 195,
    confidencePct: 93,
    reasons: [
      'Son 14 günde satış hızı %34 yükseldi',
      'M ve L bedenleri 2 gün içinde sıfırlanıyor',
      'Önerilen dağılım: 70 M, 60 L, 40 S, 30 XL',
    ],
    status: 'pending',
  },
  {
    id: 'ed-3',
    type: 'fiyat',
    typeLabel: 'Fiyat / Komisyon Düzelt',
    sku: 'JNS-MVI-32',
    productName: 'Slim Fit Jean Pantolon — Mavi / 32',
    marketplace: 'Trendyol',
    recommendedAction: 'Satış fiyatını ₺849 → ₺899 seviyesine çek',
    quantity: 46,
    unitLabel: 'Adet',
    unitProfitImpactTl: 42,
    confidencePct: 90,
    reasons: [
      '%21,5 komisyon ve yeni kargo baremi marjı ezdi',
      'Rakip fiyat ortalaması ₺925 seviyesinde',
      'Dönüşüm hızı etkilenmeden kâr artışı sağlanır',
    ],
    status: 'pending',
  },
  {
    id: 'ed-4',
    type: 'iade_incele',
    typeLabel: 'İade İncele',
    sku: 'TRN-BEJ-S',
    productName: 'Klasik Trençkot — Bej / S',
    marketplace: 'Hepsiburada',
    recommendedAction: 'Beden kalıbı notu ve görsel tablosunu güncelle',
    quantity: 38,
    unitLabel: 'İade Vakası',
    unitProfitImpactTl: 265,
    confidencePct: 92,
    reasons: [
      'İade oranı %28,4 (kategori ortalaması %11)',
      'İadelerin %74’ü "Beden Uymadı" kaynaklı',
      'Gidiş-dönüş kargo zararı kârı eritiyor',
    ],
    status: 'pending',
  },
  {
    id: 'ed-5',
    type: 'uretim',
    typeLabel: 'Yeniden Sipariş (Üretim)',
    sku: 'SNK-KRM-41',
    productName: 'Deri Günlük Sneaker — Krem / 41',
    marketplace: 'Amazon & Shopify',
    recommendedAction: 'Yılbaşı kampanyası öncesi ek stok ayır',
    quantity: 80,
    unitLabel: 'Çift',
    unitProfitImpactTl: 340,
    confidencePct: 89,
    reasons: [
      'En yüksek net kâr bırakan 3. SKU',
      'Tedarik süresi 12 gün, şimdi sipariş ideal',
      'İade oranı yalnızca %4,2 (düşük)',
    ],
    status: 'pending',
  },
];

export const ECOM_ABC_SKUS: EcomAbcSku[] = [
  { sku: 'TSH-BYZ-M', name: 'Oversize Pamuk Tişört · Beyaz / M', category: 'Üst Giyim', abc: 'A', xyz: 'X', tiedValueTl: 184000, sellThroughPct: 88 },
  { sku: 'ELB-SYH-M', name: 'Keten Midi Elbise · Siyah / M', category: 'Elbise', abc: 'A', xyz: 'Y', tiedValueTl: 142000, sellThroughPct: 81 },
  { sku: 'SNK-KRM-41', name: 'Deri Günlük Sneaker · Krem / 41', category: 'Ayakkabı', abc: 'A', xyz: 'X', tiedValueTl: 210000, sellThroughPct: 84 },
  { sku: 'TRN-BEJ-S', name: 'Klasik Trençkot · Bej / S', category: 'Dış Giyim', abc: 'A', xyz: 'Z', tiedValueTl: 96000, sellThroughPct: 62 },
  { sku: 'JNS-MVI-32', name: 'Slim Fit Jean · Mavi / 32', category: 'Alt Giyim', abc: 'B', xyz: 'X', tiedValueTl: 118000, sellThroughPct: 76 },
  { sku: 'CNT-TBK-STD', name: 'Süet Omuz Çantası · Taba', category: 'Aksesuar', abc: 'B', xyz: 'Y', tiedValueTl: 74000, sellThroughPct: 69 },
  { sku: 'GMK-LAC-L', name: 'Oxford Gömlek · Lacivert / L', category: 'Üst Giyim', abc: 'B', xyz: 'Z', tiedValueTl: 48000, sellThroughPct: 44 },
  { sku: 'CKT-HAKI-M', name: 'Bomber Ceket · Haki / M', category: 'Dış Giyim', abc: 'C', xyz: 'X', tiedValueTl: 32000, sellThroughPct: 58 },
  { sku: 'ATQ-GRI-STD', name: 'Örme Şal · Gri / Tek Beden', category: 'Aksesuar', abc: 'C', xyz: 'Y', tiedValueTl: 21000, sellThroughPct: 39 },
  { sku: 'BYK-MOR-XL', name: 'Saten Bluz · Mor / XL', category: 'Üst Giyim', abc: 'C', xyz: 'Z', tiedValueTl: 29500, sellThroughPct: 18 },
];

export const INITIAL_CAMPAIGN_PRESETS: EcomCampaignPreset[] = [
  {
    id: 'cmp-bf',
    title: 'Efsane Cuma',
    dateRange: '24 – 30 Kasım',
    discountPct: 25,
    adBoostPct: 60,
    demandMult: 3.2,
  },
  {
    id: 'cmp-ny',
    title: 'Yılbaşı Fırsatları',
    dateRange: '20 – 31 Aralık',
    discountPct: 15,
    adBoostPct: 40,
    demandMult: 2.3,
  },
  {
    id: 'cmp-se',
    title: 'Sezon Sonu Eritme',
    dateRange: '15 – 28 Şubat',
    discountPct: 40,
    adBoostPct: 20,
    demandMult: 2.6,
  },
];

export const INITIAL_ECOM_RETURNS: EcomReturnRow[] = [
  {
    id: 'ret-1',
    sku: 'TRN-BEJ-S',
    productName: 'Klasik Trençkot',
    variant: 'Bej / S',
    category: 'Dış Giyim',
    soldQty: 134,
    returnedQty: 38,
    returnAmountTl: 72200,
    shippingLossTl: 4180,
    mainReason: 'Beden Uymadı',
    netProfitImpactTl: -19400,
    underReview: false,
  },
  {
    id: 'ret-2',
    sku: 'ELB-SYH-M',
    productName: 'Keten Midi Elbise',
    variant: 'Siyah / M',
    category: 'Elbise',
    soldQty: 298,
    returnedQty: 44,
    returnAmountTl: 52360,
    shippingLossTl: 4840,
    mainReason: 'Beden Uymadı',
    netProfitImpactTl: -14250,
    underReview: false,
  },
  {
    id: 'ret-3',
    sku: 'BYK-MOR-XL',
    productName: 'Saten Bluz',
    variant: 'Mor / XL',
    category: 'Üst Giyim',
    soldQty: 86,
    returnedQty: 19,
    returnAmountTl: 16910,
    shippingLossTl: 2090,
    mainReason: 'Beklentiyi Karşılamadı',
    netProfitImpactTl: -6840,
    underReview: false,
  },
  {
    id: 'ret-4',
    sku: 'CNT-TBK-STD',
    productName: 'Süet Omuz Çantası',
    variant: 'Taba / Tek Beden',
    category: 'Aksesuar',
    soldQty: 142,
    returnedQty: 11,
    returnAmountTl: 14850,
    shippingLossTl: 1210,
    mainReason: 'Hasarlı',
    netProfitImpactTl: -4950,
    underReview: true,
  },
  {
    id: 'ret-5',
    sku: 'JNS-MVI-32',
    productName: 'Slim Fit Jean Pantolon',
    variant: 'Mavi / 32',
    category: 'Alt Giyim',
    soldQty: 240,
    returnedQty: 26,
    returnAmountTl: 22074,
    shippingLossTl: 2860,
    mainReason: 'Beden Uymadı',
    netProfitImpactTl: -7620,
    underReview: false,
  },
];

export const ECOM_STOCKOUT_ETAS: EcomStockoutEta[] = [
  { sku: 'ELB-SYH-M', productName: 'Keten Midi Elbise', variant: 'Siyah / M', channel: 'Trendyol', currentStock: 14, dailyVelocity: 7, leadTimeDays: 6, stockoutDate: '27 Ara', latestOrderDate: 'Gecikti (Bugün)', urgent: true },
  { sku: 'TSH-BYZ-L', productName: 'Oversize Pamuk Tişört', variant: 'Beyaz / L', channel: 'Tüm Kanallar', currentStock: 18, dailyVelocity: 9, leadTimeDays: 5, stockoutDate: '27 Ara', latestOrderDate: 'Bugün', urgent: true },
  { sku: 'TRN-BEJ-S', productName: 'Klasik Trençkot', variant: 'Bej / S', channel: 'Shopify', currentStock: 9, dailyVelocity: 3, leadTimeDays: 8, stockoutDate: '28 Ara', latestOrderDate: 'Bugün', urgent: true },
  { sku: 'JNS-MVI-32', productName: 'Slim Fit Jean Pantolon', variant: 'Mavi / 32', channel: 'Hepsiburada', currentStock: 46, dailyVelocity: 5, leadTimeDays: 7, stockoutDate: '03 Oca', latestOrderDate: '27 Ara', urgent: false },
  { sku: 'SNK-KRM-41', productName: 'Deri Günlük Sneaker', variant: 'Krem / 41', channel: 'Amazon TR', currentStock: 64, dailyVelocity: 4.5, leadTimeDays: 10, stockoutDate: '08 Oca', latestOrderDate: '29 Ara', urgent: false },
];

export function formatEcomTl(value: number): string {
  const abs = Math.abs(Math.round(value)).toLocaleString('tr-TR');
  return value < 0 ? `-₺${abs}` : `₺${abs}`;
}

export function buildEcomForecastSeries(
  horizonDays: 7 | 30 | 90,
  channelMult: number
): Array<{
  day: string;
  gerceklesen: number | null;
  tahmin: number;
  note?: string;
}> {
  const points = horizonDays === 7 ? 7 : 12;
  const base = 180 * channelMult;

  return Array.from({ length: points }).map((_, idx) => {
    const label =
      horizonDays === 7
        ? ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][idx]
        : horizonDays === 30
          ? `${idx * 2 + 1} Ara`
          : `Hafta ${idx + 1}`;

    const isCampaign = (horizonDays === 30 && idx === 6) || (horizonDays === 90 && idx === 8);
    const isStockout = (horizonDays === 30 && idx === 3) || (horizonDays === 7 && idx === 4);

    const wave = Math.sin(idx * 0.85) * 0.16;
    const tahmin = Math.round(base * (1 + wave + (isCampaign ? 0.55 : 0)));
    const hasActual = idx < Math.ceil(points * 0.65);
    const gerceklesen = hasActual
      ? isStockout
        ? Math.round(tahmin * 0.35)
        : Math.round(tahmin * (0.94 + (idx % 3) * 0.05))
      : null;

    let note: string | undefined;
    if (isCampaign) note = 'Kampanya Günü (+%55)';
    else if (isStockout) note = 'Stoksuz Kalındı';

    return { day: label, gerceklesen, tahmin, note };
  });
}

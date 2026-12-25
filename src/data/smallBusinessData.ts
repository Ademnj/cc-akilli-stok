export interface SmallBizProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  supplierId: string;
  currentStock: number;
  criticalThreshold: number;
  dailySalesRate: number;
  unitCostTl: number;
  salePriceTl: number;
  monthlySoldQty: number;
  daysWithoutSale: number;
  unitLabel: string;
}

export interface SmallBizSupplier {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  visitDay: string;
  paymentTermLabel: string;
}

export interface OrderItemLine {
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  unitLabel: string;
  unitCostTl: number;
}

export type OrderGroupStatus = 'suggested' | 'active' | 'completed';

export interface SmallBizOrderGroup {
  id: string;
  supplierId: string;
  status: OrderGroupStatus;
  createdAt: string;
  expectedDelivery: string;
  completedAt?: string;
  note?: string;
  items: OrderItemLine[];
}

export type AlertCategory = 'kritik_stok' | 'olu_stok' | 'fiyat_degisimi';
export type AlertRisk = 'Yüksek' | 'Orta';
export type AlertStatus = 'open' | 'added_to_order' | 'dismissed';

export interface SmallBizAlert {
  id: string;
  category: AlertCategory;
  risk: AlertRisk;
  title: string;
  description: string;
  timestamp: string;
  estimatedImpactTl: number;
  productId?: string;
  supplierId?: string;
  suggestedQty?: number;
  status: AlertStatus;
}

export interface CalendarEvent {
  id: string;
  dateLabel: string;
  dayShort: string;
  title: string;
  supplierName: string;
  amountTl?: number;
  type: 'payment' | 'delivery';
}

export interface BusinessSettings {
  businessName: string;
  address: string;
  currency: 'TRY' | 'USD' | 'EUR';
  defaultLeadDays: number;
  notifications: {
    whatsappCriticalStock: boolean;
    whatsappOrderReminder: boolean;
    emailWeeklySummary: boolean;
    emailPriceChanges: boolean;
    smsUrgentDelay: boolean;
  };
}

export const INITIAL_SUPPLIERS: SmallBizSupplier[] = [
  {
    id: 'sup-anadolu',
    name: 'Anadolu Toptan Gıda',
    contactName: 'Murat Kaya',
    phone: '0532 411 28 90',
    visitDay: 'Salı & Cuma',
    paymentTermLabel: '14 Gün Vade',
  },
  {
    id: 'sup-marmara',
    name: 'Marmara İçecek Dağıtım',
    contactName: 'Selin Demir',
    phone: '0533 604 19 44',
    visitDay: 'Çarşamba',
    paymentTermLabel: 'Peşin / Havale',
  },
  {
    id: 'sup-ege',
    name: 'Ege Süt & Şarküteri',
    contactName: 'Kemal Öztürk',
    phone: '0544 218 77 12',
    visitDay: 'Pazartesi & Perşembe',
    paymentTermLabel: '7 Gün Vade',
  },
  {
    id: 'sup-temiz',
    name: 'Yıldız Temizlik & Ambalaj',
    contactName: 'Ayşe Yılmaz',
    phone: '0535 890 61 05',
    visitDay: 'Perşembe',
    paymentTermLabel: '21 Gün Vade',
  },
];

export const INITIAL_PRODUCTS: SmallBizProduct[] = [
  {
    id: 'p-1',
    sku: 'SUT-101',
    name: 'Günlük Tam Yağlı Süt 1L',
    category: 'Süt & Kahvaltılık',
    supplierId: 'sup-ege',
    currentStock: 14,
    criticalThreshold: 25,
    dailySalesRate: 9,
    unitCostTl: 29,
    salePriceTl: 39.5,
    monthlySoldQty: 270,
    daysWithoutSale: 0,
    unitLabel: 'Adet',
  },
  {
    id: 'p-2',
    sku: 'ZYT-204',
    name: 'Sızma Zeytinyağı 1L',
    category: 'Temel Gıda',
    supplierId: 'sup-anadolu',
    currentStock: 5,
    criticalThreshold: 12,
    dailySalesRate: 2.5,
    unitCostTl: 245,
    salePriceTl: 325,
    monthlySoldQty: 75,
    daysWithoutSale: 0,
    unitLabel: 'Adet',
  },
  {
    id: 'p-3',
    sku: 'KHV-302',
    name: 'Türk Kahvesi 100g',
    category: 'İçecek',
    supplierId: 'sup-marmara',
    currentStock: 18,
    criticalThreshold: 30,
    dailySalesRate: 7,
    unitCostTl: 31,
    salePriceTl: 44,
    monthlySoldQty: 210,
    daysWithoutSale: 0,
    unitLabel: 'Adet',
  },
  {
    id: 'p-4',
    sku: 'CAY-118',
    name: 'Rize Siyah Çay 1kg',
    category: 'İçecek',
    supplierId: 'sup-marmara',
    currentStock: 8,
    criticalThreshold: 15,
    dailySalesRate: 3,
    unitCostTl: 165,
    salePriceTl: 219,
    monthlySoldQty: 96,
    daysWithoutSale: 0,
    unitLabel: 'Paket',
  },
  {
    id: 'p-5',
    sku: 'YGR-205',
    name: 'Kovadan Yoğurt 1,5kg',
    category: 'Süt & Kahvaltılık',
    supplierId: 'sup-ege',
    currentStock: 9,
    criticalThreshold: 16,
    dailySalesRate: 4.5,
    unitCostTl: 64,
    salePriceTl: 88,
    monthlySoldQty: 138,
    daysWithoutSale: 0,
    unitLabel: 'Adet',
  },
  {
    id: 'p-6',
    sku: 'MKR-412',
    name: 'Burgu Makarna 500g',
    category: 'Temel Gıda',
    supplierId: 'sup-anadolu',
    currentStock: 56,
    criticalThreshold: 24,
    dailySalesRate: 6,
    unitCostTl: 16,
    salePriceTl: 24.5,
    monthlySoldQty: 182,
    daysWithoutSale: 0,
    unitLabel: 'Paket',
  },
  {
    id: 'p-7',
    sku: 'PYN-109',
    name: 'Tam Yağlı Beyaz Peynir 500g',
    category: 'Süt & Kahvaltılık',
    supplierId: 'sup-ege',
    currentStock: 22,
    criticalThreshold: 14,
    dailySalesRate: 3.2,
    unitCostTl: 92,
    salePriceTl: 129,
    monthlySoldQty: 94,
    daysWithoutSale: 0,
    unitLabel: 'Adet',
  },
  {
    id: 'p-8',
    sku: 'SEK-501',
    name: 'Toz Şeker 5kg',
    category: 'Temel Gıda',
    supplierId: 'sup-anadolu',
    currentStock: 19,
    criticalThreshold: 10,
    dailySalesRate: 1.5,
    unitCostTl: 148,
    salePriceTl: 189,
    monthlySoldQty: 45,
    daysWithoutSale: 1,
    unitLabel: 'Torba',
  },
  {
    id: 'p-9',
    sku: 'DTJ-701',
    name: 'Bulaşık Deterjanı Limon 750ml',
    category: 'Temizlik',
    supplierId: 'sup-temiz',
    currentStock: 6,
    criticalThreshold: 12,
    dailySalesRate: 2.2,
    unitCostTl: 41,
    salePriceTl: 59,
    monthlySoldQty: 66,
    daysWithoutSale: 0,
    unitLabel: 'Adet',
  },
  {
    id: 'p-10',
    sku: 'KGT-709',
    name: 'Kağıt Havlu 6lı Paket',
    category: 'Temizlik',
    supplierId: 'sup-temiz',
    currentStock: 28,
    criticalThreshold: 14,
    dailySalesRate: 2.8,
    unitCostTl: 72,
    salePriceTl: 99,
    monthlySoldQty: 84,
    daysWithoutSale: 0,
    unitLabel: 'Paket',
  },
  {
    id: 'p-11',
    sku: 'SRS-880',
    name: 'Glutensiz Chia Bisküvi 150g',
    category: 'Atıştırmalık',
    supplierId: 'sup-anadolu',
    currentStock: 34,
    criticalThreshold: 8,
    dailySalesRate: 0.2,
    unitCostTl: 38,
    salePriceTl: 56,
    monthlySoldQty: 5,
    daysWithoutSale: 19,
    unitLabel: 'Paket',
  },
  {
    id: 'p-12',
    sku: 'ICE-891',
    name: 'Buzlu Yeşil Çay Şeftali 1L',
    category: 'İçecek',
    supplierId: 'sup-marmara',
    currentStock: 27,
    criticalThreshold: 10,
    dailySalesRate: 0.3,
    unitCostTl: 26,
    salePriceTl: 39,
    monthlySoldQty: 8,
    daysWithoutSale: 14,
    unitLabel: 'Adet',
  },
];

export const INITIAL_ORDERS: SmallBizOrderGroup[] = [
  {
    id: 'ord-sug-1',
    supplierId: 'sup-ege',
    status: 'suggested',
    createdAt: 'Bugün 08:30',
    expectedDelivery: 'Pazartesi sabah',
    note: 'Hafta sonu süt ve yoğurt tüketimi arttığı için önerildi.',
    items: [
      {
        productId: 'p-1',
        sku: 'SUT-101',
        productName: 'Günlük Tam Yağlı Süt 1L',
        quantity: 48,
        unitLabel: 'Adet',
        unitCostTl: 29,
      },
      {
        productId: 'p-5',
        sku: 'YGR-205',
        productName: 'Kovadan Yoğurt 1,5kg',
        quantity: 20,
        unitLabel: 'Adet',
        unitCostTl: 64,
      },
    ],
  },
  {
    id: 'ord-sug-2',
    supplierId: 'sup-anadolu',
    status: 'suggested',
    createdAt: 'Bugün 08:30',
    expectedDelivery: 'Salı öğleden önce',
    note: 'Zeytinyağı kritik eşiğin altına indi.',
    items: [
      {
        productId: 'p-2',
        sku: 'ZYT-204',
        productName: 'Sızma Zeytinyağı 1L',
        quantity: 18,
        unitLabel: 'Adet',
        unitCostTl: 245,
      },
    ],
  },
  {
    id: 'ord-sug-3',
    supplierId: 'sup-marmara',
    status: 'suggested',
    createdAt: 'Bugün 08:30',
    expectedDelivery: 'Çarşamba',
    note: 'Türk kahvesi ve çay stokları 3 gün içinde bitecek.',
    items: [
      {
        productId: 'p-3',
        sku: 'KHV-302',
        productName: 'Türk Kahvesi 100g',
        quantity: 40,
        unitLabel: 'Adet',
        unitCostTl: 31,
      },
      {
        productId: 'p-4',
        sku: 'CAY-118',
        productName: 'Rize Siyah Çay 1kg',
        quantity: 16,
        unitLabel: 'Paket',
        unitCostTl: 165,
      },
    ],
  },
  {
    id: 'ord-act-1',
    supplierId: 'sup-temiz',
    status: 'active',
    createdAt: 'Dün 14:20',
    expectedDelivery: 'Perşembe 11:00',
    note: 'Toptancıdan kargo teyidi alındı.',
    items: [
      {
        productId: 'p-9',
        sku: 'DTJ-701',
        productName: 'Bulaşık Deterjanı Limon 750ml',
        quantity: 24,
        unitLabel: 'Adet',
        unitCostTl: 41,
      },
      {
        productId: 'p-10',
        sku: 'KGT-709',
        productName: 'Kağıt Havlu 6lı Paket',
        quantity: 12,
        unitLabel: 'Paket',
        unitCostTl: 72,
      },
    ],
  },
  {
    id: 'ord-done-1',
    supplierId: 'sup-anadolu',
    status: 'completed',
    createdAt: '19 Ara',
    expectedDelivery: '21 Ara',
    completedAt: '21 Ara 10:15',
    note: 'Eksiksiz teslim alındı, rafa işlendi.',
    items: [
      {
        productId: 'p-6',
        sku: 'MKR-412',
        productName: 'Burgu Makarna 500g',
        quantity: 40,
        unitLabel: 'Paket',
        unitCostTl: 16,
      },
      {
        productId: 'p-8',
        sku: 'SEK-501',
        productName: 'Toz Şeker 5kg',
        quantity: 15,
        unitLabel: 'Torba',
        unitCostTl: 148,
      },
    ],
  },
];

export const INITIAL_ALERTS: SmallBizAlert[] = [
  {
    id: 'alt-1',
    category: 'kritik_stok',
    risk: 'Yüksek',
    title: 'Sızma Zeytinyağı 1L (2 günlük stok kaldı)',
    description: 'Mevcut 5 adet ürün mevcut satış hızıyla hafta sonunu çıkarmaz. Acil sipariş öneriliyor.',
    timestamp: 'Bugün 09:15',
    estimatedImpactTl: 5850,
    productId: 'p-2',
    supplierId: 'sup-anadolu',
    suggestedQty: 18,
    status: 'open',
  },
  {
    id: 'alt-2',
    category: 'kritik_stok',
    risk: 'Yüksek',
    title: 'Günlük Tam Yağlı Süt 1L kritik eşiğin altında',
    description: 'Stok 14 adede düştü (kritik eşik: 25). Günlük ortalama 9 adet satılıyor.',
    timestamp: 'Bugün 08:40',
    estimatedImpactTl: 3200,
    productId: 'p-1',
    supplierId: 'sup-ege',
    suggestedQty: 48,
    status: 'open',
  },
  {
    id: 'alt-3',
    category: 'kritik_stok',
    risk: 'Orta',
    title: 'Rize Siyah Çay 1kg ve Türk Kahvesi azalıyor',
    description: 'Marmara İçecek Çarşamba servisi öncesi listeye eklemeniz tavsiye edilir.',
    timestamp: 'Bugün 08:10',
    estimatedImpactTl: 2640,
    productId: 'p-4',
    supplierId: 'sup-marmara',
    suggestedQty: 16,
    status: 'open',
  },
  {
    id: 'alt-4',
    category: 'olu_stok',
    risk: 'Orta',
    title: 'Glutensiz Chia Bisküvi 19 gündür satılmadı',
    description: 'Rafta 34 paket bekliyor (bağlı tutar: ₺1.292). %20 etiket indirimiyle nakde çevirebilirsiniz.',
    timestamp: 'Dün 17:30',
    estimatedImpactTl: 1292,
    productId: 'p-11',
    supplierId: 'sup-anadolu',
    status: 'open',
  },
  {
    id: 'alt-5',
    category: 'olu_stok',
    risk: 'Orta',
    title: 'Buzlu Yeşil Çay Şeftali 14 gündür hareketsiz',
    description: '27 adet stokta bekliyor. Soğuk dolaptan çıkarıp kasa yanı kampanyasına alabilirsiniz.',
    timestamp: 'Dün 15:05',
    estimatedImpactTl: 702,
    productId: 'p-12',
    supplierId: 'sup-marmara',
    status: 'open',
  },
  {
    id: 'alt-6',
    category: 'fiyat_degisimi',
    risk: 'Yüksek',
    title: 'Sızma Zeytinyağı toptan alış fiyatı +%11 arttı',
    description: 'Anadolu Toptan yeni listede birim maliyeti ₺220 → ₺245 olarak güncelledi. Raf fiyatını kontrol edin.',
    timestamp: '2 Gün Önce',
    estimatedImpactTl: 1950,
    productId: 'p-2',
    supplierId: 'sup-anadolu',
    status: 'open',
  },
  {
    id: 'alt-7',
    category: 'fiyat_degisimi',
    risk: 'Orta',
    title: 'Bulaşık Deterjanı Limon toptan maliyetinde +%6 artış',
    description: 'Kâr marjınızın düşmemesi için satış fiyatını ₺59 → ₺62 bandına güncellemeniz önerilir.',
    timestamp: '3 Gün Önce',
    estimatedImpactTl: 480,
    productId: 'p-9',
    supplierId: 'sup-temiz',
    status: 'open',
  },
];

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'cal-1',
    dateLabel: 'Pazartesi',
    dayShort: '28 Ara',
    title: 'Taze Süt & Yoğurt Teslimatı',
    supplierName: 'Ege Süt & Şarküteri',
    type: 'delivery',
  },
  {
    id: 'cal-2',
    dateLabel: 'Salı',
    dayShort: '29 Ara',
    title: 'Toptancı Fatura Ödemesi',
    supplierName: 'Anadolu Toptan Gıda',
    amountTl: 8450,
    type: 'payment',
  },
  {
    id: 'cal-3',
    dateLabel: 'Çarşamba',
    dayShort: '30 Ara',
    title: 'İçecek & Çay Dağıtım Günü',
    supplierName: 'Marmara İçecek Dağıtım',
    type: 'delivery',
  },
  {
    id: 'cal-4',
    dateLabel: 'Perşembe',
    dayShort: '31 Ara',
    title: 'Vadeli Çek / Havale Kapanışı',
    supplierName: 'Yıldız Temizlik & Ambalaj',
    amountTl: 4120,
    type: 'payment',
  },
];

export const INITIAL_SETTINGS: BusinessSettings = {
  businessName: 'Yıldız Mahalle Marketi',
  address: 'Caferağa Mah. Moda Cad. No: 42/B Kadıköy / İstanbul',
  currency: 'TRY',
  defaultLeadDays: 3,
  notifications: {
    whatsappCriticalStock: true,
    whatsappOrderReminder: true,
    emailWeeklySummary: true,
    emailPriceChanges: true,
    smsUrgentDelay: false,
  },
};

export function getCurrencySymbol(currency: BusinessSettings['currency']): string {
  if (currency === 'USD') return '$';
  if (currency === 'EUR') return '€';
  return '₺';
}

export function formatMoney(amount: number, currency: BusinessSettings['currency'] = 'TRY'): string {
  const sym = getCurrencySymbol(currency);
  return `${sym}${Math.round(amount).toLocaleString('tr-TR')}`;
}

export function calculateDaysLeft(product: SmallBizProduct): number {
  if (product.dailySalesRate <= 0) return 999;
  return Math.max(0, Math.round(product.currentStock / product.dailySalesRate));
}

export function getProductStockStatus(product: SmallBizProduct): {
  label: 'Kritik' | 'Dikkat' | 'Yavaş' | 'Yeterli';
  tone: 'danger' | 'amber' | 'slate' | 'teal';
} {
  const days = calculateDaysLeft(product);
  if (product.daysWithoutSale >= 14) {
    return { label: 'Yavaş', tone: 'slate' };
  }
  if (product.currentStock <= product.criticalThreshold || days <= 3) {
    return { label: 'Kritik', tone: 'danger' };
  }
  if (days <= 6) {
    return { label: 'Dikkat', tone: 'amber' };
  }
  return { label: 'Yeterli', tone: 'teal' };
}

export function calculateOrderTotal(order: SmallBizOrderGroup): number {
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitCostTl, 0);
}

export function formatWhatsAppOrderText(
  supplier: SmallBizSupplier | undefined,
  items: OrderItemLine[],
  businessName: string,
  currency: BusinessSettings['currency'] = 'TRY'
): string {
  const lines = [
    `Merhaba ${supplier?.contactName || supplier?.name || ''},`,
    `${businessName} olarak yeni sipariş listemiz aşağıdadır:`,
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.productName} (${item.sku}) — ${item.quantity} ${item.unitLabel}`
    ),
    '',
    `Tahmini Toplam: ${formatMoney(
      items.reduce((s, i) => s + i.quantity * i.unitCostTl, 0),
      currency
    )}`,
    'Uygun teslim saatini paylaşabilir misiniz? Teşekkürler.',
  ];
  return lines.join('\n');
}

export function computeTodayKpis(
  products: SmallBizProduct[],
  orders: SmallBizOrderGroup[]
): {
  estimatedNeedTl: number;
  criticalCount: number;
  weeklyNetProfitTl: number;
} {
  const suggestedTotal = orders
    .filter((o) => o.status === 'suggested')
    .reduce((sum, o) => sum + calculateOrderTotal(o), 0);

  const criticalCount = products.filter(
    (p) => getProductStockStatus(p).label === 'Kritik'
  ).length;

  const weeklyNetProfitTl = Math.round(
    products.reduce(
      (sum, p) => sum + p.dailySalesRate * 7 * Math.max(0, p.salePriceTl - p.unitCostTl),
      0
    )
  );

  return {
    estimatedNeedTl: suggestedTotal,
    criticalCount,
    weeklyNetProfitTl,
  };
}

export function generateProductsCsv(products: SmallBizProduct[]): string {
  const header = [
    'SKU',
    'UrunAdi',
    'Kategori',
    'MevcutStok',
    'KritikEsik',
    'BirimMaliyet',
    'SatisFiyati',
    'GunlukSatis',
    'Birim',
  ].join(',');

  const rows = products.map((p) =>
    [
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category.replace(/"/g, '""')}"`,
      p.currentStock,
      p.criticalThreshold,
      p.unitCostTl,
      p.salePriceTl,
      p.dailySalesRate,
      p.unitLabel,
    ].join(',')
  );

  return `\uFEFF${header}\n${rows.join('\n')}`;
}

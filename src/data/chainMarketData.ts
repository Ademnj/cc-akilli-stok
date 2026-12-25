export interface ChainBranch {
  id: string;
  name: string;
  city: string;
  region: string;
  type: 'Merkez Depo' | 'Bölge Depo' | 'Şube';
  x: number; // Turkey SVG map coordinate (0-1000)
  y: number; // Turkey SVG map coordinate (0-460)
  health: 'healthy' | 'overstock' | 'critical';
  occupancyPct: number;
  stockValueTl: number;
  turnoverRate: number;
  gmroi: number;
  criticalMissing: Array<{ sku: string; name: string; missingQty: number; daysOut: number }>;
  overstockedItems: Array<{ sku: string; name: string; excessQty: number; tiedValueTl: number }>;
}

export type ChainDecisionType = 'siparis' | 'transfer' | 'skt_indirim' | 'durdur';

export interface ChainDecisionItem {
  id: string;
  type: ChainDecisionType;
  typeLabel: string;
  sku: string;
  productName: string;
  routeLabel: string; // e.g., "İzmir Depo → Ankara Şube" or "Sütaş A.Ş. → İstanbul Merkez"
  quantity: number;
  unitLabel: string;
  unitImpactTl: number;
  confidencePct: number;
  reasons: [string, string, string];
  status: 'pending' | 'approved' | 'snoozed';
}

export interface ChainTransferItem {
  id: string;
  sku: string;
  productName: string;
  sourceBranchId: string;
  sourceBranchName: string;
  targetBranchId: string;
  targetBranchName: string;
  quantity: number;
  unitLabel: string;
  shippingCostTl: number;
  netSavingsTl: number;
  status: 'suggested' | 'in_transit' | 'delivered';
  eta?: string;
  carrier?: string;
  createdAt?: string;
}

export interface ChainExpiryLot {
  id: string;
  sku: string;
  productName: string;
  lotNo: string;
  category: 'Süt Ürünleri' | 'Manav' | 'Unlu Mamul' | 'Şarküteri';
  branchId: string;
  branchName: string;
  daysRemaining: number;
  qtyOnHand: number;
  riskValueTl: number;
  suggestedDiscountPct: 15 | 30 | 50;
  status: 'open' | 'discounted' | 'transferred';
}

export interface ChainSupplier {
  id: string;
  name: string;
  category: string;
  leadTimeDays: number;
  otifPct: number;
  cancelShortPct: number;
  score: number;
  status: 'İdeal' | 'Darboğaz Riski';
}

export interface DelayedActiveOrder {
  id: string;
  poNumber: string;
  supplierName: string;
  destination: string;
  itemsSummary: string;
  expectedDate: string;
  delayRiskDays: number;
  riskValueTl: number;
  reason: string;
  actionTaken?: 'reminded' | 'rerouted';
}

export interface AbcXyzCell {
  abc: 'A' | 'B' | 'C';
  xyz: 'X' | 'Y' | 'Z';
  productCount: number;
  tiedValueTl: number;
  note: string;
}

export interface ReadyReportMeta {
  id: 'branch_gmroi' | 'abc_xyz' | 'monthly_waste' | 'supplier_score';
  title: string;
  subtitle: string;
  period: string;
  recordCount: number;
}

export const INITIAL_CHAIN_BRANCHES: ChainBranch[] = [
  {
    id: 'br-ist-merkez',
    name: 'İstanbul Tuzla Merkez',
    city: 'İstanbul',
    region: 'Marmara',
    type: 'Merkez Depo',
    x: 245,
    y: 122,
    health: 'healthy',
    occupancyPct: 84,
    stockValueTl: 12450000,
    turnoverRate: 9.4,
    gmroi: 3.4,
    criticalMissing: [
      { sku: 'ZYT-209', name: 'Soğuk Sıkım Zeytinyağı 2L', missingQty: 140, daysOut: 2 },
      { sku: 'KHV-104', name: 'Organik Filtre Kahve 1kg', missingQty: 95, daysOut: 1 },
      { sku: 'BEZ-402', name: 'Bebek Bezi 4 Numara 80li', missingQty: 60, daysOut: 3 },
      { sku: 'SUT-012', name: 'Laktozsuz Süt 1L', missingQty: 180, daysOut: 2 },
      { sku: 'UNL-108', name: 'Ekşi Mayalı Tam Buğday', missingQty: 75, daysOut: 1 },
    ],
    overstockedItems: [
      { sku: 'CAY-312', name: 'Rize Siyah Çay 1kg', excessQty: 420, tiedValueTl: 75600 },
      { sku: 'MKR-211', name: 'Penne Makarna 500g', excessQty: 880, tiedValueTl: 14960 },
      { sku: 'SRK-502', name: 'Dana Sucuk 250g', excessQty: 160, tiedValueTl: 41600 },
      { sku: 'KGT-709', name: 'Kağıt Havlu 12li', excessQty: 210, tiedValueTl: 27300 },
      { sku: 'ICE-904', name: 'Maden Suyu 6lı Paket', excessQty: 540, tiedValueTl: 18900 },
    ],
  },
  {
    id: 'br-ank-sube',
    name: 'Ankara Yenimahalle Şube',
    city: 'Ankara',
    region: 'İç Anadolu',
    type: 'Şube',
    x: 415,
    y: 196,
    health: 'critical',
    occupancyPct: 28,
    stockValueTl: 2840000,
    turnoverRate: 5.1,
    gmroi: 1.9,
    criticalMissing: [
      { sku: 'ZYT-209', name: 'Soğuk Sıkım Zeytinyağı 2L', missingQty: 180, daysOut: 1 },
      { sku: 'YGR-088', name: 'Probiyotik Yoğurt 750g', missingQty: 210, daysOut: 0 },
      { sku: 'SUT-011', name: 'Günlük Süt 1L', missingQty: 320, daysOut: 1 },
      { sku: 'CAY-312', name: 'Rize Siyah Çay 1kg', missingQty: 160, daysOut: 2 },
      { sku: 'DTJ-701', name: 'Sıvı Çamaşır Deterjanı 3L', missingQty: 90, daysOut: 2 },
    ],
    overstockedItems: [
      { sku: 'SRS-441', name: 'Yulaf Ezmesi 500g', excessQty: 140, tiedValueTl: 7280 },
      { sku: 'ICE-812', name: 'Buzlu Kahve 250ml', excessQty: 220, tiedValueTl: 8360 },
      { sku: 'MNV-301', name: 'Kurutulmuş İncir 250g', excessQty: 95, tiedValueTl: 12350 },
      { sku: 'ATZ-112', name: 'Protein Bar Çikolatalı', excessQty: 180, tiedValueTl: 9900 },
      { sku: 'SLS-201', name: 'Acı Biber Sosu 300g', excessQty: 110, tiedValueTl: 5720 },
    ],
  },
  {
    id: 'br-izm-depo',
    name: 'İzmir Kemalpaşa Depo',
    city: 'İzmir',
    region: 'Ege',
    type: 'Bölge Depo',
    x: 155,
    y: 266,
    health: 'overstock',
    occupancyPct: 94,
    stockValueTl: 9680000,
    turnoverRate: 6.2,
    gmroi: 2.3,
    criticalMissing: [
      { sku: 'KAV-901', name: 'Kavurma Dilimli 200g', missingQty: 55, daysOut: 2 },
      { sku: 'BEZ-402', name: 'Bebek Bezi 4 Numara 80li', missingQty: 40, daysOut: 3 },
      { sku: 'UNL-119', name: 'Glutensiz Tost Ekmeği', missingQty: 65, daysOut: 2 },
      { sku: 'PYN-201', name: 'Ezine Peyniri 600g', missingQty: 80, daysOut: 2 },
      { sku: 'KHV-109', name: 'Espresso Çekirdek 1kg', missingQty: 30, daysOut: 3 },
    ],
    overstockedItems: [
      { sku: 'ZYT-209', name: 'Soğuk Sıkım Zeytinyağı 2L', excessQty: 640, tiedValueTl: 294400 },
      { sku: 'SUT-011', name: 'Günlük Süt 1L', excessQty: 780, tiedValueTl: 23400 },
      { sku: 'CAY-312', name: 'Rize Siyah Çay 1kg', excessQty: 390, tiedValueTl: 70200 },
      { sku: 'YGR-088', name: 'Probiyotik Yoğurt 750g', excessQty: 410, tiedValueTl: 26650 },
      { sku: 'KGT-709', name: 'Kağıt Havlu 12li', excessQty: 320, tiedValueTl: 41600 },
    ],
  },
  {
    id: 'br-brs-sube',
    name: 'Bursa Nilüfer Şube',
    city: 'Bursa',
    region: 'Marmara',
    type: 'Şube',
    x: 245,
    y: 176,
    health: 'healthy',
    occupancyPct: 72,
    stockValueTl: 3420000,
    turnoverRate: 8.6,
    gmroi: 3.1,
    criticalMissing: [
      { sku: 'SRK-405', name: 'Eski Kaşar 400g', missingQty: 45, daysOut: 2 },
      { sku: 'KHV-104', name: 'Organik Filtre Kahve 1kg', missingQty: 38, daysOut: 2 },
      { sku: 'MNV-109', name: 'Avokado (Adet)', missingQty: 90, daysOut: 1 },
      { sku: 'DTJ-701', name: 'Sıvı Çamaşır Deterjanı 3L', missingQty: 32, daysOut: 3 },
      { sku: 'ICE-209', name: 'Taze Sıkım Portakal Suyu', missingQty: 60, daysOut: 2 },
    ],
    overstockedItems: [
      { sku: 'MKR-211', name: 'Penne Makarna 500g', excessQty: 320, tiedValueTl: 5440 },
      { sku: 'SEK-501', name: 'Toz Şeker 5kg', excessQty: 85, tiedValueTl: 12750 },
      { sku: 'SLS-201', name: 'Domates Salçası 830g', excessQty: 140, tiedValueTl: 6860 },
      { sku: 'ICE-904', name: 'Maden Suyu 6lı Paket', excessQty: 260, tiedValueTl: 9100 },
      { sku: 'ATZ-201', name: 'Bitter Çikolata 80g', excessQty: 190, tiedValueTl: 6840 },
    ],
  },
  {
    id: 'br-ant-sube',
    name: 'Antalya Lara Şube',
    city: 'Antalya',
    region: 'Akdeniz',
    type: 'Şube',
    x: 332,
    y: 356,
    health: 'critical',
    occupancyPct: 31,
    stockValueTl: 2560000,
    turnoverRate: 8.9,
    gmroi: 2.8,
    criticalMissing: [
      { sku: 'ICE-904', name: 'Maden Suyu 6lı Paket', missingQty: 340, daysOut: 0 },
      { sku: 'ICE-812', name: 'Buzlu Kahve 250ml', missingQty: 260, daysOut: 1 },
      { sku: 'MNV-204', name: 'Sera Domates 1kg', missingQty: 190, daysOut: 1 },
      { sku: 'KGT-709', name: 'Kağıt Havlu 12li', missingQty: 110, daysOut: 2 },
      { sku: 'BEZ-402', name: 'Bebek Bezi 4 Numara 80li', missingQty: 75, daysOut: 2 },
    ],
    overstockedItems: [
      { sku: 'UNL-301', name: 'Kışlık Tarhana 500g', excessQty: 110, tiedValueTl: 6050 },
      { sku: 'CAY-109', name: 'Adaçayı Bitki Çayı', excessQty: 145, tiedValueTl: 4930 },
      { sku: 'SRK-502', name: 'Dana Sucuk 250g', excessQty: 55, tiedValueTl: 14300 },
      { sku: 'MKR-211', name: 'Penne Makarna 500g', excessQty: 210, tiedValueTl: 3570 },
      { sku: 'SRS-441', name: 'Yulaf Ezmesi 500g', excessQty: 80, tiedValueTl: 4160 },
    ],
  },
  {
    id: 'br-adn-sube',
    name: 'Adana Çukurova Şube',
    city: 'Adana',
    region: 'Akdeniz',
    type: 'Şube',
    x: 562,
    y: 332,
    health: 'healthy',
    occupancyPct: 68,
    stockValueTl: 2910000,
    turnoverRate: 7.8,
    gmroi: 2.9,
    criticalMissing: [
      { sku: 'ZYT-209', name: 'Soğuk Sıkım Zeytinyağı 2L', missingQty: 60, daysOut: 2 },
      { sku: 'PYN-201', name: 'Ezine Peyniri 600g', missingQty: 50, daysOut: 3 },
      { sku: 'DTJ-701', name: 'Sıvı Çamaşır Deterjanı 3L', missingQty: 40, daysOut: 2 },
      { sku: 'SUT-012', name: 'Laktozsuz Süt 1L', missingQty: 95, daysOut: 2 },
      { sku: 'UNL-108', name: 'Ekşi Mayalı Tam Buğday', missingQty: 50, daysOut: 1 },
    ],
    overstockedItems: [
      { sku: 'SLS-401', name: 'Acı Biber Salçası 830g', excessQty: 240, tiedValueTl: 14400 },
      { sku: 'ICE-904', name: 'Maden Suyu 6lı Paket', excessQty: 180, tiedValueTl: 6300 },
      { sku: 'SEK-501', name: 'Toz Şeker 5kg', excessQty: 70, tiedValueTl: 10500 },
      { sku: 'MKR-211', name: 'Penne Makarna 500g', excessQty: 290, tiedValueTl: 4930 },
      { sku: 'CAY-312', name: 'Rize Siyah Çay 1kg', excessQty: 120, tiedValueTl: 21600 },
    ],
  },
  {
    id: 'br-kny-sube',
    name: 'Konya Selçuklu Şube',
    city: 'Konya',
    region: 'İç Anadolu',
    type: 'Şube',
    x: 418,
    y: 288,
    health: 'overstock',
    occupancyPct: 91,
    stockValueTl: 3180000,
    turnoverRate: 4.4,
    gmroi: 1.7,
    criticalMissing: [
      { sku: 'KHV-104', name: 'Organik Filtre Kahve 1kg', missingQty: 30, daysOut: 3 },
      { sku: 'MNV-109', name: 'Avokado (Adet)', missingQty: 40, daysOut: 2 },
      { sku: 'ICE-209', name: 'Taze Sıkım Portakal Suyu', missingQty: 35, daysOut: 2 },
      { sku: 'UNL-119', name: 'Glutensiz Tost Ekmeği', missingQty: 28, daysOut: 3 },
      { sku: 'BEZ-402', name: 'Bebek Bezi 4 Numara 80li', missingQty: 25, daysOut: 3 },
    ],
    overstockedItems: [
      { sku: 'SEK-501', name: 'Toz Şeker 5kg', excessQty: 310, tiedValueTl: 46500 },
      { sku: 'MKR-211', name: 'Penne Makarna 500g', excessQty: 540, tiedValueTl: 9180 },
      { sku: 'UNL-401', name: 'Buğday Unu 5kg', excessQty: 280, tiedValueTl: 28000 },
      { sku: 'CAY-312', name: 'Rize Siyah Çay 1kg', excessQty: 210, tiedValueTl: 37800 },
      { sku: 'DTJ-701', name: 'Sıvı Çamaşır Deterjanı 3L', excessQty: 190, tiedValueTl: 32300 },
    ],
  },
  {
    id: 'br-gzt-sube',
    name: 'Gaziantep Şahinbey Şube',
    city: 'Gaziantep',
    region: 'Güneydoğu',
    type: 'Şube',
    x: 685,
    y: 334,
    health: 'critical',
    occupancyPct: 26,
    stockValueTl: 2120000,
    turnoverRate: 7.4,
    gmroi: 2.2,
    criticalMissing: [
      { sku: 'YGR-088', name: 'Probiyotik Yoğurt 750g', missingQty: 130, daysOut: 0 },
      { sku: 'SUT-011', name: 'Günlük Süt 1L', missingQty: 240, daysOut: 1 },
      { sku: 'BEZ-402', name: 'Bebek Bezi 4 Numara 80li', missingQty: 85, daysOut: 1 },
      { sku: 'KGT-709', name: 'Kağıt Havlu 12li', missingQty: 120, daysOut: 2 },
      { sku: 'ZYT-209', name: 'Soğuk Sıkım Zeytinyağı 2L', missingQty: 90, daysOut: 2 },
    ],
    overstockedItems: [
      { sku: 'SLS-401', name: 'Acı Biber Salçası 830g', excessQty: 160, tiedValueTl: 9600 },
      { sku: 'UNL-301', name: 'Baklavalık Yufka 800g', excessQty: 90, tiedValueTl: 5400 },
      { sku: 'SRS-441', name: 'Antep Fıstıklı Granola', excessQty: 75, tiedValueTl: 9750 },
      { sku: 'ATZ-112', name: 'Protein Bar Çikolatalı', excessQty: 60, tiedValueTl: 3300 },
      { sku: 'ICE-812', name: 'Soğuk Çay Limon 1L', excessQty: 110, tiedValueTl: 3960 },
    ],
  },
  {
    id: 'br-trb-sube',
    name: 'Trabzon Ortahisar Şube',
    city: 'Trabzon',
    region: 'Karadeniz',
    type: 'Şube',
    x: 730,
    y: 118,
    health: 'healthy',
    occupancyPct: 77,
    stockValueTl: 2390000,
    turnoverRate: 8.1,
    gmroi: 3.0,
    criticalMissing: [
      { sku: 'ZYT-209', name: 'Soğuk Sıkım Zeytinyağı 2L', missingQty: 45, daysOut: 2 },
      { sku: 'MNV-109', name: 'Muz İthal 1kg', missingQty: 70, daysOut: 1 },
      { sku: 'PYN-201', name: 'Ezine Peyniri 600g', missingQty: 40, daysOut: 3 },
      { sku: 'KHV-104', name: 'Organik Filtre Kahve 1kg', missingQty: 35, daysOut: 2 },
      { sku: 'ICE-209', name: 'Taze Sıkım Portakal Suyu', missingQty: 42, daysOut: 3 },
    ],
    overstockedItems: [
      { sku: 'CAY-312', name: 'Rize Siyah Çay 1kg', excessQty: 260, tiedValueTl: 46800 },
      { sku: 'SRK-502', name: 'Tereyağı Köy Tipi 500g', excessQty: 85, tiedValueTl: 18700 },
      { sku: 'UNL-401', name: 'Mısır Unu 1kg', excessQty: 170, tiedValueTl: 7650 },
      { sku: 'MKR-211', name: 'Penne Makarna 500g', excessQty: 210, tiedValueTl: 3570 },
      { sku: 'SEK-501', name: 'Toz Şeker 5kg', excessQty: 60, tiedValueTl: 9000 },
    ],
  },
  {
    id: 'br-sms-sube',
    name: 'Samsun Atakum Şube',
    city: 'Samsun',
    region: 'Karadeniz',
    type: 'Şube',
    x: 562,
    y: 108,
    health: 'healthy',
    occupancyPct: 63,
    stockValueTl: 2210000,
    turnoverRate: 7.9,
    gmroi: 2.7,
    criticalMissing: [
      { sku: 'SUT-011', name: 'Günlük Süt 1L', missingQty: 110, daysOut: 2 },
      { sku: 'YGR-088', name: 'Probiyotik Yoğurt 750g', missingQty: 65, daysOut: 2 },
      { sku: 'BEZ-402', name: 'Bebek Bezi 4 Numara 80li', missingQty: 40, daysOut: 3 },
      { sku: 'DTJ-701', name: 'Sıvı Çamaşır Deterjanı 3L', missingQty: 30, daysOut: 3 },
      { sku: 'UNL-108', name: 'Ekşi Mayalı Tam Buğday', missingQty: 35, daysOut: 2 },
    ],
    overstockedItems: [
      { sku: 'CAY-312', name: 'Rize Siyah Çay 1kg', excessQty: 150, tiedValueTl: 27000 },
      { sku: 'SEK-501', name: 'Toz Şeker 5kg', excessQty: 55, tiedValueTl: 8250 },
      { sku: 'MKR-211', name: 'Penne Makarna 500g', excessQty: 190, tiedValueTl: 3230 },
      { sku: 'ICE-904', name: 'Maden Suyu 6lı Paket', excessQty: 140, tiedValueTl: 4900 },
      { sku: 'KGT-709', name: 'Kağıt Havlu 12li', excessQty: 80, tiedValueTl: 10400 },
    ],
  },
];

export const INITIAL_CHAIN_DECISIONS: ChainDecisionItem[] = [
  {
    id: 'cd-1',
    type: 'transfer',
    typeLabel: 'Şubeler Arası Transfer',
    sku: 'ZYT-209',
    productName: 'Soğuk Sıkım Zeytinyağı 2L',
    routeLabel: 'İzmir Depo → Ankara Şube',
    quantity: 180,
    unitLabel: 'Adet',
    unitImpactTl: 215,
    confidencePct: 95,
    reasons: [
      'Ankara şubede 1 günlük kritik stok kaldı',
      'İzmir depoda 44 günlük fazla stok birikti',
      'Yeni alıma göre %34 nakliye tasarrufu',
    ],
    status: 'pending',
  },
  {
    id: 'cd-2',
    type: 'siparis',
    typeLabel: 'Otomatik Yenileme (Sipariş)',
    sku: 'KHV-104',
    productName: 'Organik Filtre Kahve 1kg',
    routeLabel: 'Kahve Dünyası Toptan → İstanbul Merkez',
    quantity: 360,
    unitLabel: 'Adet',
    unitImpactTl: 135,
    confidencePct: 94,
    reasons: [
      'Hafta sonu talebi %28 artış eğiliminde',
      'Tedarikçi ortalama teslimatı 4 gün',
      'Mevcut ağ kapsama süresi 3,2 gün',
    ],
    status: 'pending',
  },
  {
    id: 'cd-3',
    type: 'skt_indirim',
    typeLabel: 'SKT İndirim Önerisi',
    sku: 'YGR-088',
    productName: 'Probiyotik Yoğurt 750g (Lot #YT-224)',
    routeLabel: 'Konya Selçuklu Şube',
    quantity: 145,
    unitLabel: 'Adet',
    unitImpactTl: 52,
    confidencePct: 91,
    reasons: [
      'Son kullanma tarihine 3 gün kaldı',
      'Mevcut hızla 92 adet fireye dönüşecek',
      '%30 dinamik etiket indirimi öneriliyor',
    ],
    status: 'pending',
  },
  {
    id: 'cd-4',
    type: 'transfer',
    typeLabel: 'Şubeler Arası Transfer',
    sku: 'ICE-904',
    productName: 'Maden Suyu 6lı Paket',
    routeLabel: 'İstanbul Merkez → Antalya Lara Şube',
    quantity: 320,
    unitLabel: 'Paket',
    unitImpactTl: 34,
    confidencePct: 89,
    reasons: [
      'Antalya şubede stok tamamen tükendi',
      'İstanbul Merkez depoda 540 paket fazla',
      'Hava sıcaklığı nedeniyle talep +%40',
    ],
    status: 'pending',
  },
  {
    id: 'cd-5',
    type: 'durdur',
    typeLabel: 'Fiyat / Stok Durdurma',
    sku: 'SRS-441',
    productName: 'Glutensiz Yulaf Ezmesi 500g',
    routeLabel: 'Ege Tahıl A.Ş. → Tüm Şubeler',
    quantity: 120,
    unitLabel: 'Adet',
    unitImpactTl: 95,
    confidencePct: 88,
    reasons: [
      'Tedarikçi alış fiyatı %18 zamlandı',
      'Son 21 günde şube devir hızı %62 düştü',
      'Mevcut marj kurtarmadığı için yeni alım durdurulmalı',
    ],
    status: 'pending',
  },
  {
    id: 'cd-6',
    type: 'siparis',
    typeLabel: 'Otomatik Yenileme (Sipariş)',
    sku: 'BEZ-402',
    productName: 'Bebek Bezi 4 Numara 80li',
    routeLabel: 'Marmara Hijyen → Gaziantep & Antalya',
    quantity: 220,
    unitLabel: 'Paket',
    unitImpactTl: 118,
    confidencePct: 92,
    reasons: [
      'İki kritik şubede stok 2 gün altında',
      'Aylık maaş günü kampanyası yaklaşıyor',
      'Tedarikçi OTIF skoru %96 (güvenilir)',
    ],
    status: 'pending',
  },
];

export const INITIAL_CHAIN_TRANSFERS: ChainTransferItem[] = [
  {
    id: 'tr-1',
    sku: 'ZYT-209',
    productName: 'Soğuk Sıkım Zeytinyağı 2L',
    sourceBranchId: 'br-izm-depo',
    sourceBranchName: 'İzmir Kemalpaşa Depo',
    targetBranchId: 'br-ank-sube',
    targetBranchName: 'Ankara Yenimahalle Şube',
    quantity: 180,
    unitLabel: 'Adet',
    shippingCostTl: 4200,
    netSavingsTl: 34800,
    status: 'suggested',
  },
  {
    id: 'tr-2',
    sku: 'SUT-011',
    productName: 'Günlük Süt 1L',
    sourceBranchId: 'br-izm-depo',
    sourceBranchName: 'İzmir Kemalpaşa Depo',
    targetBranchId: 'br-gzt-sube',
    targetBranchName: 'Gaziantep Şahinbey Şube',
    quantity: 240,
    unitLabel: 'Adet',
    shippingCostTl: 3600,
    netSavingsTl: 19400,
    status: 'suggested',
  },
  {
    id: 'tr-3',
    sku: 'CAY-312',
    productName: 'Rize Siyah Çay 1kg',
    sourceBranchId: 'br-ist-merkez',
    sourceBranchName: 'İstanbul Tuzla Merkez',
    targetBranchId: 'br-ank-sube',
    targetBranchName: 'Ankara Yenimahalle Şube',
    quantity: 160,
    unitLabel: 'Paket',
    shippingCostTl: 2950,
    netSavingsTl: 22100,
    status: 'suggested',
  },
  {
    id: 'tr-4',
    sku: 'ICE-904',
    productName: 'Maden Suyu 6lı Paket',
    sourceBranchId: 'br-ist-merkez',
    sourceBranchName: 'İstanbul Tuzla Merkez',
    targetBranchId: 'br-ant-sube',
    targetBranchName: 'Antalya Lara Şube',
    quantity: 320,
    unitLabel: 'Paket',
    shippingCostTl: 4800,
    netSavingsTl: 15900,
    status: 'suggested',
  },
  {
    id: 'tr-5',
    sku: 'KGT-709',
    productName: 'Kağıt Havlu 12li',
    sourceBranchId: 'br-izm-depo',
    sourceBranchName: 'İzmir Kemalpaşa Depo',
    targetBranchId: 'br-ant-sube',
    targetBranchName: 'Antalya Lara Şube',
    quantity: 110,
    unitLabel: 'Paket',
    shippingCostTl: 2150,
    netSavingsTl: 11650,
    status: 'in_transit',
    eta: 'Yarın 09:30',
    carrier: 'Ege Lojistik Araç #14',
    createdAt: 'Bugün 07:15',
  },
  {
    id: 'tr-6',
    sku: 'DTJ-701',
    productName: 'Sıvı Çamaşır Deterjanı 3L',
    sourceBranchId: 'br-kny-sube',
    sourceBranchName: 'Konya Selçuklu Şube',
    targetBranchId: 'br-ank-sube',
    targetBranchName: 'Ankara Yenimahalle Şube',
    quantity: 90,
    unitLabel: 'Adet',
    shippingCostTl: 1650,
    netSavingsTl: 9420,
    status: 'in_transit',
    eta: 'Bugün 18:00',
    carrier: 'İç Anadolu Soğuk Zincir #08',
    createdAt: 'Dün 15:40',
  },
];

export const INITIAL_EXPIRY_LOTS: ChainExpiryLot[] = [
  {
    id: 'lot-1',
    sku: 'YGR-088',
    productName: 'Probiyotik Yoğurt 750g',
    lotNo: 'YT-2026-224',
    category: 'Süt Ürünleri',
    branchId: 'br-kny-sube',
    branchName: 'Konya Selçuklu Şube',
    daysRemaining: 2,
    qtyOnHand: 145,
    riskValueTl: 12325,
    suggestedDiscountPct: 50,
    status: 'open',
  },
  {
    id: 'lot-2',
    sku: 'SUT-011',
    productName: 'Günlük Tam Yağlı Süt 1L',
    lotNo: 'ST-2026-891',
    category: 'Süt Ürünleri',
    branchId: 'br-izm-depo',
    branchName: 'İzmir Kemalpaşa Depo',
    daysRemaining: 3,
    qtyOnHand: 310,
    riskValueTl: 11780,
    suggestedDiscountPct: 30,
    status: 'open',
  },
  {
    id: 'lot-3',
    sku: 'UNL-108',
    productName: 'Ekşi Mayalı Tam Buğday',
    lotNo: 'UN-2026-042',
    category: 'Unlu Mamul',
    branchId: 'br-ist-merkez',
    branchName: 'İstanbul Tuzla Merkez',
    daysRemaining: 1,
    qtyOnHand: 220,
    riskValueTl: 9900,
    suggestedDiscountPct: 50,
    status: 'open',
  },
  {
    id: 'lot-4',
    sku: 'MNV-204',
    productName: 'Organik Çilek 500g',
    lotNo: 'MN-2026-511',
    category: 'Manav',
    branchId: 'br-brs-sube',
    branchName: 'Bursa Nilüfer Şube',
    daysRemaining: 2,
    qtyOnHand: 95,
    riskValueTl: 8075,
    suggestedDiscountPct: 50,
    status: 'open',
  },
  {
    id: 'lot-5',
    sku: 'PYN-201',
    productName: 'Tam Yağlı Beyaz Peynir 500g',
    lotNo: 'PY-2026-318',
    category: 'Süt Ürünleri',
    branchId: 'br-adn-sube',
    branchName: 'Adana Çukurova Şube',
    daysRemaining: 5,
    qtyOnHand: 130,
    riskValueTl: 16900,
    suggestedDiscountPct: 15,
    status: 'open',
  },
  {
    id: 'lot-6',
    sku: 'SRK-405',
    productName: 'Hindi Füme Dilimli 150g',
    lotNo: 'SR-2026-109',
    category: 'Şarküteri',
    branchId: 'br-trb-sube',
    branchName: 'Trabzon Ortahisar Şube',
    daysRemaining: 6,
    qtyOnHand: 165,
    riskValueTl: 11220,
    suggestedDiscountPct: 15,
    status: 'open',
  },
  {
    id: 'lot-7',
    sku: 'MNV-109',
    productName: 'Avokado (Olgunlaşmış)',
    lotNo: 'MN-2026-530',
    category: 'Manav',
    branchId: 'br-sms-sube',
    branchName: 'Samsun Atakum Şube',
    daysRemaining: 4,
    qtyOnHand: 120,
    riskValueTl: 7440,
    suggestedDiscountPct: 30,
    status: 'open',
  },
];

export const INITIAL_CHAIN_SUPPLIERS: ChainSupplier[] = [
  {
    id: 'cs-1',
    name: 'Marmara Süt & Mandıra A.Ş.',
    category: 'Süt Ürünleri',
    leadTimeDays: 2,
    otifPct: 97.4,
    cancelShortPct: 0.8,
    score: 96,
    status: 'İdeal',
  },
  {
    id: 'cs-2',
    name: 'Anadolu Kuru Gıda Tedarik',
    category: 'Temel Gıda',
    leadTimeDays: 4,
    otifPct: 92.1,
    cancelShortPct: 2.3,
    score: 88,
    status: 'İdeal',
  },
  {
    id: 'cs-3',
    name: 'Ege Zeytin & Yağ Kooperatifi',
    category: 'Sıvı Yağ & Kahvaltılık',
    leadTimeDays: 7,
    otifPct: 74.6,
    cancelShortPct: 8.4,
    score: 64,
    status: 'Darboğaz Riski',
  },
  {
    id: 'cs-4',
    name: 'Karadeniz Çay & İçecek Dağıtım',
    category: 'İçecek',
    leadTimeDays: 3,
    otifPct: 94.8,
    cancelShortPct: 1.5,
    score: 92,
    status: 'İdeal',
  },
  {
    id: 'cs-5',
    name: 'Marmara Hijyen & Kağıt San.',
    category: 'Temizlik & Bebek',
    leadTimeDays: 6,
    otifPct: 78.2,
    cancelShortPct: 6.1,
    score: 69,
    status: 'Darboğaz Riski',
  },
  {
    id: 'cs-6',
    name: 'Akdeniz Sera & Manav Birliği',
    category: 'Manav',
    leadTimeDays: 1,
    otifPct: 91.5,
    cancelShortPct: 3.1,
    score: 84,
    status: 'İdeal',
  },
];

export const INITIAL_DELAYED_ORDERS: DelayedActiveOrder[] = [
  {
    id: 'do-1',
    poNumber: 'PO-2026-4812',
    supplierName: 'Ege Zeytin & Yağ Kooperatifi',
    destination: 'Ankara Yenimahalle Şube',
    itemsSummary: '320 Adet Soğuk Sıkım Zeytinyağı 2L',
    expectedDate: '26 Ara',
    delayRiskDays: 3,
    riskValueTl: 147200,
    reason: 'Ambalaj şişe hattında üretim aksaması bildirildi.',
  },
  {
    id: 'do-2',
    poNumber: 'PO-2026-4835',
    supplierName: 'Marmara Hijyen & Kağıt San.',
    destination: 'Gaziantep Şahinbey Şube',
    itemsSummary: '180 Paket Bebek Bezi 4 Numara 80li',
    expectedDate: '27 Ara',
    delayRiskDays: 2,
    riskValueTl: 68400,
    reason: 'Kargo aktarma merkezinde araç planlama gecikmesi.',
  },
];

export const ABC_XYZ_MATRIX: AbcXyzCell[] = [
  { abc: 'A', xyz: 'X', productCount: 148, tiedValueTl: 8420000, note: 'Otomatik günlük yenileme' },
  { abc: 'A', xyz: 'Y', productCount: 96, tiedValueTl: 5340000, note: 'Kampanya & hafta sonu odaklı' },
  { abc: 'A', xyz: 'Z', productCount: 34, tiedValueTl: 2680000, note: 'Yüksek güvenlik stoğu + yakın takip' },
  { abc: 'B', xyz: 'X', productCount: 214, tiedValueTl: 3890000, note: 'Standart haftalık planlama' },
  { abc: 'B', xyz: 'Y', productCount: 185, tiedValueTl: 2940000, note: 'Mevsimsel tampon stok' },
  { abc: 'B', xyz: 'Z', productCount: 82, tiedValueTl: 1520000, note: 'İade ve fire riski izlemesi' },
  { abc: 'C', xyz: 'X', productCount: 312, tiedValueTl: 1210000, note: 'Toplu ekonomik alım' },
  { abc: 'C', xyz: 'Y', productCount: 264, tiedValueTl: 940000, note: 'Düşük öncelikli otomatik alım' },
  { abc: 'C', xyz: 'Z', productCount: 195, tiedValueTl: 1490000, note: 'Eritme indirimi / listeden çıkarma adayı' },
];

export const READY_REPORTS: ReadyReportMeta[] = [
  {
    id: 'branch_gmroi',
    title: 'Şube Verimlilik & GMROI Raporu',
    subtitle: 'Tüm şubelerin stok devir hızı, doluluk oranı ve sermaye geri dönüş karşılaştırması.',
    period: 'Aralık 2026',
    recordCount: 10,
  },
  {
    id: 'abc_xyz',
    title: 'ABC-XYZ Stok Sınıfı Analizi',
    subtitle: 'Ürünlerin ciro katkısı ve talep oynaklığına göre 9 hücreli segmentasyon tablosu.',
    period: 'Son 90 Gün',
    recordCount: 9,
  },
  {
    id: 'monthly_waste',
    title: 'Aylık Fire ve Kayıp Raporu',
    subtitle: 'SKT kaynaklı risk tutarı, uygulanan dinamik indirimler ve önlenen zayiat özeti.',
    period: 'Aralık 2026',
    recordCount: 7,
  },
  {
    id: 'supplier_score',
    title: 'Tedarikçi Karne Raporu',
    subtitle: 'Lead time, OTIF oranı, iptal/eksik teslimat yüzdesi ve güvenilirlik skorları.',
    period: 'Son 6 Ay',
    recordCount: 6,
  },
];

export function formatChainTl(value: number): string {
  return `₺${Math.round(value).toLocaleString('tr-TR')}`;
}

export function buildForecastSeries(
  horizonDays: 7 | 30 | 90,
  categoryMultiplier: number,
  branchMultiplier: number
): Array<{
  day: string;
  gerceklesen: number | null;
  tahmin: number;
  etki?: string;
}> {
  const points = horizonDays === 7 ? 7 : horizonDays === 30 ? 12 : 12;
  const base = 1400 * categoryMultiplier * branchMultiplier;

  return Array.from({ length: points }).map((_, idx) => {
    const label =
      horizonDays === 7
        ? ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][idx]
        : horizonDays === 30
          ? `${idx * 2 + 1} Ara`
          : `Hafta ${idx + 1}`;

    const isWeekend = horizonDays === 7 && idx >= 5;
    const isCampaign = (horizonDays === 30 && idx === 6) || (horizonDays === 90 && idx === 7);
    const isWeather = (horizonDays === 30 && idx === 3) || (horizonDays === 90 && idx === 4);

    const wave = Math.sin(idx * 0.9) * 0.14;
    const multiplier = 1 + wave + (isWeekend ? 0.28 : 0) + (isCampaign ? 0.35 : 0) + (isWeather ? -0.14 : 0);
    const tahmin = Math.round(base * multiplier);
    const hasActual = idx < Math.ceil(points * 0.65);
    const gerceklesen = hasActual ? Math.round(tahmin * (0.95 + (idx % 3) * 0.04)) : null;

    let etki: string | undefined;
    if (isCampaign) etki = 'Bayram / Kampanya (+%35)';
    else if (isWeekend) etki = 'Hafta Sonu (+%28)';
    else if (isWeather) etki = 'Yağış / Hava Etkisi (-%14)';

    return { day: label, gerceklesen, tahmin, etki };
  });
}

export function buildReportCsv(
  reportId: ReadyReportMeta['id'],
  branches: ChainBranch[],
  lots: ChainExpiryLot[],
  suppliers: ChainSupplier[]
): string {
  if (reportId === 'branch_gmroi') {
    const header = 'Sube,Sehir,Bolge,DolulukPct,StokDegeriTL,DevirHizi,GMROI';
    const rows = branches.map(
      (b) => `"${b.name}",${b.city},"${b.region}",${b.occupancyPct},${b.stockValueTl},${b.turnoverRate},${b.gmroi}`
    );
    return `\uFEFF${header}\n${rows.join('\n')}`;
  }
  if (reportId === 'abc_xyz') {
    const header = 'Sinif,TalepDuzeni,UrunSayisi,BagliDegerTL,Oneri';
    const rows = ABC_XYZ_MATRIX.map(
      (c) => `${c.abc},${c.xyz},${c.productCount},${c.tiedValueTl},"${c.note}"`
    );
    return `\uFEFF${header}\n${rows.join('\n')}`;
  }
  if (reportId === 'monthly_waste') {
    const header = 'LotNo,SKU,Urun,Sube,Kategori,KalanGun,Adet,RiskTutariTL,OnerilenIndirimPct';
    const rows = lots.map(
      (l) => `${l.lotNo},${l.sku},"${l.productName}","${l.branchName}","${l.category}",${l.daysRemaining},${l.qtyOnHand},${l.riskValueTl},${l.suggestedDiscountPct}`
    );
    return `\uFEFF${header}\n${rows.join('\n')}`;
  }
  const header = 'Tedarikci,Kategori,LeadTimeGun,OTIFPct,IptalEksikPct,Skor,Durum';
  const rows = suppliers.map(
    (s) => `"${s.name}","${s.category}",${s.leadTimeDays},${s.otifPct},${s.cancelShortPct},${s.score},"${s.status}"`
  );
  return `\uFEFF${header}\n${rows.join('\n')}`;
}

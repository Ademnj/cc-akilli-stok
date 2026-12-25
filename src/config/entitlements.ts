import type {
  CustomerCategory,
  FeatureKey,
  PlanTier,
  PricingCategoryTab,
  SidebarNavItem,
} from '../types/domain';

export const CATEGORY_LABELS: Record<CustomerCategory, string> = {
  kucuk_isletme: 'Küçük İşletme',
  zincir_market: 'Perakende / Zincir Market',
  eticaret_stoklu: 'E-Ticaret (Stoklu)',
  dropshipping: 'Dropshipping',
};

export const PLAN_LABELS: Record<PlanTier, string> = {
  baslangic: 'Başlangıç',
  buyume: 'Büyüme',
  kurumsal: 'Kurumsal',
};

export function mapCategoryToPricingTab(category: CustomerCategory): PricingCategoryTab {
  if (category === 'kucuk_isletme') return 'kucuk_market';
  if (category === 'zincir_market') return 'zincir_market';
  if (category === 'eticaret_stoklu') return 'eticaret';
  return 'dropshipping';
}

export function getCategoryMenu(category: CustomerCategory): SidebarNavItem[] {
  switch (category) {
    case 'kucuk_isletme':
      return [
        {
          id: 'today',
          label: 'Bugün Ne Yapmalıyım',
          featureKey: 'overview',
          icon: 'CheckCircle2',
          summary: 'Bu hafta sipariş etmeniz gereken ürünler, kritik stok uyarıları ve kalan gün göstergesi.',
        },
        {
          id: 'products',
          label: 'Ürünler & Stok',
          featureKey: 'products_stock',
          icon: 'Package',
          summary: 'Tek depo stok listeniz, en çok/yavaş satanlar ve stokta bekleyen sermaye.',
        },
        {
          id: 'orders',
          label: 'Siparişler',
          featureKey: 'orders',
          icon: 'ShoppingCart',
          summary: 'Satış ve tedarikçi alım siparişleriniz, CSV/Excel ile toplu aktarım.',
        },
        {
          id: 'alerts',
          label: 'Uyarılar',
          featureKey: 'alerts',
          icon: 'Bell',
          summary: 'Kritik stok tükenme uyarıları ve geciken sipariş bildirimleri.',
        },
        {
          id: 'settings',
          label: 'Ayarlar',
          featureKey: 'settings',
          icon: 'Settings',
          summary: 'İşletme bilgileri, paket yönetimi ve veri içe aktarma tercihleri.',
        },
      ];

    case 'zincir_market':
      return [
        {
          id: 'overview',
          label: 'Genel Bakış',
          featureKey: 'overview',
          icon: 'LayoutDashboard',
          summary: 'Sell-through, stok devir hızı, GMROI ve şube performans özeti.',
        },
        {
          id: 'decisions',
          label: 'Karar Kutusu',
          featureKey: 'decision_box',
          icon: 'Sparkles',
          summary: 'Şube bazlı otomatik yenileme, transfer ve indirim kararları.',
        },
        {
          id: 'map',
          label: 'Depo & Şube Haritası',
          featureKey: 'store_map',
          icon: 'MapPin',
          summary: 'Türkiye haritasında şube stok sağlığı, kritik ürünler ve baloncuk görünümü.',
        },
        {
          id: 'transfer',
          label: 'Stok & Transfer',
          featureKey: 'stock_transfer',
          icon: 'ArrowLeftRight',
          summary: 'Şubeler arası ideal vs gerçek stok, yoldaki mal ve transfer optimizasyonu.',
        },
        {
          id: 'waste',
          label: 'SKT & Fire',
          featureKey: 'expiry_waste',
          icon: 'AlertTriangle',
          summary: 'Son kullanma tarihi yaklaşan ürünler, fire riski ve indirim önerileri.',
        },
        {
          id: 'network',
          label: 'Tedarik Ağı',
          featureKey: 'supply_network',
          icon: 'Network',
          summary: 'Tedarikçi, merkez depo ve şube akış grafiği, OTIF ve darboğaz tespiti.',
        },
        {
          id: 'forecasts',
          label: 'Tahminler',
          featureKey: 'advanced_forecast',
          icon: 'TrendingUp',
          summary: 'Ürün × şube × hafta hiyerarşik talep tahmini ve what-if simülasyonu.',
        },
        {
          id: 'reports',
          label: 'Raporlar',
          featureKey: 'reports',
          icon: 'BarChart3',
          summary: 'Stok yaşı dağılımı, GMROI ve şube bazlı verimlilik raporları.',
        },
        {
          id: 'settings_ml',
          label: 'Ayarlar & ML Motoru',
          featureKey: 'settings',
          icon: 'SlidersHorizontal',
          summary: 'POS/ERP bağlantıları, aktif ML algoritması, SHAP etken ağırlıkları ve otomasyon kuralları.',
        },
      ];

    case 'eticaret_stoklu':
      return [
        {
          id: 'overview',
          label: 'Genel Bakış',
          featureKey: 'overview',
          icon: 'LayoutDashboard',
          summary: 'Tüm satış kanallarından konsolide stok değeri, ciro ve dönüşüm özeti.',
        },
        {
          id: 'decisions',
          label: 'Karar Kutusu',
          featureKey: 'decision_box',
          icon: 'Sparkles',
          summary: 'Kampanya öncesi ek stok, yeniden sipariş ve ölü stok aksiyonları.',
        },
        {
          id: 'channels',
          label: 'Kanallar & Stok Senkronu',
          featureKey: 'channels_sync',
          icon: 'RefreshCw',
          summary: 'Web sitesi, Trendyol ve Hepsiburada stok senkronu ve aşırı satış koruması.',
        },
        {
          id: 'abc-xyz',
          label: 'ABC-XYZ',
          featureKey: 'abc_xyz',
          icon: 'Grid',
          summary: 'Değer (A/B/C) × talep değişkenliği (X/Y/Z) matrisi ve stok politikaları.',
        },
        {
          id: 'campaigns',
          label: 'Kampanya Planlayıcı',
          featureKey: 'campaign_planner',
          icon: 'CalendarRange',
          summary: 'Kasım indirimleri ve kampanya talep artışı tahmini, ölü stok analizi.',
        },
        {
          id: 'returns',
          label: 'İadeler',
          featureKey: 'returns_analytics',
          icon: 'RotateCcw',
          summary: 'İade oranı yüksek SKU analizi ve iadenin stoğa geri akış takibi.',
        },
        {
          id: 'forecasts',
          label: 'Tahminler',
          featureKey: 'advanced_forecast',
          icon: 'TrendingUp',
          summary: 'Sezonsallık, kampanya ve fiyat esnekliği özellikli XGBoost talep tahmini.',
        },
        {
          id: 'po',
          label: 'Tedarik & Siparişler (PO)',
          featureKey: 'orders',
          icon: 'ClipboardList',
          summary: 'Tedarikçi lead time takibi, açık satın alma emirleri ve en geç sipariş tarihi uyarısı.',
        },
        {
          id: 'settings_ml',
          label: 'Ayarlar & ML Motoru',
          featureKey: 'settings',
          icon: 'SlidersHorizontal',
          summary: 'Pazaryeri API bağlantıları, aktif ML modeli ve otomasyon seviyesi.',
        },
      ];

    case 'dropshipping':
      return [
        {
          id: 'overview',
          label: 'Genel Bakış',
          featureKey: 'overview',
          icon: 'LayoutDashboard',
          summary: 'Stoksuz satış cirosu, ortalama net marj ve tedarikçi risk özeti.',
        },
        {
          id: 'decisions',
          label: 'Karar Kutusu',
          featureKey: 'decision_box',
          icon: 'Sparkles',
          summary: 'Tedarikçi stoğu azalan ürünleri "Durdur" ve kârlı ürünleri öne çıkar önerileri.',
        },
        {
          id: 'profit',
          label: 'Kâr & Marj',
          featureKey: 'profit_margin',
          icon: 'Wallet',
          summary: 'Ürün maliyet, kargo, komisyon, reklam (CAC) ve iade sonrası net kâr analizi.',
        },
        {
          id: 'suppliers',
          label: 'Tedarikçiler',
          featureKey: 'suppliers_score',
          icon: 'Truck',
          summary: 'Tedarikçi güvenilirlik skoru, stok dalgalanması ve alternatif tedarikçi önerisi.',
        },
        {
          id: 'geography',
          label: 'Satış Coğrafyası',
          featureKey: 'sales_geography',
          icon: 'Globe',
          summary: 'İl ve bölge bazlı satış ısı haritası, ortalama sepet ve teslimat süresi.',
        },
        {
          id: 'opportunities',
          label: 'Ürün Fırsatları',
          featureKey: 'product_opportunities',
          icon: 'Compass',
          summary: 'Trend, marj ve iade riskine göre "Öne Çıkar / Bırak" ürün keşfi.',
        },
        {
          id: 'alerts',
          label: 'Uyarılar',
          featureKey: 'alerts',
          icon: 'Bell',
          summary: 'Tedarikçi fiyat değişimi, marj erimesi ve stok tükenme uyarıları.',
        },
        {
          id: 'trends',
          label: 'Tahminler & Trend Analizi',
          featureKey: 'advanced_forecast',
          icon: 'TrendingUp',
          summary: 'Sosyal medya trend hızı, 14 günlük tahmini sipariş ve tedarikçi yetişme riski.',
        },
        {
          id: 'settings_ml',
          label: 'Ayarlar & Mağaza Bağlantıları',
          featureKey: 'settings',
          icon: 'SlidersHorizontal',
          summary: 'Shopify, WooCommerce, CJ Dropshipping, AliExpress bağlantıları ve ML kontrol paneli.',
        },
      ];
  }
}

const PLAN_FEATURE_MATRIX: Record<PlanTier, Set<FeatureKey>> = {
  baslangic: new Set<FeatureKey>([
    'overview',
    'basic_forecast',
    'products_stock',
    'orders',
    'alerts',
    'settings',
    'reports',
    'profit_margin',
    'returns_analytics',
  ]),
  buyume: new Set<FeatureKey>([
    'overview',
    'decision_box',
    'basic_forecast',
    'advanced_forecast',
    'products_stock',
    'orders',
    'alerts',
    'settings',
    'what_if',
    'integrations',
    'store_map',
    'stock_transfer',
    'expiry_waste',
    'supply_network',
    'reports',
    'channels_sync',
    'abc_xyz',
    'campaign_planner',
    'returns_analytics',
    'profit_margin',
    'suppliers_score',
    'sales_geography',
    'product_opportunities',
  ]),
  kurumsal: new Set<FeatureKey>([
    'overview',
    'decision_box',
    'basic_forecast',
    'advanced_forecast',
    'products_stock',
    'orders',
    'alerts',
    'settings',
    'what_if',
    'integrations',
    'store_map',
    'stock_transfer',
    'expiry_waste',
    'supply_network',
    'reports',
    'channels_sync',
    'abc_xyz',
    'campaign_planner',
    'returns_analytics',
    'profit_margin',
    'suppliers_score',
    'sales_geography',
    'product_opportunities',
    'api_access',
  ]),
};

export function hasFeatureAccess(
  category: CustomerCategory,
  plan: PlanTier,
  featureKey: FeatureKey
): boolean {
  // Small Business on Starter gets a simplified decision overview, whereas Growth unlocks full Decision Box & What-if
  if (category === 'zincir_market' && plan === 'baslangic' && featureKey === 'store_map') {
    return false;
  }
  return PLAN_FEATURE_MATRIX[plan].has(featureKey);
}

export function getRequiredPlanForFeature(
  _category: CustomerCategory,
  featureKey: FeatureKey
): PlanTier {
  if (PLAN_FEATURE_MATRIX.baslangic.has(featureKey)) return 'baslangic';
  if (PLAN_FEATURE_MATRIX.buyume.has(featureKey)) return 'buyume';
  return 'kurumsal';
}

export interface AuthFormErrors {
  email?: string;
  password?: string;
  companyName?: string;
}

export function validateAuthForm(input: {
  mode: 'login' | 'register';
  email: string;
  password: string;
  companyName?: string;
}): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const trimmedEmail = input.email.trim();

  if (!trimmedEmail) {
    errors.email = 'E-posta adresi zorunludur.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Geçerli bir e-posta adresi girin.';
  }

  if (!input.password) {
    errors.password = 'Şifre zorunludur.';
  } else if (input.password.length < 6) {
    errors.password = 'Şifre en az 6 karakter olmalıdır.';
  }

  if (input.mode === 'register') {
    const trimmedCompany = (input.companyName || '').trim();
    if (!trimmedCompany) {
      errors.companyName = 'İşletme adı zorunludur.';
    } else if (trimmedCompany.length < 2) {
      errors.companyName = 'İşletme adı en az 2 karakter olmalıdır.';
    }
  }

  return errors;
}

export type CustomerCategory =
  | 'kucuk_isletme'
  | 'zincir_market'
  | 'eticaret_stoklu'
  | 'dropshipping';

export type BusinessSegment =
  | 'dropshipping'
  | 'eticaret'
  | 'kucuk_market'
  | 'orta_market'
  | 'zincir_market';

export type PricingCategoryTab = BusinessSegment;

export type PlanTier = 'baslangic' | 'buyume' | 'kurumsal';

export type BillingCycle = 'aylik' | 'yillik';

export type FeatureKey =
  | 'overview'
  | 'decision_box'
  | 'basic_forecast'
  | 'advanced_forecast'
  | 'products_stock'
  | 'orders'
  | 'alerts'
  | 'settings'
  | 'what_if'
  | 'integrations'
  | 'store_map'
  | 'stock_transfer'
  | 'expiry_waste'
  | 'supply_network'
  | 'reports'
  | 'channels_sync'
  | 'abc_xyz'
  | 'campaign_planner'
  | 'returns_analytics'
  | 'profit_margin'
  | 'suppliers_score'
  | 'sales_geography'
  | 'product_opportunities'
  | 'api_access';

export interface SidebarNavItem {
  id: string;
  label: string;
  featureKey: FeatureKey;
  icon: string;
  summary: string;
}

export interface PlanDefinition {
  tier: PlanTier;
  name: string;
  audience: string;
  monthlyPriceTl: number | null; // null = Teklif Alın (Kurumsal)
  isPopular?: boolean;
  limits: {
    warehouses: string;
    products: string;
    users: string;
  };
  highlights: string[];
  ctaLabel: string;
}

export interface PricingCategoryConfig {
  id: PricingCategoryTab;
  title: string;
  subtitle: string;
  plans: PlanDefinition[];
  comparisonRows: {
    feature: string;
    baslangic: string;
    buyume: string;
    kurumsal: string;
  }[];
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  tenantId: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  isDemo?: boolean;
}

export interface TenantWorkspace {
  id: string;
  name: string;
  category: CustomerCategory;
  plan: PlanTier;
  billingCycle: BillingCycle;
  ownerId: string;
}

export interface DemoDecisionItem {
  id: string;
  productName: string;
  sku: string;
  action: 'Sipariş Ver' | 'Transfer Et' | 'İndirim Yap' | 'Bekle' | 'Durdur';
  actionTone: 'primary' | 'teal' | 'amber' | 'neutral' | 'danger';
  quantityLabel: string;
  dueDate: string;
  expectedImpactTl: number;
  confidencePct: number;
  shapFactors: [string, string, string];
  status: 'pending' | 'approved' | 'snoozed' | 'rejected';
}

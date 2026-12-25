import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Bell,
  CalendarRange,
  CheckCircle2,
  ClipboardList,
  Compass,
  Globe,
  Grid,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Network,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Sun,
  TrendingUp,
  Truck,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import {
  CATEGORY_LABELS,
  getCategoryMenu,
  getRequiredPlanForFeature,
  hasFeatureAccess,
  PLAN_LABELS,
} from '../config/entitlements';
import type {
  CustomerCategory,
  PlanTier,
  SidebarNavItem,
  TenantWorkspace,
  UserProfile,
} from '../types/domain';

// Küçük İşletme (Single-Shop) Data & 5 Independent Views
import {
  computeTodayKpis,
  formatWhatsAppOrderText,
  INITIAL_ALERTS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_SUPPLIERS,
  type BusinessSettings,
  type SmallBizAlert,
  type SmallBizOrderGroup,
  type SmallBizProduct,
} from '../data/smallBusinessData';
import { TodayOverviewView } from './dashboard/TodayOverviewView';
import { ProductsStockView } from './dashboard/ProductsStockView';
import { OrdersView } from './dashboard/OrdersView';
import { AlertsView } from './dashboard/AlertsView';
import { SettingsView } from './dashboard/SettingsView';

// Perakende / Zincir Market Data & 8 Independent Enterprise Views
import {
  INITIAL_CHAIN_BRANCHES,
  INITIAL_CHAIN_DECISIONS,
  INITIAL_CHAIN_SUPPLIERS,
  INITIAL_CHAIN_TRANSFERS,
  INITIAL_DELAYED_ORDERS,
  INITIAL_EXPIRY_LOTS,
  type ChainDecisionItem,
  type ChainExpiryLot,
  type ChainTransferItem,
  type DelayedActiveOrder,
} from '../data/chainMarketData';
import { ChainOverviewView } from './chain/ChainOverviewView';
import { ChainDecisionBoxView } from './chain/ChainDecisionBoxView';
import { ChainStoreMapView } from './chain/ChainStoreMapView';
import { ChainStockTransferView } from './chain/ChainStockTransferView';
import { ChainExpiryWasteView } from './chain/ChainExpiryWasteView';
import { ChainSupplyNetworkView } from './chain/ChainSupplyNetworkView';
import { ChainForecastsView } from './chain/ChainForecastsView';
import { ChainReportsView } from './chain/ChainReportsView';

// E-Ticaret (Stoklu) Data & 7 Independent Views
import {
  INITIAL_ECOM_CHANNELS,
  INITIAL_ECOM_DECISIONS,
  INITIAL_ECOM_RETURNS,
  INITIAL_ECOM_SYNC_ROWS,
  type EcomChannel,
  type EcomDecisionItem,
  type EcomReturnRow,
  type EcomSyncRow,
} from '../data/ecommerceData';
import { EcomOverviewView } from './ecommerce/EcomOverviewView';
import { EcomDecisionBoxView } from './ecommerce/EcomDecisionBoxView';
import { EcomChannelsSyncView } from './ecommerce/EcomChannelsSyncView';
import { EcomAbcXyzView } from './ecommerce/EcomAbcXyzView';
import { EcomCampaignPlannerView } from './ecommerce/EcomCampaignPlannerView';
import { EcomReturnsView } from './ecommerce/EcomReturnsView';
import { EcomForecastsView } from './ecommerce/EcomForecastsView';
import { EcomProcurementView } from './ecommerce/EcomProcurementView';
import { DropshipTrendsView } from './dropshipping/DropshipTrendsView';
import { MlControlCenterView } from './ml/MlControlCenterView';
import {
  createInitialMlState,
  INITIAL_ECOM_PURCHASE_ORDERS,
  retrainModelMetrics,
  type AutomationMode,
  type EcomPurchaseOrder,
  type MlAlgorithmId,
  type MlEngineState,
} from '../data/mlEngineData';
import type { DigestChannel } from './ml/DailyDigestSettingsCard';
import {
  OnboardingWizardModal,
  type OnboardingCompletePayload,
} from './onboarding/OnboardingWizardModal';
import { AiStockAssistantWidget } from './assistant/AiStockAssistantWidget';
import type { AssistantLiveContext } from '../data/assistantEngine';

interface DashboardShellProps {
  profile: UserProfile;
  tenant: TenantWorkspace;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onChangeTenantPlan: (updates: { category?: CustomerCategory; plan?: PlanTier }) => Promise<void>;
  onSignOut: () => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  CheckCircle2,
  Package,
  ShoppingCart,
  Bell,
  Settings,
  LayoutDashboard,
  Sparkles,
  MapPin,
  ArrowLeftRight,
  AlertTriangle,
  Network,
  TrendingUp,
  BarChart3,
  RefreshCw,
  Grid,
  CalendarRange,
  RotateCcw,
  Wallet,
  Truck,
  Globe,
  Compass,
  ClipboardList,
  SlidersHorizontal,
};

export function DashboardShell({
  profile,
  tenant,
  theme,
  onToggleTheme,
  onChangeTenantPlan,
  onSignOut,
}: DashboardShellProps) {
  const menuItems = useMemo(() => getCategoryMenu(tenant.category), [tenant.category]);
  const [activeNavId, setActiveNavId] = useState<string>(menuItems[0]?.id || 'overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const [upgradeTarget, setUpgradeTarget] = useState<{
    item: SidebarNavItem;
    requiredPlan: PlanTier;
  } | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [dailyDigestEnabled, setDailyDigestEnabled] = useState(true);
  const [dailyDigestChannel, setDailyDigestChannel] = useState<DigestChannel>('whatsapp');
  const [shellNotice, setShellNotice] = useState<string | null>(null);

  // Keep activeNavId valid when category changes externally
  useEffect(() => {
    if (!menuItems.some((m) => m.id === activeNavId)) {
      setActiveNavId(menuItems[0]?.id || 'overview');
    }
  }, [menuItems, activeNavId]);

  // --- Küçük İşletme (Single-Shop) State ---
  const [sbProducts, setSbProducts] = useState<SmallBizProduct[]>(INITIAL_PRODUCTS);
  const [sbOrders, setSbOrders] = useState<SmallBizOrderGroup[]>(INITIAL_ORDERS);
  const [sbAlerts, setSbAlerts] = useState<SmallBizAlert[]>(INITIAL_ALERTS);
  const [sbSettings, setSbSettings] = useState<BusinessSettings>(() => ({
    ...INITIAL_SETTINGS,
    businessName:
      tenant.category === 'kucuk_isletme' ? tenant.name : INITIAL_SETTINGS.businessName,
  }));
  const [sbSnoozedOrderIds, setSbSnoozedOrderIds] = useState<string[]>([]);

  // --- Perakende / Zincir Market State ---
  const [chainBranches] = useState(INITIAL_CHAIN_BRANCHES);
  const [chainDecisions, setChainDecisions] = useState<ChainDecisionItem[]>(INITIAL_CHAIN_DECISIONS);
  const [chainTransfers, setChainTransfers] = useState<ChainTransferItem[]>(INITIAL_CHAIN_TRANSFERS);
  const [chainExpiryLots, setChainExpiryLots] = useState<ChainExpiryLot[]>(INITIAL_EXPIRY_LOTS);
  const [chainSuppliers] = useState(INITIAL_CHAIN_SUPPLIERS);
  const [chainDelayedOrders, setChainDelayedOrders] = useState<DelayedActiveOrder[]>(INITIAL_DELAYED_ORDERS);
  const [selectedMapBranchId, setSelectedMapBranchId] = useState<string | null>('br-ank-sube');
  const [transferTargetBranchId, setTransferTargetBranchId] = useState<string | null>(null);

  // --- E-Ticaret (Stoklu) State ---
  const [ecomChannels, setEcomChannels] = useState<EcomChannel[]>(INITIAL_ECOM_CHANNELS);
  const [ecomSyncRows, setEcomSyncRows] = useState<EcomSyncRow[]>(INITIAL_ECOM_SYNC_ROWS);
  const [ecomDecisions, setEcomDecisions] = useState<EcomDecisionItem[]>(INITIAL_ECOM_DECISIONS);
  const [ecomReturns, setEcomReturns] = useState<EcomReturnRow[]>(INITIAL_ECOM_RETURNS);
  const [ecomPurchaseOrders, setEcomPurchaseOrders] = useState<EcomPurchaseOrder[]>(
    INITIAL_ECOM_PURCHASE_ORDERS
  );

  // --- Shared ML Decision Engine State ---
  const [mlState, setMlState] = useState<MlEngineState>(() => createInitialMlState());
  const activeMlModel = mlState.metricsByModel[mlState.selectedModel];

  const handleMlChangeModel = (modelId: MlAlgorithmId) => {
    setMlState((prev) => ({ ...prev, selectedModel: modelId }));
  };

  const handleMlRetrainModel = (modelId: MlAlgorithmId) => {
    const now = new Date();
    const label = `Bugün ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setMlState((prev) => ({
      ...prev,
      metricsByModel: {
        ...prev.metricsByModel,
        [modelId]: retrainModelMetrics(prev.metricsByModel[modelId], label),
      },
    }));
  };

  const handleMlSyncDataSource = (category: CustomerCategory, sourceId: string) => {
    const now = new Date();
    const label = `Az önce (${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')})`;
    setMlState((prev) => ({
      ...prev,
      dataSourcesByCategory: {
        ...prev.dataSourcesByCategory,
        [category]: prev.dataSourcesByCategory[category].map((src) =>
          src.id === sourceId
            ? {
                ...src,
                status: 'active',
                lastSync: label,
                recordCount: src.recordCount === '—' ? 'Senkronize edildi' : src.recordCount,
              }
            : src
        ),
      },
    }));
  };

  const handleMlChangeAutomationMode = (mode: AutomationMode) => {
    setMlState((prev) => ({ ...prev, automationMode: mode }));
  };

  const activeNavItem = menuItems.find((m) => m.id === activeNavId) || menuItems[0];

  const assistantLiveContext = useMemo<AssistantLiveContext>(() => {
    const sbKpis = computeTodayKpis(sbProducts, sbOrders);
    const topProduct = [...sbProducts].sort((a, b) => b.monthlySoldQty - a.monthlySoldQty)[0];
    const suggestedOrders = sbOrders.filter((o) => o.status === 'suggested');
    const whatsappText = suggestedOrders
      .map((order) => {
        const sup = INITIAL_SUPPLIERS.find((s) => s.id === order.supplierId);
        return `--- ${sup?.name || 'Toptancı'} (${sup?.phone || ''}) ---\n${formatWhatsAppOrderText(
          sup,
          order.items,
          sbSettings.businessName,
          sbSettings.currency
        )}`;
      })
      .join('\n\n');

    const openLots = chainExpiryLots.filter((l) => l.status === 'open');
    const expiryRiskTl = openLots.reduce((sum, l) => sum + l.riskValueTl, 0);
    const critBranches = chainBranches
      .filter((b) => b.occupancyPct < 35)
      .slice(0, 3)
      .map((b) => b.name);

    const totalSold = ecomReturns.reduce((s, r) => s + r.soldQty, 0);
    const totalReturned = ecomReturns.reduce((s, r) => s + r.returnedQty, 0);
    const avgReturnRate = totalSold > 0 ? (totalReturned / totalSold) * 100 : 8.4;
    const highestReturn = [...ecomReturns].sort(
      (a, b) =>
        b.returnedQty / Math.max(1, b.soldQty) - a.returnedQty / Math.max(1, a.soldQty)
    )[0];
    const lowStockAd = ecomSyncRows.find((r) => r.adActive && r.daysLeft <= 3);

    return {
      businessName:
        tenant.category === 'kucuk_isletme' ? sbSettings.businessName : tenant.name,
      criticalCount: sbKpis.criticalCount,
      estimatedNeedTl: sbKpis.estimatedNeedTl,
      weeklyNetProfitTl: sbKpis.weeklyNetProfitTl,
      topProductName: topProduct?.name,
      topProductMonthlyQty: topProduct?.monthlySoldQty,
      whatsappText: whatsappText || undefined,
      pendingDecisionsCount: chainDecisions.filter((d) => d.status === 'pending').length,
      openExpiryLotsCount: openLots.length,
      expiryRiskTl,
      criticalBranchNames: critBranches,
      openTransfersCount: chainTransfers.filter((t) => t.status !== 'delivered').length,
      ecomReturnRatePct: avgReturnRate,
      topReturnProduct: highestReturn?.productName,
      lowStockAdProduct: lowStockAd?.productName,
    };
  }, [
    tenant.category,
    tenant.name,
    sbProducts,
    sbOrders,
    sbSettings.businessName,
    sbSettings.currency,
    chainExpiryLots,
    chainBranches,
    chainDecisions,
    chainTransfers,
    ecomReturns,
    ecomSyncRows,
  ]);

  const handleNavSelect = (item: SidebarNavItem) => {
    const allowed = hasFeatureAccess(tenant.category, tenant.plan, item.featureKey);
    if (!allowed) {
      setUpgradeTarget({
        item,
        requiredPlan: getRequiredPlanForFeature(tenant.category, item.featureKey),
      });
      return;
    }
    if (item.id !== 'transfer') {
      setTransferTargetBranchId(null);
    }
    setActiveNavId(item.id);
    setMobileMenuOpen(false);
  };

  // --- Küçük İşletme Handlers ---
  const handleSbApproveOrder = (orderId: string) => {
    setSbOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: 'active', createdAt: 'Bugün (Onaylandı)' } : o
      )
    );
    setSbSnoozedOrderIds((prev) => prev.filter((id) => id !== orderId));
  };

  const handleSbCompleteOrder = (orderId: string) => {
    const target = sbOrders.find((o) => o.id === orderId);
    if (!target) return;
    setSbOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: 'completed', completedAt: 'Az önce' } : o
      )
    );
    // Increment live stock automatically
    setSbProducts((prev) =>
      prev.map((p) => {
        const line = target.items.find((i) => i.productId === p.id);
        return line ? { ...p, currentStock: p.currentStock + line.quantity } : p;
      })
    );
  };

  const handleSbAlertToOrder = (alertId: string) => {
    const alert = sbAlerts.find((a) => a.id === alertId);
    if (!alert) return;
    setSbAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'added_to_order' } : a))
    );
    if (!alert.productId) return;
    const product = sbProducts.find((p) => p.id === alert.productId);
    if (!product) return;

    const addQty = alert.suggestedQty || 20;
    const supId = alert.supplierId || product.supplierId;

    setSbOrders((prev) => {
      const existingIdx = prev.findIndex(
        (o) => o.status === 'suggested' && o.supplierId === supId
      );
      if (existingIdx >= 0) {
        return prev.map((ord, idx) => {
          if (idx !== existingIdx) return ord;
          const lineIdx = ord.items.findIndex((i) => i.productId === product.id);
          if (lineIdx >= 0) {
            return {
              ...ord,
              items: ord.items.map((l, li) =>
                li === lineIdx ? { ...l, quantity: l.quantity + addQty } : l
              ),
            };
          }
          return {
            ...ord,
            items: [
              ...ord.items,
              {
                productId: product.id,
                sku: product.sku,
                productName: product.name,
                quantity: addQty,
                unitLabel: product.unitLabel,
                unitCostTl: product.unitCostTl,
              },
            ],
          };
        });
      }
      return [
        {
          id: `ord-alert-${Date.now()}`,
          supplierId: supId,
          status: 'suggested',
          createdAt: 'Uyarıdan eklendi',
          expectedDelivery: '2–3 gün içinde',
          items: [
            {
              productId: product.id,
              sku: product.sku,
              productName: product.name,
              quantity: addQty,
              unitLabel: product.unitLabel,
              unitCostTl: product.unitCostTl,
            },
          ],
        },
        ...prev,
      ];
    });
  };

  const handleResetSmallBizDemo = () => {
    setSbProducts(INITIAL_PRODUCTS);
    setSbOrders(INITIAL_ORDERS);
    setSbAlerts(INITIAL_ALERTS);
    setSbSettings(INITIAL_SETTINGS);
    setSbSnoozedOrderIds([]);
  };

  // --- Zincir Market Handlers ---
  const handleChainApproveIds = (ids: string[]) => {
    setChainDecisions((prev) =>
      prev.map((d) => (ids.includes(d.id) ? { ...d, status: 'approved' } : d))
    );
  };

  const handleChainCreateTransfer = (transferId: string) => {
    setChainTransfers((prev) =>
      prev.map((t) =>
        t.id === transferId
          ? {
              ...t,
              status: 'in_transit',
              eta: 'Yarın 10:00',
              carrier: 'Merkez Filo #12',
              createdAt: 'Az önce',
            }
          : t
      )
    );
  };

  const handleChainShiftExpiryLot = (lotId: string) => {
    const lot = chainExpiryLots.find((l) => l.id === lotId);
    if (!lot) return;
    setChainExpiryLots((prev) =>
      prev.map((l) => (l.id === lotId ? { ...l, status: 'transferred' } : l))
    );
    setChainTransfers((prev) => [
      {
        id: `tr-lot-${Date.now()}`,
        sku: lot.sku,
        productName: `${lot.productName} (Lot ${lot.lotNo})`,
        sourceBranchId: lot.branchId,
        sourceBranchName: lot.branchName,
        targetBranchId: 'br-ank-sube',
        targetBranchName: 'Ankara Yenimahalle Şube',
        quantity: lot.qtyOnHand,
        unitLabel: 'Adet',
        shippingCostTl: 1800,
        netSavingsTl: Math.round(lot.riskValueTl * 0.65),
        status: 'in_transit',
        eta: 'Bugün 20:00',
        carrier: 'Soğuk Zincir Ekspres #04',
        createdAt: 'SKT kaydırma',
      },
      ...prev,
    ]);
  };

  // --- E-Ticaret Handlers ---
  const handleEcomSyncChannel = (channelId: EcomChannel['id']) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setEcomChannels((prev) =>
      prev.map((c) => (c.id === channelId ? { ...c, lastSync: `Az önce (${timeStr})` } : c))
    );
  };

  // --- Active View Renderer (zero duplicate fallback screens!) ---
  const renderMainView = () => {
    if (tenant.category === 'kucuk_isletme') {
      switch (activeNavItem?.id) {
        case 'products':
          return (
            <ProductsStockView
              products={sbProducts}
              suppliers={INITIAL_SUPPLIERS}
              settings={sbSettings}
              globalSearch={searchQuery}
              onAddStockTen={(productId) =>
                setSbProducts((prev) =>
                  prev.map((p) =>
                    p.id === productId ? { ...p, currentStock: p.currentStock + 10 } : p
                  )
                )
              }
              onAddProduct={(prod) =>
                setSbProducts((prev) => [
                  { ...prod, id: `p-new-${Date.now()}` },
                  ...prev,
                ])
              }
              onUpdateProduct={(updated) =>
                setSbProducts((prev) =>
                  prev.map((p) => (p.id === updated.id ? updated : p))
                )
              }
              onBulkImportProducts={(list) =>
                setSbProducts((prev) => [
                  ...list.map((p, idx) => ({ ...p, id: `p-csv-${Date.now()}-${idx}` })),
                  ...prev,
                ])
              }
            />
          );
        case 'orders':
          return (
            <OrdersView
              orders={sbOrders}
              suppliers={INITIAL_SUPPLIERS}
              settings={sbSettings}
              onApproveOrder={handleSbApproveOrder}
              onCompleteOrder={handleSbCompleteOrder}
            />
          );
        case 'alerts':
          return (
            <AlertsView
              alerts={sbAlerts}
              settings={sbSettings}
              onAddToOrderList={handleSbAlertToOrder}
              onDismissAlert={(alertId) =>
                setSbAlerts((prev) =>
                  prev.map((a) => (a.id === alertId ? { ...a, status: 'dismissed' } : a))
                )
              }
            />
          );
        case 'settings':
          return (
            <SettingsView
              settings={sbSettings}
              products={sbProducts}
              currentPlan={tenant.plan}
              mlState={mlState}
              dailyDigestEnabled={dailyDigestEnabled}
              dailyDigestChannel={dailyDigestChannel}
              onToggleDailyDigest={setDailyDigestEnabled}
              onChangeDailyDigestChannel={setDailyDigestChannel}
              onOpenWizard={() => setWizardOpen(true)}
              onChangeAutomationMode={handleMlChangeAutomationMode}
              onSyncDataSource={handleMlSyncDataSource}
              onSaveSettings={setSbSettings}
              onChangePlan={async (plan) => onChangeTenantPlan({ plan })}
              onResetDemoData={handleResetSmallBizDemo}
            />
          );
        case 'today':
        default:
          return (
            <TodayOverviewView
              products={sbProducts}
              suppliers={INITIAL_SUPPLIERS}
              orders={sbOrders}
              calendarEvents={INITIAL_CALENDAR_EVENTS}
              settings={sbSettings}
              snoozedOrderIds={sbSnoozedOrderIds}
              onApproveOrder={handleSbApproveOrder}
              onSnoozeOrder={(orderId) =>
                setSbSnoozedOrderIds((prev) =>
                  prev.includes(orderId) ? prev : [...prev, orderId]
                )
              }
              onNavigateTab={(tabId) => setActiveNavId(tabId)}
            />
          );
      }
    }

    if (tenant.category === 'zincir_market') {
      switch (activeNavItem?.id) {
        case 'decisions':
          return (
            <ChainDecisionBoxView
              decisions={chainDecisions}
              activeModel={activeMlModel}
              onApproveIds={handleChainApproveIds}
              onSnoozeId={(id) =>
                setChainDecisions((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, status: 'snoozed' } : d))
                )
              }
              onUpdateQuantity={(id, quantity) =>
                setChainDecisions((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, quantity } : d))
                )
              }
            />
          );
        case 'map':
          return (
            <ChainStoreMapView
              branches={chainBranches}
              initialSelectedBranchId={selectedMapBranchId}
              onStartTransferToBranch={(branchId) => {
                setTransferTargetBranchId(branchId);
                setActiveNavId('transfer');
              }}
            />
          );
        case 'transfer':
          return (
            <ChainStockTransferView
              branches={chainBranches}
              transfers={chainTransfers}
              preselectedTargetBranchId={transferTargetBranchId}
              onCreateTransferOrder={handleChainCreateTransfer}
              onAddManualTransfer={(item) =>
                setChainTransfers((prev) => [
                  { ...item, id: `tr-man-${Date.now()}`, status: 'in_transit' },
                  ...prev,
                ])
              }
              onMarkDelivered={(transferId) =>
                setChainTransfers((prev) =>
                  prev.map((t) => (t.id === transferId ? { ...t, status: 'delivered' } : t))
                )
              }
            />
          );
        case 'waste':
          return (
            <ChainExpiryWasteView
              lots={chainExpiryLots}
              preventedWasteBaseTl={142800}
              onApplyDiscount={(lotId) =>
                setChainExpiryLots((prev) =>
                  prev.map((l) => (l.id === lotId ? { ...l, status: 'discounted' } : l))
                )
              }
              onShiftToBranch={handleChainShiftExpiryLot}
            />
          );
        case 'network':
          return (
            <ChainSupplyNetworkView
              suppliers={chainSuppliers}
              delayedOrders={chainDelayedOrders}
              onOrderAction={(orderId, action) =>
                setChainDelayedOrders((prev) =>
                  prev.map((o) => (o.id === orderId ? { ...o, actionTaken: action } : o))
                )
              }
            />
          );
        case 'forecasts':
          return (
            <ChainForecastsView
              branches={chainBranches}
              activeModel={activeMlModel}
              theme={theme}
            />
          );
        case 'reports':
          return (
            <ChainReportsView
              branches={chainBranches}
              expiryLots={chainExpiryLots}
              suppliers={chainSuppliers}
            />
          );
        case 'settings_ml':
          return (
            <MlControlCenterView
              category="zincir_market"
              businessName={tenant.name}
              mlState={mlState}
              dailyDigestEnabled={dailyDigestEnabled}
              dailyDigestChannel={dailyDigestChannel}
              onToggleDailyDigest={setDailyDigestEnabled}
              onChangeDailyDigestChannel={setDailyDigestChannel}
              onOpenWizard={() => setWizardOpen(true)}
              onChangeModel={handleMlChangeModel}
              onRetrainModel={handleMlRetrainModel}
              onSyncDataSource={handleMlSyncDataSource}
              onChangeAutomationMode={handleMlChangeAutomationMode}
              subtitleOverride="POS / ERP bağlantıları, aktif talep tahmini algoritması ve şube otomasyon kuralları."
            />
          );
        case 'overview':
        default:
          return (
            <ChainOverviewView
              branches={chainBranches}
              transfers={chainTransfers}
              expiryLots={chainExpiryLots}
              suppliers={chainSuppliers}
              theme={theme}
              onNavigateTab={(tabId) => setActiveNavId(tabId)}
              onSelectBranchOnMap={(branchId) => {
                setSelectedMapBranchId(branchId);
                setActiveNavId('map');
              }}
            />
          );
      }
    }

    if (tenant.category === 'eticaret_stoklu') {
      switch (activeNavItem?.id) {
        case 'decisions':
          return (
            <EcomDecisionBoxView
              decisions={ecomDecisions}
              onApproveIds={(ids) =>
                setEcomDecisions((prev) =>
                  prev.map((d) => (ids.includes(d.id) ? { ...d, status: 'approved' } : d))
                )
              }
              onSnoozeId={(id) =>
                setEcomDecisions((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, status: 'snoozed' } : d))
                )
              }
              onUpdateQuantity={(id, quantity) =>
                setEcomDecisions((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, quantity } : d))
                )
              }
            />
          );
        case 'channels':
          return (
            <EcomChannelsSyncView
              channels={ecomChannels}
              syncRows={ecomSyncRows}
              onSyncChannel={handleEcomSyncChannel}
              onToggleOversellLock={(rowId) =>
                setEcomSyncRows((prev) =>
                  prev.map((r) => (r.id === rowId ? { ...r, oversellLock: !r.oversellLock } : r))
                )
              }
            />
          );
        case 'abc-xyz':
          return <EcomAbcXyzView />;
        case 'campaigns':
          return <EcomCampaignPlannerView />;
        case 'returns':
          return (
            <EcomReturnsView
              returns={ecomReturns}
              onToggleReview={(id) =>
                setEcomReturns((prev) =>
                  prev.map((r) => (r.id === id ? { ...r, underReview: !r.underReview } : r))
                )
              }
            />
          );
        case 'forecasts':
          return <EcomForecastsView theme={theme} />;
        case 'po':
          return (
            <EcomProcurementView
              purchaseOrders={ecomPurchaseOrders}
              activeModel={activeMlModel}
              onApprovePo={(poId) =>
                setEcomPurchaseOrders((prev) =>
                  prev.map((p) =>
                    p.id === poId
                      ? { ...p, status: 'open', etaLabel: `${p.leadTimeDays} gün içinde teslim` }
                      : p
                  )
                )
              }
              onReceivePo={(poId) =>
                setEcomPurchaseOrders((prev) =>
                  prev.map((p) => (p.id === poId ? { ...p, status: 'received' } : p))
                )
              }
              onCreatePo={(item) =>
                setEcomPurchaseOrders((prev) => [
                  {
                    ...item,
                    id: `po-${Date.now()}`,
                    poNumber: `PO-2026-${Math.floor(420 + Math.random() * 80)}`,
                    status: 'draft',
                  },
                  ...prev,
                ])
              }
            />
          );
        case 'settings_ml':
          return (
            <MlControlCenterView
              category="eticaret_stoklu"
              businessName={tenant.name}
              mlState={mlState}
              dailyDigestEnabled={dailyDigestEnabled}
              dailyDigestChannel={dailyDigestChannel}
              onToggleDailyDigest={setDailyDigestEnabled}
              onChangeDailyDigestChannel={setDailyDigestChannel}
              onOpenWizard={() => setWizardOpen(true)}
              onChangeModel={handleMlChangeModel}
              onRetrainModel={handleMlRetrainModel}
              onSyncDataSource={handleMlSyncDataSource}
              onChangeAutomationMode={handleMlChangeAutomationMode}
              subtitleOverride="Trendyol, Hepsiburada, Amazon ve Shopify bağlantıları ile otomasyon kontrolü."
            />
          );
        case 'overview':
        default:
          return (
            <EcomOverviewView
              channels={ecomChannels}
              syncRows={ecomSyncRows}
              returns={ecomReturns}
              theme={theme}
              onNavigateTab={(tabId) => setActiveNavId(tabId)}
            />
          );
      }
    }

    // Dropshipping routing using live interactive modules tailored cleanly
    switch (activeNavItem?.id) {
      case 'decisions':
        return (
          <EcomDecisionBoxView
            decisions={ecomDecisions}
            onApproveIds={(ids) =>
              setEcomDecisions((prev) =>
                prev.map((d) => (ids.includes(d.id) ? { ...d, status: 'approved' } : d))
              )
            }
            onSnoozeId={(id) =>
              setEcomDecisions((prev) =>
                prev.map((d) => (d.id === id ? { ...d, status: 'snoozed' } : d))
              )
            }
            onUpdateQuantity={(id, quantity) =>
              setEcomDecisions((prev) =>
                prev.map((d) => (d.id === id ? { ...d, quantity } : d))
              )
            }
          />
        );
      case 'suppliers':
        return (
          <ChainSupplyNetworkView
            suppliers={chainSuppliers}
            delayedOrders={chainDelayedOrders}
            onOrderAction={(orderId, action) =>
              setChainDelayedOrders((prev) =>
                prev.map((o) => (o.id === orderId ? { ...o, actionTaken: action } : o))
              )
            }
          />
        );
      case 'geography':
        return (
          <ChainStoreMapView
            branches={chainBranches}
            initialSelectedBranchId={selectedMapBranchId}
            onStartTransferToBranch={(branchId) => {
              setSelectedMapBranchId(branchId);
              setActiveNavId('decisions');
            }}
          />
        );
      case 'profit':
      case 'opportunities':
        return <EcomAbcXyzView />;
      case 'alerts':
        return (
          <AlertsView
            alerts={sbAlerts}
            settings={sbSettings}
            onAddToOrderList={handleSbAlertToOrder}
            onDismissAlert={(alertId) =>
              setSbAlerts((prev) =>
                prev.map((a) => (a.id === alertId ? { ...a, status: 'dismissed' } : a))
              )
            }
          />
        );
      case 'trends':
        return <DropshipTrendsView activeModel={activeMlModel} theme={theme} />;
      case 'settings_ml':
        return (
          <MlControlCenterView
            category="dropshipping"
            businessName={tenant.name}
            mlState={mlState}
            dailyDigestEnabled={dailyDigestEnabled}
            dailyDigestChannel={dailyDigestChannel}
            onToggleDailyDigest={setDailyDigestEnabled}
            onChangeDailyDigestChannel={setDailyDigestChannel}
            onOpenWizard={() => setWizardOpen(true)}
            onChangeModel={handleMlChangeModel}
            onRetrainModel={handleMlRetrainModel}
            onSyncDataSource={handleMlSyncDataSource}
            onChangeAutomationMode={handleMlChangeAutomationMode}
            subtitleOverride="Shopify, WooCommerce, CJ Dropshipping ve AliExpress bağlantıları ile ML karar kontrolü."
          />
        );
      case 'overview':
      default:
        return (
          <EcomOverviewView
            channels={ecomChannels}
            syncRows={ecomSyncRows}
            returns={ecomReturns}
            theme={theme}
            onNavigateTab={(tabId) => setActiveNavId(tabId === 'channels' ? 'suppliers' : tabId)}
          />
        );
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        <div className="px-2 py-2 flex items-center justify-between">
          <BrandLogo />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Menüyü kapat"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace & Plan metadata */}
        <div className="mt-4 px-3 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70">
          <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
            {tenant.category === 'kucuk_isletme' ? sbSettings.businessName : tenant.name}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {CATEGORY_LABELS[tenant.category]} · {PLAN_LABELS[tenant.plan]}
          </p>
        </div>

        <nav aria-label="Panel menüsü" className="mt-5 space-y-1">
          {menuItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || LayoutDashboard;
            const isActive = activeNavItem?.id === item.id;
            const unlocked = hasFeatureAccess(tenant.category, tenant.plan, item.featureKey);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#165DFF] text-white shadow-sm'
                    : unlocked
                      ? 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                      : 'text-slate-400 dark:text-slate-500 hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {!unlocked && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                    <Lock className="w-3 h-3" />
                    <span>Yükselt</span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Category & Plan Switcher */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div>
          <label
            htmlFor="workspace-category-switch"
            className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1 px-1"
          >
            Kategori Görünümü
          </label>
          <select
            id="workspace-category-switch"
            value={tenant.category}
            onChange={(e) => {
              const nextCat = e.target.value as CustomerCategory;
              const nextMenu = getCategoryMenu(nextCat);
              setActiveNavId(nextMenu[0].id);
              void onChangeTenantPlan({ category: nextCat });
            }}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            {(Object.keys(CATEGORY_LABELS) as CustomerCategory[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="workspace-plan-switch"
            className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1 px-1"
          >
            Aktif Paket Yetkisi
          </label>
          <select
            id="workspace-plan-switch"
            value={tenant.plan}
            onChange={(e) => void onChangeTenantPlan({ plan: e.target.value as PlanTier })}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            {(Object.keys(PLAN_LABELS) as PlanTier[]).map((p) => (
              <option key={p} value={p}>
                {PLAN_LABELS[p]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Çıkış Yap</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full border-r border-slate-200 dark:border-slate-800 z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menüyü aç"
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="relative hidden sm:block w-64 md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ürün, SKU veya karar ara..."
                aria-label="Ürün veya SKU ara"
                className="w-full pl-9 pr-3 py-2 rounded-full bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              aria-label="Veri Yükle / Kurulum Sihirbazı"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Veri Yükle / Kurulum Sihirbazı</span>
              <span className="md:hidden">Veri Yükle</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'}
              className="p-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((o) => !o)}
                aria-label="Bildirimleri aç"
                className="p-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
              </button>
              {bellOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg p-4 z-30">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Bildirimler
                    </span>
                    <button
                      type="button"
                      onClick={() => setBellOpen(false)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Kapat
                    </button>
                  </div>
                  <ul className="mt-3 space-y-2.5 text-xs">
                    {tenant.category === 'kucuk_isletme' ? (
                      <>
                        <li className="pb-2 border-b border-slate-100 dark:border-slate-800">
                          <span className="font-semibold text-red-600 dark:text-red-400">Kritik Stok:</span>{' '}
                          Sızma Zeytinyağı 1L stoğu 2 günlük kapsamanın altında.
                        </li>
                        <li>
                          <span className="font-semibold text-[#165DFF] dark:text-blue-400">Toptancı:</span>{' '}
                          Ege Süt &amp; Şarküteri Pazartesi sabah servisi var.
                        </li>
                      </>
                    ) : tenant.category === 'eticaret_stoklu' ? (
                      <>
                        <li className="pb-2 border-b border-slate-100 dark:border-slate-800">
                          <span className="font-semibold text-red-600 dark:text-red-400">Reklam Uyarısı:</span>{' '}
                          Keten Midi Elbise stoğu 2 günün altında.
                        </li>
                        <li>
                          <span className="font-semibold text-[#0F766E] dark:text-teal-400">Senkron:</span>{' '}
                          4 satış kanalı güncel.
                        </li>
                      </>
                    ) : (
                      <>
                        <li className="pb-2 border-b border-slate-100 dark:border-slate-800">
                          <span className="font-semibold text-red-600 dark:text-red-400">Kritik Şube:</span>{' '}
                          Ankara, Antalya ve Gaziantep şubeleri %35 doluluk altında.
                        </li>
                        <li>
                          <span className="font-semibold text-amber-600 dark:text-amber-400">SKT Riski:</span>{' '}
                          {chainExpiryLots.filter((l) => l.status === 'open').length} parti indirim bekliyor.
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 rounded-full bg-[#165DFF] text-white flex items-center justify-center text-xs font-bold">
                {profile.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-xs">
                <p className="font-semibold text-slate-900 dark:text-slate-100 leading-tight max-w-[120px] truncate">
                  {profile.displayName}
                </p>
                <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                  {profile.isDemo ? 'Demo Oturumu' : 'Doğrulanmış Hesap'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {/* Page Header & Breadcrumb */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {CATEGORY_LABELS[tenant.category]} / {activeNavItem?.label}
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {activeNavItem?.label}
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tenant.category === 'kucuk_isletme'
                ? 'Tek Dükkân / Depo Modu'
                : `Paket: ${PLAN_LABELS[tenant.plan]}`}
            </p>
          </div>

          {shellNotice && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/85 dark:bg-teal-950/35 px-4 py-3 flex items-center justify-between gap-3 text-xs font-semibold text-[#0F766E] dark:text-teal-300"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{shellNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setShellNotice(null)}
                className="text-teal-700 dark:text-teal-300 hover:underline cursor-pointer"
              >
                Kapat
              </button>
            </div>
          )}

          {renderMainView()}
        </main>
      </div>

      {/* Upgrade Package Modal */}
      {upgradeTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upgrade-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
        >
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs font-bold">
              <Lock className="w-4 h-4" />
              <span>PAKET YETKİSİ GEREKLİ</span>
            </div>
            <h3
              id="upgrade-modal-title"
              className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              {upgradeTarget.item.label} Modülü Kilitli
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {upgradeTarget.item.summary} Bu özelliğe erişmek için{' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {PLAN_LABELS[upgradeTarget.requiredPlan]}
              </strong>{' '}
              paketine yükseltmeniz gerekir.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setUpgradeTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Kapat
              </button>
              <button
                type="button"
                onClick={async () => {
                  const nextPlan = upgradeTarget.requiredPlan;
                  const targetId = upgradeTarget.item.id;
                  setUpgradeTarget(null);
                  await onChangeTenantPlan({ plan: nextPlan });
                  setActiveNavId(targetId);
                }}
                className="px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                {PLAN_LABELS[upgradeTarget.requiredPlan]} Paketine Yükselt (Demo)
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Onboarding & CSV Column Mapping Wizard */}
      <OnboardingWizardModal
        isOpen={wizardOpen}
        initialCategory={tenant.category}
        onClose={() => setWizardOpen(false)}
        onComplete={(payload: OnboardingCompletePayload) => {
          setShellNotice(
            `İlk tahminler hazır! ${payload.rowCount} satır (${payload.fileName}) işlendi.`
          );
          if (payload.mappedCategory !== tenant.category) {
            const nextMenu = getCategoryMenu(payload.mappedCategory);
            setActiveNavId(nextMenu[0].id);
            void onChangeTenantPlan({ category: payload.mappedCategory });
          }
          window.setTimeout(() => setShellNotice(null), 5000);
        }}
      />
      {/* Floating AI Stock Assistant Widget */}
      <AiStockAssistantWidget
        mode={tenant.category}
        liveContext={assistantLiveContext}
        onNavigateTab={(tabId) => {
          const targetItem = menuItems.find((m) => m.id === tabId);
          if (targetItem) {
            handleNavSelect(targetItem);
          } else {
            setActiveNavId(tabId);
          }
        }}
        onOpenWizard={() => setWizardOpen(true)}
      />
    </div>
  );
}

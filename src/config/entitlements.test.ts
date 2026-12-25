import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePlanPrice, PRICING_CONFIG } from './pricing';
import { BUSINESS_SEGMENTS, SEGMENT_CONFIG } from './segments';
import {
  getCategoryMenu,
  getRequiredPlanForFeature,
  hasFeatureAccess,
  mapCategoryToPricingTab,
  validateAuthForm,
} from './entitlements';
import {
  computeStockoutRisk,
  INITIAL_ML_MODELS,
  retrainModelMetrics,
} from '../data/mlEngineData';
import {
  generateAssistantReply,
  QUICK_CHIPS_BY_MODE,
} from '../data/assistantEngine';

test('calculatePlanPrice applies 20% annual discount accurately and preserves custom quote null', () => {
  const monthly = calculatePlanPrice(1000, 'aylik');
  assert.equal(monthly.monthlyEquivalent, 1000);
  assert.equal(monthly.annualTotal, 12000);
  assert.equal(monthly.savingsTl, 0);

  const annual = calculatePlanPrice(1000, 'yillik');
  assert.equal(annual.monthlyEquivalent, 800);
  assert.equal(annual.annualTotal, 9600);
  assert.equal(annual.savingsTl, 2400);

  const enterprise = calculatePlanPrice(null, 'yillik');
  assert.equal(enterprise.monthlyEquivalent, null);
  assert.equal(enterprise.annualTotal, null);
});

test('PRICING_CONFIG and SEGMENT_CONFIG define all 5 business segments cleanly', () => {
  const expectedKeys = [
    'dropshipping',
    'eticaret',
    'kucuk_market',
    'orta_market',
    'zincir_market',
  ];
  assert.deepEqual(BUSINESS_SEGMENTS, expectedKeys);
  assert.deepEqual(Object.keys(PRICING_CONFIG), expectedKeys);
  assert.deepEqual(Object.keys(SEGMENT_CONFIG), expectedKeys);

  for (const key of BUSINESS_SEGMENTS) {
    const cfg = PRICING_CONFIG[key];
    assert.equal(cfg.plans.length, 3);
    const popularCount = cfg.plans.filter((p) => p.isPopular).length;
    assert.equal(popularCount, 1);

    const seg = SEGMENT_CONFIG[key];
    assert.equal(seg.modules.length, 6);
    assert.equal(seg.keyBenefits.length, 3);
    assert.ok(seg.demoCompanyName.length > 0);
  }

  assert.equal(mapCategoryToPricingTab('kucuk_isletme'), 'kucuk_market');
  assert.equal(mapCategoryToPricingTab('eticaret_stoklu'), 'eticaret');
  assert.equal(mapCategoryToPricingTab('dropshipping'), 'dropshipping');
  assert.equal(mapCategoryToPricingTab('zincir_market'), 'zincir_market');
});

test('getCategoryMenu returns exact required menu structure for all 4 customer categories', () => {
  assert.deepEqual(
    getCategoryMenu('kucuk_isletme').map((m) => m.label),
    ['Bugün Ne Yapmalıyım', 'Ürünler & Stok', 'Siparişler', 'Uyarılar', 'Ayarlar']
  );

  assert.deepEqual(
    getCategoryMenu('zincir_market').map((m) => m.label),
    [
      'Genel Bakış',
      'Karar Kutusu',
      'Depo & Şube Haritası',
      'Stok & Transfer',
      'SKT & Fire',
      'Tedarik Ağı',
      'Tahminler',
      'Raporlar',
      'Ayarlar & ML Motoru',
    ]
  );

  assert.deepEqual(
    getCategoryMenu('eticaret_stoklu').map((m) => m.label),
    [
      'Genel Bakış',
      'Karar Kutusu',
      'Kanallar & Stok Senkronu',
      'ABC-XYZ',
      'Kampanya Planlayıcı',
      'İadeler',
      'Tahminler',
      'Tedarik & Siparişler (PO)',
      'Ayarlar & ML Motoru',
    ]
  );

  assert.deepEqual(
    getCategoryMenu('dropshipping').map((m) => m.label),
    [
      'Genel Bakış',
      'Karar Kutusu',
      'Kâr & Marj',
      'Tedarikçiler',
      'Satış Coğrafyası',
      'Ürün Fırsatları',
      'Uyarılar',
      'Tahminler & Trend Analizi',
      'Ayarlar & Mağaza Bağlantıları',
    ]
  );
});

test('retrainModelMetrics improves accuracy smoothly and computeStockoutRisk flags lead time gaps', () => {
  const retrained = retrainModelMetrics(INITIAL_ML_MODELS.xgboost, 'Az önce');
  assert.ok(retrained.accuracyPct > INITIAL_ML_MODELS.xgboost.accuracyPct);
  assert.ok(retrained.wapePct < INITIAL_ML_MODELS.xgboost.wapePct);
  assert.equal(retrained.lastTrainedAt, 'Az önce');

  const risk = computeStockoutRisk({
    currentStock: 126,
    dailyVelocity: 7,
    leadTimeDays: 30,
  });
  assert.equal(risk.daysLeft, 18);
  assert.equal(risk.stockoutDays, 12);
  assert.equal(risk.isUrgent, true);
});

test('package entitlements unlock features progressively from Baslangic to Buyume to Kurumsal', () => {
  assert.equal(hasFeatureAccess('zincir_market', 'baslangic', 'overview'), true);
  assert.equal(hasFeatureAccess('zincir_market', 'baslangic', 'store_map'), false);
  assert.equal(hasFeatureAccess('zincir_market', 'buyume', 'store_map'), true);
  assert.equal(hasFeatureAccess('eticaret_stoklu', 'baslangic', 'abc_xyz'), false);
  assert.equal(hasFeatureAccess('eticaret_stoklu', 'buyume', 'abc_xyz'), true);
  assert.equal(hasFeatureAccess('kucuk_isletme', 'buyume', 'api_access'), false);
  assert.equal(hasFeatureAccess('kucuk_isletme', 'kurumsal', 'api_access'), true);

  assert.equal(getRequiredPlanForFeature('zincir_market', 'store_map'), 'buyume');
  assert.equal(getRequiredPlanForFeature('kucuk_isletme', 'api_access'), 'kurumsal');
});

test('validateAuthForm catches invalid email, short password, and missing company name on register', () => {
  const invalidRegister = validateAuthForm({
    mode: 'register',
    email: 'not-an-email',
    password: '123',
    companyName: '',
  });
  assert.ok(invalidRegister.email);
  assert.ok(invalidRegister.password);
  assert.ok(invalidRegister.companyName);

  const validLogin = validateAuthForm({
    mode: 'login',
    email: 'operasyon@ornek.com',
    password: 'secret123',
  });
  assert.deepEqual(validLogin, {});
});

test('assistantEngine provides mode-specific quick chips and actionable keyword replies', () => {
  assert.equal(QUICK_CHIPS_BY_MODE.kucuk_isletme.length, 3);
  assert.equal(QUICK_CHIPS_BY_MODE.zincir_market.length, 3);
  assert.equal(QUICK_CHIPS_BY_MODE.eticaret_stoklu.length, 3);
  assert.equal(QUICK_CHIPS_BY_MODE.dropshipping.length, 3);

  const waReply = generateAssistantReply(
    'WhatsApp toptancı listesini hazırla',
    'kucuk_isletme',
    { estimatedNeedTl: 8400, criticalCount: 4 }
  );
  assert.ok(waReply.actions?.some((a) => a.type === 'copy'));

  const transferReply = generateAssistantReply(
    'Hangi şubede acil açık var?',
    'zincir_market',
    { criticalBranchNames: ['Ankara Şube', 'Antalya Şube'] }
  );
  assert.ok(transferReply.text.includes('Ankara Şube'));
  assert.ok(transferReply.actions?.some((a) => a.targetTab === 'transfer'));

  const ecomReply = generateAssistantReply('İade oranı en yüksek ürün hangisi?', 'eticaret_stoklu');
  assert.ok(ecomReply.actions?.some((a) => a.targetTab === 'returns'));

  const dsReply = generateAssistantReply('Trend yükselen fırsat ürünü öner', 'dropshipping');
  assert.ok(dsReply.actions?.some((a) => a.targetTab === 'trends'));
});

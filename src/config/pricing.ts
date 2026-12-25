import type { BillingCycle, PricingCategoryConfig, PricingCategoryTab } from '../types/domain';

export const ANNUAL_DISCOUNT_RATE = 0.2;

export const PRICING_CONFIG: Record<PricingCategoryTab, PricingCategoryConfig> = {
  dropshipping: {
    id: 'dropshipping',
    title: 'Dropshipping (Stoksuz Satış)',
    subtitle: 'Tedarikçi fiyat ve stok dalgalanmalarına karşı kâr marjınızı koruyan paketler.',
    plans: [
      {
        tier: 'baslangic',
        name: 'Başlangıç',
        audience: 'Yeni başlayan stoksuz satıcılar için',
        monthlyPriceTl: 499,
        limits: {
          warehouses: '1 Mağaza',
          products: '500 Ürün',
          users: '1 Kullanıcı',
        },
        highlights: [
          'Kargo, komisyon ve iade sonrası net kâr hesabı',
          'Günlük tedarikçi stok kontrolü ve uyarılar',
          'Yüksek iade oranı gösteren ürün işaretleme',
          'Hazır Excel / CSV şablonuyla kolay aktarım',
        ],
        ctaLabel: 'Başlangıç ile Başla',
      },
      {
        tier: 'buyume',
        name: 'Büyüme',
        audience: 'Çoklu tedarikçiyle çalışan aktif satıcılar için',
        monthlyPriceTl: 1190,
        isPopular: true,
        limits: {
          warehouses: '5 Mağaza',
          products: '5.000 Ürün',
          users: '5 Kullanıcı',
        },
        highlights: [
          'Çoklu tedarikçi kıyaslama ve alternatif önerisi',
          'Ani fiyat/stok anomali alarmı ve satışı durdurma',
          'Reklam maliyeti (CAC) dahil hedef net marj takibi',
          'Öne Çıkar / Bırak ürün fırsat listesi',
        ],
        ctaLabel: 'Büyüme Paketini Seç',
      },
      {
        tier: 'kurumsal',
        name: 'Kurumsal',
        audience: 'Yüksek sipariş hacimli dropship operasyonları için',
        monthlyPriceTl: null,
        limits: {
          warehouses: 'Sınırsız Mağaza',
          products: 'Sınırsız Ürün',
          users: 'Sınırsız Kullanıcı',
        },
        highlights: [
          'Otomatik tedarikçi geçiş kuralları ve API bağlantısı',
          'Bölgesel teslimat süresi ve iade haritası',
          'Özel kârlılık ve dinamik fiyat önerileri',
          'Öncelikli kurulum ve müşteri başarı uzmanı',
        ],
        ctaLabel: 'Teklif Alın',
      },
    ],
    comparisonRows: [
      { feature: 'Bağlı Mağaza Sayısı', baslangic: '1 Mağaza', buyume: '5 Mağaza', kurumsal: 'Sınırsız' },
      { feature: 'Takip Edilen Ürün', baslangic: '500 Ürün', buyume: '5.000 Ürün', kurumsal: 'Sınırsız' },
      { feature: 'Çoklu Tedarikçi Kıyaslama', baslangic: 'Temel Liste', buyume: 'Tam Kıyas + Skor', kurumsal: 'Otomatik Geçiş' },
      { feature: 'Fiyat & Stok Anomali Alarmı', baslangic: 'Günlük Özet', buyume: 'Anlık Durdur Uyarısı', kurumsal: 'Otomatik Kapatma' },
      { feature: 'Net Kâr & İade Tuzağı Analizi', baslangic: 'Ürün Bazlı', buyume: 'Reklam & İade Dahil', kurumsal: 'Dinamik Fiyatlama' },
      { feature: 'Bölgesel Teslimat Analizi', baslangic: 'Dahil Değil', buyume: 'Şehir Bazlı Özet', kurumsal: 'Detaylı Bölge Haritası' },
    ],
  },

  eticaret: {
    id: 'eticaret',
    title: 'E-Ticaret (Trendyol, Hepsiburada, Amazon, Shopify)',
    subtitle: 'Çok kanallı online markalar için varyant dengesi, iade tahmini ve aşırı satış önleme.',
    plans: [
      {
        tier: 'baslangic',
        name: 'Başlangıç',
        audience: 'Tek mağaza + 1 pazaryeri ile satanlar için',
        monthlyPriceTl: 699,
        limits: {
          warehouses: '2 Kanal / Depo',
          products: '1.000 Ürün',
          users: '2 Kullanıcı',
        },
        highlights: [
          'Kendi site ve 1 pazaryeri stok eşitleme',
          'Kritik stok ve tükenme tarihi uyarıları',
          'Temel iade oranı ve stokta bekleyen para özeti',
          'Hızlı Excel / CSV ile ürün ve satış aktarımı',
        ],
        ctaLabel: 'Başlangıç ile Başla',
      },
      {
        tier: 'buyume',
        name: 'Büyüme',
        audience: 'Birden fazla pazaryerinde büyüyen markalar için',
        monthlyPriceTl: 1690,
        isPopular: true,
        limits: {
          warehouses: '10 Kanal / Depo',
          products: '10.000 Ürün',
          users: '8 Kullanıcı',
        },
        highlights: [
          'Trendyol, Hepsiburada, Amazon ve Shopify senkronu',
          'Beden ve renk eğrisine göre dengeli alım önerisi',
          'Satış öncesi iade tahmini ve ölü stok eritme planı',
          'Kampanya ve indirim dönemi ek stok hesaplayıcı',
        ],
        ctaLabel: 'Büyüme Paketini Seç',
      },
      {
        tier: 'kurumsal',
        name: 'Kurumsal',
        audience: 'Yüksek hacimli e-ticaret ve fulfillment ekipleri için',
        monthlyPriceTl: null,
        limits: {
          warehouses: 'Sınırsız Kanal',
          products: 'Sınırsız Ürün',
          users: 'Sınırsız Kullanıcı',
        },
        highlights: [
          'Anlık depo ve pazaryeri webhook / ERP entegrasyonu',
          'Fiyat ve kampanya etkisine özel talep modeli',
          'Şehir bazlı satış yoğunluğu ve iade haritası',
          'Özel eğitim, kurulum ve SLA destek hattı',
        ],
        ctaLabel: 'Teklif Alın',
      },
    ],
    comparisonRows: [
      { feature: 'Satış Kanalı & Depo', baslangic: '2 Kanal', buyume: '10 Kanal', kurumsal: 'Sınırsız' },
      { feature: 'Aktif Ürün / Varyant', baslangic: '1.000 Ürün', buyume: '10.000 Ürün', kurumsal: 'Sınırsız' },
      { feature: 'Beden / Renk Eğrisi Analizi', baslangic: 'Temel Stok', buyume: 'Otomatik Dağılım', kurumsal: 'Sezonluk Asorti Planı' },
      { feature: 'İade Tahmini & Geri Akış', baslangic: 'İade Özeti', buyume: 'Varyant Bazlı Tahmin', kurumsal: 'Maliyet Optimizasyonu' },
      { feature: 'Pazaryeri Senkronu', baslangic: 'Günlük', buyume: 'Aşırı Satış Korumalı', kurumsal: 'Anlık Webhook + API' },
      { feature: 'Kampanya Planlayıcı', baslangic: 'Dahil Değil', buyume: 'Dahil', kurumsal: 'Özel Senaryo Modeli' },
    ],
  },

  kucuk_market: {
    id: 'kucuk_market',
    title: 'Küçük Market & Bakkal',
    subtitle: 'Karmaşadan uzak, telefondan saniyeler içinde sipariş listesi çıkaran pratik paketler.',
    plans: [
      {
        tier: 'baslangic',
        name: 'Başlangıç',
        audience: 'Tek dükkânlı mahalle marketi ve bakkallar için',
        monthlyPriceTl: 299,
        limits: {
          warehouses: '1 Dükkân',
          products: '500 Ürün',
          users: '1 Kullanıcı',
        },
        highlights: [
          'Tek tıkla WhatsApp toptancı sipariş listesi',
          'Kaç günlük stoğunuz kaldığını sade gösteren ekran',
          'Bitmek üzere olan çok satanlar için erken uyarı',
          'Hazır Excel / CSV şablonuyla hızlı başlangıç',
        ],
        ctaLabel: 'Başlangıç ile Başla',
      },
      {
        tier: 'buyume',
        name: 'Büyüme',
        audience: 'Yoğun cirolu marketler ve 2. dükkânı açanlar için',
        monthlyPriceTl: 649,
        isPopular: true,
        limits: {
          warehouses: '3 Dükkân',
          products: '2.500 Ürün',
          users: '3 Kullanıcı',
        },
        highlights: [
          'Toptancı bazında otomatik gruplanan sipariş listesi',
          'Rafta bekleyen parayı ve yavaş satanları görme',
          'Hafta sonu talebine göre otomatik miktar önerisi',
          'Barkodlu Excel çıktısı ve geçmiş sipariş karşılaştırma',
        ],
        ctaLabel: 'Büyüme Paketini Seç',
      },
      {
        tier: 'kurumsal',
        name: 'Kurumsal',
        audience: 'Büyüyen yerel market grupları ve bayiler için',
        monthlyPriceTl: null,
        limits: {
          warehouses: 'Sınırsız Dükkân',
          products: 'Sınırsız Ürün',
          users: 'Sınırsız Kullanıcı',
        },
        highlights: [
          'Kasa ve POS yazılımıyla doğrudan veri aktarımı',
          'Toptancı fiyat değişimlerini takip ve uyarı',
          'Çoklu dükkân stok paylaşım ve geçiş desteği',
          'Telefonla öncelikli kurulum ve kullanım desteği',
        ],
        ctaLabel: 'Teklif Alın',
      },
    ],
    comparisonRows: [
      { feature: 'Dükkân / Depo Sayısı', baslangic: '1 Dükkân', buyume: '3 Dükkân', kurumsal: 'Sınırsız' },
      { feature: 'Aktif Ürün Sayısı', baslangic: '500 Ürün', buyume: '2.500 Ürün', kurumsal: 'Sınırsız' },
      { feature: 'WhatsApp Toptancı Listesi', baslangic: 'Dahil', buyume: 'Toptancıya Göre Gruplu', kurumsal: 'Otomatik Gönderim' },
      { feature: 'Kaç Günlük Stok Kaldı?', baslangic: 'Dahil', buyume: 'Hafta Sonu Dahil', kurumsal: 'Özel Talep Modeli' },
      { feature: 'Yavaş Satan & Nakit Uyarısı', baslangic: 'Temel Liste', buyume: 'İndirim Önerisi', kurumsal: 'Tam Raporlama' },
      { feature: 'POS / Kasa Entegrasyonu', baslangic: 'Excel / CSV', buyume: 'Otomatik Dosya', kurumsal: 'Doğrudan API' },
    ],
  },

  orta_market: {
    id: 'orta_market',
    title: 'Orta Büyüklükte Market (Tekil Süpermarket / Şarküteri)',
    subtitle: 'Taze reyonlarda fireyi düşüren, kör stok kaybını yakalayan süpermarket paketleri.',
    plans: [
      {
        tier: 'baslangic',
        name: 'Başlangıç',
        audience: 'Orta ölçekli tekil market ve şarküteriler için',
        monthlyPriceTl: 799,
        limits: {
          warehouses: '1 Market + Depo',
          products: '2.500 Ürün',
          users: '3 Kullanıcı',
        },
        highlights: [
          'SKT yaklaşan ürünler için erken uyarı listesi',
          'Satılmayan ve rafta unutulan ürün tespiti',
          'Reyon bazlı stok devir hızı özeti',
          'Günlük satış ve sayım dosyası içe aktarma',
        ],
        ctaLabel: 'Başlangıç ile Başla',
      },
      {
        tier: 'buyume',
        name: 'Büyüme',
        audience: 'Yoğun şarküteri ve taze reyonlu süpermarketler için',
        monthlyPriceTl: 1490,
        isPopular: true,
        limits: {
          warehouses: '4 Market / Depo',
          products: '10.000 Ürün',
          users: '8 Kullanıcı',
        },
        highlights: [
          'FEFO / SKT yaklaşan üründe otomatik indirim oranı önerisi',
          'Kör stok (sistemde var, rafta yok) akıllı tespiti',
          'Hafta sonu, bayram ve insert kampanyası hazırlığı',
          'Tedarikçi teslimat gecikmesi ve eksik ürün uyarısı',
        ],
        ctaLabel: 'Büyüme Paketini Seç',
      },
      {
        tier: 'kurumsal',
        name: 'Kurumsal',
        audience: 'Yüksek cirolu hipermarket ve gurme marketler için',
        monthlyPriceTl: null,
        limits: {
          warehouses: 'Sınırsız Depo',
          products: 'Sınırsız Ürün',
          users: 'Sınırsız Kullanıcı',
        },
        highlights: [
          'POS / ERP canlı entegrasyon ve otomatik sipariş taslağı',
          'Şarküteri ve taze gıda özel fire önleme modeli',
          'Kategori yöneticisine özel detaylı kârlılık raporları',
          'Yerinde kurulum eğitimi ve özel destek hattı',
        ],
        ctaLabel: 'Teklif Alın',
      },
    ],
    comparisonRows: [
      { feature: 'Market / Depo Sayısı', baslangic: '1 Market + Depo', buyume: '4 Market / Depo', kurumsal: 'Sınırsız' },
      { feature: 'Aktif Ürün Sayısı', baslangic: '2.500 Ürün', buyume: '10.000 Ürün', kurumsal: 'Sınırsız' },
      { feature: 'FEFO / SKT İndirim Motoru', baslangic: 'Tarih Uyarısı', buyume: 'İndirim Oranı Önerisi', kurumsal: 'Otomatik Kampanya' },
      { feature: 'Kör Stok Tespiti', baslangic: 'Haftalık Liste', buyume: 'Günlük Anlık Tespit', kurumsal: 'Sayım Akışı Dahil' },
      { feature: 'Hafta Sonu & Bayram Planı', baslangic: 'Dahil Değil', buyume: 'Dahil', kurumsal: 'Özel Hava / Tatil Modeli' },
      { feature: 'Tedarikçi Performans Takibi', baslangic: 'Temel Kayıt', buyume: 'Gecikme & Eksik Analizi', kurumsal: 'Tam ERP Bağlantısı' },
    ],
  },

  zincir_market: {
    id: 'zincir_market',
    title: 'Zincir Market & Çok Şubeli Yapı',
    subtitle: 'Merkez depo ve şubeler arasında transferi optimize eden kurumsal perakende paketleri.',
    plans: [
      {
        tier: 'baslangic',
        name: 'Başlangıç',
        audience: '3–8 şubeli yerel market zincirleri için',
        monthlyPriceTl: 1890,
        limits: {
          warehouses: '8 Şube / Depo',
          products: '5.000 Ürün',
          users: '5 Kullanıcı',
        },
        highlights: [
          'Şube stok sağlığı özeti ve kritik ürün uyarıları',
          'Şubeler arası manuel transfer oluşturma ve takip',
          'Merkez depo doluluk ve eksik sevkiyat kontrolü',
          'Standart şube performans karşılaştırması',
        ],
        ctaLabel: 'Başlangıç ile Başla',
      },
      {
        tier: 'buyume',
        name: 'Büyüme',
        audience: 'Bölgesel perakende ağları ve merkez depolar için',
        monthlyPriceTl: 3890,
        isPopular: true,
        limits: {
          warehouses: '25 Şube / Depo',
          products: '25.000 Ürün',
          users: '15 Kullanıcı',
        },
        highlights: [
          'Canlı Türkiye Depo & Şube Haritası',
          'Nakliye maliyeti dahil şubeler arası transfer önerisi',
          'Şube bazlı SKT/fire kontrolü ve kör stok tespiti',
          'Yoldaki mal takibi ve tedarik ağı darboğaz görünümü',
        ],
        ctaLabel: 'Büyüme Paketini Seç',
      },
      {
        tier: 'kurumsal',
        name: 'Kurumsal',
        audience: 'Ulusal zincir marketler ve hipermarket grupları için',
        monthlyPriceTl: null,
        limits: {
          warehouses: 'Sınırsız Şube',
          products: 'Sınırsız Ürün',
          users: 'Sınırsız Kullanıcı',
        },
        highlights: [
          'Otomatik çok şubeli transfer ve dağıtım optimizasyonu',
          'Hava durumu, tatil ve yerel kampanya etkili tahmin',
          'ERP / WMS / POS anlık API entegrasyonu',
          'Özel hesap yöneticisi ve garantili SLA desteği',
        ],
        ctaLabel: 'Teklif Alın',
      },
    ],
    comparisonRows: [
      { feature: 'Şube & Depo Sayısı', baslangic: '8 Şube', buyume: '25 Şube', kurumsal: 'Sınırsız' },
      { feature: 'Aktif Ürün Sayısı', baslangic: '5.000 Ürün', buyume: '25.000 Ürün', kurumsal: 'Sınırsız' },
      { feature: 'Depo & Şube Haritası', baslangic: 'Liste Görünümü', buyume: 'Canlı Türkiye Haritası', kurumsal: 'Ürün Dağılım Modu' },
      { feature: 'Transfer Optimizasyonu', baslangic: 'Manuel Takip', buyume: 'Maliyetli Eşleştirme', kurumsal: 'Otomatik Dağıtım Planı' },
      { feature: 'SKT, Fire & Kör Stok', baslangic: 'Temel Uyarı', buyume: 'Şube Bazlı Kontrol', kurumsal: 'Otomatik Kampanya' },
      { feature: 'Tedarik Ağı & API', baslangic: 'Dahil Değil', buyume: 'Darboğaz Görünümü', kurumsal: 'Tam ERP + Özel API' },
    ],
  },
};

export function calculatePlanPrice(
  monthlyPriceTl: number | null,
  cycle: BillingCycle
): {
  monthlyEquivalent: number | null;
  annualTotal: number | null;
  savingsTl: number;
} {
  if (monthlyPriceTl === null) {
    return { monthlyEquivalent: null, annualTotal: null, savingsTl: 0 };
  }
  if (cycle === 'aylik') {
    return {
      monthlyEquivalent: monthlyPriceTl,
      annualTotal: monthlyPriceTl * 12,
      savingsTl: 0,
    };
  }
  const discountedMonthly = Math.round(monthlyPriceTl * (1 - ANNUAL_DISCOUNT_RATE));
  const annualTotal = discountedMonthly * 12;
  const fullAnnual = monthlyPriceTl * 12;
  return {
    monthlyEquivalent: discountedMonthly,
    annualTotal,
    savingsTl: fullAnnual - annualTotal,
  };
}

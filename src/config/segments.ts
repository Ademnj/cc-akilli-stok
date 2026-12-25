import type { BusinessSegment, CustomerCategory } from '../types/domain';

export interface SegmentModulePreview {
  title: string;
  desc: string;
  metricBadge: string;
}

export interface BusinessSegmentConfig {
  id: BusinessSegment;
  shortLabel: string;
  title: string;
  subtitle: string;
  tagline: string;
  mappedCategory: CustomerCategory;
  demoCompanyName: string;
  demoSubtitle: string;
  outcomeHeadline: string;
  outcomeMetric: string;
  outcomeNote: string;
  keyBenefits: [string, string, string];
  modules: SegmentModulePreview[];
}

export const BUSINESS_SEGMENTS: BusinessSegment[] = [
  'dropshipping',
  'eticaret',
  'kucuk_market',
  'orta_market',
  'zincir_market',
];

export const SEGMENT_CONFIG: Record<BusinessSegment, BusinessSegmentConfig> = {
  dropshipping: {
    id: 'dropshipping',
    shortLabel: 'Dropshipping',
    title: 'Dropshipping (Stoksuz Satış)',
    subtitle: 'Stok tutmadan satanlar için tedarikçi kontrolü, fiyat/stok anomali alarmı ve gerçek net kâr takibi.',
    tagline: 'Tedarikçi stok değişimi ve gizli kesintiler yüzünden zarar etmeyi önleyin.',
    mappedCategory: 'dropshipping',
    demoCompanyName: 'Kuzey Trend Dropship',
    demoSubtitle: 'Çoklu tedarikçi · Fiyat/stok alarmı · Net kâr koruması',
    outcomeHeadline: 'Zararı önle, kârlı ürüne odaklan',
    outcomeMetric: '+%24 daha yüksek net kâr marjı',
    outcomeNote: 'Fiyat artışı ve stok tükenmesi öncesi otomatik uyarı',
    keyBenefits: [
      'Çoklu tedarikçi kıyaslama ve güvenilirlik takibi',
      'Ani fiyat/stok anomali alarmı ve satışı durdurma önerisi',
      'Kargo, komisyon, reklam ve iade sonrası gerçek net kâr',
    ],
    modules: [
      {
        title: 'Çoklu Tedarikçi Karşılaştırma',
        desc: 'Aynı ürünü satan tedarikçileri teslim süresi, stok devamlılığı ve hata oranına göre yan yana kıyaslayın.',
        metricBadge: 'Alternatif önerisi',
      },
      {
        title: 'Fiyat & Stok Anomali Alarmı',
        desc: 'Tedarikçi fiyatı yükseldiğinde veya stok hızla düştüğünde anında bildirim alıp satışı durdurun.',
        metricBadge: 'Zarar koruması',
      },
      {
        title: 'Net Kâr & Kesinti Hesabı',
        desc: 'Ürün maliyeti, kargo, pazaryeri komisyonu, reklam gideri ve iade sonrası elinize kalan gerçek kârı görün.',
        metricBadge: 'Hedef marj ayarı',
      },
      {
        title: 'Öne Çıkar / Bırak Önerileri',
        desc: 'Yüksek marjlı gibi görünüp çok iade edilen ürünleri işaretleyin; kazandıran ürünlere bütçe ayırın.',
        metricBadge: 'İade tuzağı filtresi',
      },
      {
        title: 'Bölgesel Teslimat & İade Özeti',
        desc: 'Hangi şehirde kargo gecikiyor, hangi bölgede iade artıyor net olarak takip edin.',
        metricBadge: 'Şehir bazlı analiz',
      },
      {
        title: 'Günlük Karar Kutusu',
        desc: 'Her sabah "satışı durdur", "tedarikçi değiştir" veya "fiyat güncelle" aksiyonlarını tek listede alın.',
        metricBadge: 'Tek tık onay',
      },
    ],
  },

  eticaret: {
    id: 'eticaret',
    shortLabel: 'E-Ticaret',
    title: 'E-Ticaret (Trendyol, Hepsiburada, Amazon, Shopify)',
    subtitle: 'Çok kanallı online satıcılar için beden/renk eğrisi, iade tahmini ve tek merkezden stok senkronu.',
    tagline: 'Stokta olmayan ürünü satma cezasından ve elde kalan bedenden kurtulun.',
    mappedCategory: 'eticaret_stoklu',
    demoCompanyName: 'ModaEvim E-Ticaret',
    demoSubtitle: 'Trendyol · Hepsiburada · Amazon · Shopify',
    outcomeHeadline: 'Aşırı satışı bitir, kampanyayı kârlı yönet',
    outcomeMetric: '%92 daha az iptal ve stoksuz satış cezası',
    outcomeNote: '4 pazaryeri kanalında otomatik stok eşitleme',
    keyBenefits: [
      'Beden ve renk eğrisine göre dengeli alım miktarı',
      'Satış öncesi ürün bazlı iade tahmini ve maliyet etkisi',
      'Trendyol, Hepsiburada, Amazon ve Shopify anlık senkronu',
    ],
    modules: [
      {
        title: 'Beden & Renk Eğrisi Planı',
        desc: 'Hangi bedenin ve rengin daha hızlı tükendiğini otomatik hesaplayın; elde kalan son beden maliyetini azaltın.',
        metricBadge: 'Varyant dengesi',
      },
      {
        title: 'İade Tahmini & Geri Akış',
        desc: 'İade oranı yüksek ürün ve bedenleri önceden yakalayın; iadeden sağlam dönen stoğu tekrar satışa alın.',
        metricBadge: 'İade maliyet kontrolü',
      },
      {
        title: 'Çoklu Kanal Stok Senkronu',
        desc: 'Trendyol, Hepsiburada, Amazon ve Shopify stoklarını tek panelden eşitleyin; aşırı satışı önleyin.',
        metricBadge: '4 kanal desteği',
      },
      {
        title: 'Kampanya & İndirim Hazırlığı',
        desc: 'Kasım indirimleri ve özel kampanyalar öncesinde gereken ek stoğu ve nakit ihtiyacını önceden görün.',
        metricBadge: 'Kampanya planı',
      },
      {
        title: 'Ölü Stok & Nakit Analizi',
        desc: 'Uzun süredir satılmayan ürünleri belirleyip hızlı eritme indirimiyle bağlı paranızı nakde çevirin.',
        metricBadge: 'Nakit akışını koru',
      },
      {
        title: 'Akıllı Sipariş Önerileri',
        desc: 'Fiyat değişimi ve mevsim etkisini hesaba katarak doğru zamanda, doğru miktarda alım önerisi üretir.',
        metricBadge: 'Karar Kutusu',
      },
    ],
  },

  kucuk_market: {
    id: 'kucuk_market',
    shortLabel: 'Küçük Market',
    title: 'Küçük Market & Bakkal',
    subtitle: 'Tek dükkânlı marketler ve bakkallar için karmaşık terimler olmadan, saniyeler içinde sipariş listesi.',
    tagline: 'Defter ve tahminle uğraşmadan bu hafta ne alacağınızı tek bakışta bilin.',
    mappedCategory: 'kucuk_isletme',
    demoCompanyName: 'Yıldız Mahalle Marketi',
    demoSubtitle: 'Tek tıkla WhatsApp toptancı listesi · Sade ekran',
    outcomeHeadline: 'Doğru ürünü doğru zamanda al',
    outcomeMetric: 'Haftada 6 saat sipariş hazırlama tasarrufu',
    outcomeNote: 'Teknik terim yok, telefondan kolay kullanım',
    keyBenefits: [
      'Tek tıkla WhatsApp toptancı sipariş listesi paylaşımı',
      '"Şu kadar günlük stoğun kaldı" sade göstergesi',
      'Rafta bekleyen parayı ve yavaş satan ürünleri anında görme',
    ],
    modules: [
      {
        title: 'WhatsApp Toptancı Listesi',
        desc: 'Bu hafta eksik düşecek ürünleri toptancıya göre gruplayıp tek tıkla WhatsApp mesajı olarak gönderin.',
        metricBadge: 'Tek tık paylaşım',
      },
      {
        title: 'Kaç Günlük Stok Kaldı?',
        desc: 'Her ürünün yanında sade bir dille kaç günlük satış stoğunuz kaldığını görün; en çok satanlar bitmesin.',
        metricBadge: 'Net sayaç',
      },
      {
        title: 'Bugün Ne Yapmalıyım?',
        desc: 'Karmaşık grafikler yerine sabah açtığınızda doğrudan sipariş verilecek ürün listesini karşınızda bulun.',
        metricBadge: 'Sade arayüz',
      },
      {
        title: 'Rafta Bekleyen Para',
        desc: 'Satışı yavaşlayan ve paranızı rafta kilitleyen ürünleri kolayca fark edip indirimle eritin.',
        metricBadge: 'Nakit koruması',
      },
      {
        title: 'Kolay Excel / CSV Yükleme',
        desc: 'Mevcut ürün listenizi hazır Türkçe şablonla dakikalar içinde içeri aktarın, hemen kullanmaya başlayın.',
        metricBadge: '3 dakikada kurulum',
      },
      {
        title: 'Kritik Stok & Gecikme Uyarısı',
        desc: 'Toptancı teslimatı geciktiğinde veya temel ürün azaldığında telefonunuza net uyarı gelsin.',
        metricBadge: 'Anlık uyarı',
      },
    ],
  },

  orta_market: {
    id: 'orta_market',
    shortLabel: 'Orta Market',
    title: 'Orta Büyüklükte Market (Tekil Süpermarket / Şarküteri)',
    subtitle: 'Geniş reyonlu tekil süpermarket ve şarküteriler için FEFO/SKT indirimi ve kör stok tespiti.',
    tagline: 'Bozulan ürünü çöpe atmadan satın, sistemde var görünüp rafta olmayan ürünü yakalayın.',
    mappedCategory: 'zincir_market',
    demoCompanyName: 'Anadolu Süpermarket & Şarküteri',
    demoSubtitle: 'FEFO/SKT indirimi · Kör stok tespiti · Reyon devir hızı',
    outcomeHeadline: 'Fireyi düşür, raf kaybını önle',
    outcomeMetric: '%31 daha düşük SKT ve bozulma kaynaklı fire',
    outcomeNote: 'Şarküteri, süt ürünü ve taze reyonlar için özel kontrol',
    keyBenefits: [
      'FEFO/SKT yaklaşan ürünler için zamanında indirim önerisi',
      'Kör stok (sistemde var ama rafta satılmayan) tespiti',
      'Hafta sonu ve maaş günü yoğunluğuna göre reyon hazırlığı',
    ],
    modules: [
      {
        title: 'FEFO / SKT İndirim Motoru',
        desc: 'İlk son kullanma tarihi gelen partileri önceliklendirin; bozulmadan önce kaç gün kala ne kadar indirim yapacağınızı bilin.',
        metricBadge: 'Fireyi düşür',
      },
      {
        title: 'Kör Stok Tespiti',
        desc: 'Sistemde stoklu göründüğü halde günlerdir satılmayan ürünleri yakalayın; raf boşluğu ve sayım farklarını erkenden çözün.',
        metricBadge: 'Kayıp önleme',
      },
      {
        title: 'Reyon & Kategori Devir Hızı',
        desc: 'Şarküteri, manav, süt ürünleri ve kuru gıdada hangi reyonun nakit ürettiğini net karşılaştırın.',
        metricBadge: 'Reyon performansı',
      },
      {
        title: 'Hafta Sonu & Kampanya Stoğu',
        desc: 'Cuma–Pazar yoğunluğu, bayram ve insert indirimleri öncesi ideal sipariş miktarını hesaplayın.',
        metricBadge: 'Talep hazırlığı',
      },
      {
        title: 'Toptancı & Tedarikçi Takibi',
        desc: 'Eksik teslimat yapan veya sürekli geciken tedarikçileri işaretleyip güvenilir alım planı kurun.',
        metricBadge: 'Zamanında teslimat',
      },
      {
        title: 'Otomatik Günlük Yenileme',
        desc: 'Her sabah satılan ürünleri kontrol edip kritik seviyeye inen kalemler için sipariş taslağı oluşturun.',
        metricBadge: 'Karar Kutusu',
      },
    ],
  },

  zincir_market: {
    id: 'zincir_market',
    shortLabel: 'Zincir Market',
    title: 'Zincir Market & Çok Şubeli Yapı',
    subtitle: 'Çok şubeli perakende grupları için şubeler arası transfer optimizasyonu ve merkezi stok yönetimi.',
    tagline: 'Bir şubede çürüyen ürünü diğer şubedeki yok satmaya dönüşmeden taşıyın.',
    mappedCategory: 'zincir_market',
    demoCompanyName: 'Ege & Marmara Market Zinciri',
    demoSubtitle: 'Çoklu şube haritası · Transfer optimizasyonu · Merkez depo',
    outcomeHeadline: 'Stoku şubeler arasında en kârlı şekilde dengele',
    outcomeMetric: '%28 daha düşük nakliye ve stok taşıma maliyeti',
    outcomeNote: 'Merkez depo ve tüm şubeler tek canlı haritada',
    keyBenefits: [
      'Nakliye maliyeti dahil şubeler arası transfer optimizasyonu',
      'Canlı Türkiye haritasında tüm şube ve depo stok sağlığı',
      'Yoldaki mal takibi ve şube bazlı otomatik ikmal planı',
    ],
    modules: [
      {
        title: 'Transfer Optimizasyonu',
        desc: 'Fazla stoğu olan şubeden açığı olan şubeye nakliye maliyetini hesaba katarak en kârlı taşıma planını çıkarın.',
        metricBadge: 'Maliyet optimizasyonu',
      },
      {
        title: 'Canlı Depo & Şube Haritası',
        desc: 'Tüm şubeleri stok sağlığına göre renk kodlu görün; tek ürün seçip şubelerdeki dağılımı anında inceleyin.',
        metricBadge: 'Türkiye haritası',
      },
      {
        title: 'Yoldaki Mal & İkmal Takibi',
        desc: 'Merkez depodan çıkan ve şubelere ulaşmayı bekleyen sevkiyatları anlık olarak stok hesabına dahil edin.',
        metricBadge: 'Merkezi görünüm',
      },
      {
        title: 'Şube Bazlı SKT & Fire Kontrolü',
        desc: 'Yavaş satan şubedeki tarihi yaklaşan partileri hızlı satan şubeye kaydırın veya indirimle eritin.',
        metricBadge: 'Toplam fire azaltma',
      },
      {
        title: 'Tedarik Ağı & Darboğaz Görünümü',
        desc: 'Tedarikçi → merkez depo → şube akışındaki gecikmeleri ve tek tedarikçiye bağımlılık riskini görün.',
        metricBadge: 'Risk haritası',
      },
      {
        title: 'Şube Performans Sıralaması',
        desc: 'Hangi şube nakdi en verimli döndürüyor, hangisinde stok şişiyor tek ekranda karşılaştırın.',
        metricBadge: 'Yönetici özeti',
      },
    ],
  },
};

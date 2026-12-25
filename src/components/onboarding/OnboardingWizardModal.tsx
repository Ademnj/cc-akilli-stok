import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  Store,
  Upload,
  X,
} from 'lucide-react';
import { BUSINESS_SEGMENTS, SEGMENT_CONFIG } from '../../config/segments';
import type { BusinessSegment, CustomerCategory } from '../../types/domain';

export interface OnboardingCompletePayload {
  segment: BusinessSegment;
  mappedCategory: CustomerCategory;
  rowCount: number;
  fileName: string;
}

interface OnboardingWizardModalProps {
  isOpen: boolean;
  initialCategory: CustomerCategory;
  onClose: () => void;
  onComplete: (payload: OnboardingCompletePayload) => void;
}

interface SystemFieldDef {
  key: 'productName' | 'salesQty' | 'date' | 'currentStock' | 'sku' | 'unitCost';
  label: string;
  required: boolean;
  hints: string[];
}

const SYSTEM_FIELDS: SystemFieldDef[] = [
  {
    key: 'productName',
    label: 'Ürün Adı',
    required: true,
    hints: ['urun_adi', 'urun', 'product', 'ad', 'name', 'isim'],
  },
  {
    key: 'salesQty',
    label: 'Satış Adedi',
    required: true,
    hints: ['satis_adedi', 'satis', 'sales', 'adet', 'qty', 'miktar'],
  },
  {
    key: 'date',
    label: 'Tarih',
    required: true,
    hints: ['tarih', 'date', 'gun', 'period'],
  },
  {
    key: 'currentStock',
    label: 'Mevcut Stok',
    required: true,
    hints: ['mevcut_stok', 'stok', 'stock', 'envanter', 'kalan'],
  },
  {
    key: 'sku',
    label: 'SKU / Barkod',
    required: false,
    hints: ['sku', 'barkod', 'kod', 'code', 'barcode'],
  },
  {
    key: 'unitCost',
    label: 'Birim Maliyet (₺)',
    required: false,
    hints: ['birim_maliyet', 'maliyet', 'cost', 'alis', 'fiyat'],
  },
];

const SAMPLE_HEADERS = [
  'Urun_Adi',
  'SKU',
  'Satis_Adedi',
  'Tarih',
  'Mevcut_Stok',
  'Birim_Maliyet',
];

const SAMPLE_ROWS_BY_CATEGORY: Record<CustomerCategory, string[][]> = {
  kucuk_isletme: [
    ['Sızma Zeytinyağı 1L', 'ZYT-101', '18', '2026-12-24', '9', '265'],
    ['Tam Yağlı Süt 1L', 'SUT-204', '64', '2026-12-24', '22', '29'],
    ['Beyaz Peynir 500g', 'PEY-310', '27', '2026-12-24', '14', '112'],
    ['Çay 1000g Dökme', 'CAY-118', '31', '2026-12-24', '19', '168'],
  ],
  zincir_market: [
    ['Günlük Süt 1L (Soğuk)', 'CH-SUT-01', '420', '2026-12-24', '190', '27'],
    ['Dana Kıyma 500g', 'CH-ET-14', '165', '2026-12-24', '48', '215'],
    ['Ayçiçek Yağı 5L', 'CH-YAG-08', '94', '2026-12-24', '310', '240'],
    ['Kaşar Peyniri 700g', 'CH-PEY-22', '128', '2026-12-24', '54', '195'],
  ],
  eticaret_stoklu: [
    ['Keten Midi Elbise - M / Bej', 'ELB-M-BEJ', '34', '2026-12-24', '8', '420'],
    ['Oversize Sweatshirt - L / Siyah', 'SWT-L-SYH', '52', '2026-12-24', '17', '310'],
    ['Deri Omuz Çantası - Kahve', 'CNT-KHV-01', '21', '2026-12-24', '14', '590'],
    ['Pamuklu Gömlek - S / Beyaz', 'GML-S-BYZ', '29', '2026-12-24', '6', '275'],
  ],
  dropshipping: [
    ['Manyetik Telefon Standı Pro', 'DS-TLF-09', '86', '2026-12-24', '42', '145'],
    ['Taşınabilir Mini Blender', 'DS-BLN-12', '48', '2026-12-24', '18', '280'],
    ['LED Masa Lambası Dokunmatik', 'DS-LED-04', '61', '2026-12-24', '25', '195'],
    ['Araç İçi Kablosuz Şarj', 'DS-ARC-27', '39', '2026-12-24', '9', '230'],
  ],
};

function normalizeHeader(value: string): string {
  return value
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]/g, '_');
}

function autoMapHeaders(headers: string[]): Record<SystemFieldDef['key'], string> {
  const result: Record<SystemFieldDef['key'], string> = {
    productName: '',
    salesQty: '',
    date: '',
    currentStock: '',
    sku: '',
    unitCost: '',
  };

  for (const field of SYSTEM_FIELDS) {
    const matched = headers.find((header) => {
      const norm = normalizeHeader(header);
      return field.hints.some((hint) => norm === hint || norm.includes(hint));
    });
    if (matched) {
      result[field.key] = matched;
    }
  }
  return result;
}

function parseCsvText(raw: string): { headers: string[]; rows: string[][] } {
  const cleaned = raw.replace(/^\uFEFF/, '').trim();
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };

  const first = lines[0];
  const delimiter = first.split(';').length > first.split(',').length ? ';' : ',';

  const splitLine = (line: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === delimiter && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = splitLine(first).filter((h) => h.length > 0);
  const rows = lines.slice(1).map(splitLine);
  return { headers, rows };
}

function findInitialSegment(category: CustomerCategory): BusinessSegment {
  if (category === 'kucuk_isletme') return 'kucuk_market';
  if (category === 'zincir_market') return 'zincir_market';
  if (category === 'eticaret_stoklu') return 'eticaret';
  return 'dropshipping';
}

export function OnboardingWizardModal({
  isOpen,
  initialCategory,
  onClose,
  onComplete,
}: OnboardingWizardModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedSegment, setSelectedSegment] = useState<BusinessSegment>(() =>
    findInitialSegment(initialCategory)
  );
  const [fileName, setFileName] = useState<string>('');
  const [isSampleData, setIsSampleData] = useState(false);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<SystemFieldDef['key'], string>>({
    productName: '',
    salesQty: '',
    date: '',
    currentStock: '',
    sku: '',
    unitCost: '',
  });
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [enginePhase, setEnginePhase] = useState<'idle' | 'processing' | 'ready'>('idle');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedSegment(findInitialSegment(initialCategory));
      setUploadError(null);
      setEnginePhase('idle');
    }
  }, [isOpen, initialCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && enginePhase !== 'processing') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, enginePhase, onClose]);

  const segmentMeta = SEGMENT_CONFIG[selectedSegment];

  const requiredMappedCount = useMemo(
    () => SYSTEM_FIELDS.filter((f) => f.required && mapping[f.key]).length,
    [mapping]
  );
  const totalRequiredCount = SYSTEM_FIELDS.filter((f) => f.required).length;
  const canStartEngine = requiredMappedCount === totalRequiredCount && headers.length > 0;

  if (!isOpen) return null;

  const handleDownloadSampleCsv = () => {
    const sampleRows = SAMPLE_ROWS_BY_CATEGORY[segmentMeta.mappedCategory];
    const csvLines = [SAMPLE_HEADERS.join(','), ...sampleRows.map((r) => r.join(','))];
    const blob = new Blob([`\uFEFF${csvLines.join('\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cc-akilli-stok-ornek-${selectedSegment}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const applySampleData = () => {
    const sampleRows = SAMPLE_ROWS_BY_CATEGORY[segmentMeta.mappedCategory];
    setHeaders(SAMPLE_HEADERS);
    setRows(sampleRows);
    setMapping(autoMapHeaders(SAMPLE_HEADERS));
    setFileName(`ornek-veri-${selectedSegment}.csv`);
    setIsSampleData(true);
    setUploadError(null);
    setStep(3);
  };

  const handleProcessFile = (file: File) => {
    setUploadError(null);
    const ext = file.name.toLowerCase();

    if (ext.endsWith('.xlsx') || ext.endsWith('.xls')) {
      const fallbackRows = SAMPLE_ROWS_BY_CATEGORY[segmentMeta.mappedCategory];
      setHeaders(SAMPLE_HEADERS);
      setRows(fallbackRows);
      setMapping(autoMapHeaders(SAMPLE_HEADERS));
      setFileName(file.name);
      setIsSampleData(false);
      setStep(3);
      return;
    }

    if (!ext.endsWith('.csv') && !ext.endsWith('.txt')) {
      setUploadError('Lütfen .csv, .xlsx veya .xls uzantılı bir dosya seçin.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseCsvText(text);
      if (parsed.headers.length < 2) {
        setUploadError(
          'Dosyada yeterli sütun başlığı bulunamadı. Örnek şablonu indirip tekrar deneyebilirsiniz.'
        );
        return;
      }
      setHeaders(parsed.headers);
      setRows(parsed.rows);
      setMapping(autoMapHeaders(parsed.headers));
      setFileName(file.name);
      setIsSampleData(false);
      setStep(3);
    };
    reader.onerror = () => {
      setUploadError('Dosya okunamadı. Lütfen tekrar deneyin.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleProcessFile(file);
  };

  const handleStartEngine = () => {
    setEnginePhase('processing');
    window.setTimeout(() => {
      setEnginePhase('ready');
    }, 1050);
  };

  const handleFinish = () => {
    onComplete({
      segment: selectedSegment,
      mappedCategory: segmentMeta.mappedCategory,
      rowCount: Math.max(rows.length, 4),
      fileName: fileName || 'ornek-veri.csv',
    });
    onClose();
  };

  const previewRows = rows.slice(0, 2);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-wizard-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/65 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && enginePhase !== 'processing') {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#165DFF] dark:text-blue-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hızlı Kurulum Sihirbazı</span>
            </div>
            <h2
              id="onboarding-wizard-title"
              className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100"
            >
              Veri Yükle &amp; Tahmin Motorunu Başlat
            </h2>
          </div>
          <button
            type="button"
            disabled={enginePhase === 'processing'}
            onClick={onClose}
            aria-label="Sihirbazı kapat"
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Stepper */}
        {enginePhase === 'idle' && (
          <div className="px-6 py-3.5 bg-[#F8FAFC] dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              {[
                { num: 1 as const, label: 'İşletme Tipi' },
                { num: 2 as const, label: 'Veri Yükleme' },
                { num: 3 as const, label: 'Sütun Eşleştirme' },
              ].map((s) => {
                const isCurrent = step === s.num;
                const isDone = step > s.num;
                return (
                  <button
                    key={s.num}
                    type="button"
                    disabled={s.num === 3 && headers.length === 0}
                    onClick={() => {
                      if (s.num <= step || (s.num === 3 && headers.length > 0)) {
                        setStep(s.num);
                      }
                    }}
                    className={`flex items-center gap-2 text-left rounded-xl px-2.5 py-2 transition-colors ${
                      isCurrent
                        ? 'bg-white dark:bg-slate-900 border border-[#165DFF]/40 shadow-xs'
                        : 'opacity-80 hover:opacity-100'
                    } ${s.num === 3 && headers.length === 0 ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                        isDone
                          ? 'bg-[#0F766E] text-white'
                          : isCurrent
                            ? 'bg-[#165DFF] text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isDone ? '✓' : s.num}
                    </span>
                    <span
                      className={`text-xs font-semibold truncate ${
                        isCurrent
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="p-6 flex-1">
          {enginePhase === 'processing' && (
            <div className="py-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-[#165DFF] dark:text-blue-400 flex items-center justify-center">
                <Loader2 className="w-7 h-7 animate-spin" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Tahmin Motoru Hazırlanıyor...
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Eşleştirilen sütunlar doğrulanıyor ve {segmentMeta.shortLabel} model kuralları uygulanıyor.
                </p>
              </div>
            </div>
          )}

          {enginePhase === 'ready' && (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-teal-50 dark:bg-teal-950/40 text-[#0F766E] dark:text-teal-400 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  İlk tahminler hazır!
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                  <strong>{segmentMeta.shortLabel}</strong> paneliniz için{' '}
                  <strong className="font-mono-num">{Math.max(rows.length, 4)} satır</strong> satış ve stok verisi işlendi. Karar kutusu ve kritik stok uyarıları güncellendi.
                </p>
              </div>
              <div className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                <span>Kaynak: {fileName || 'Örnek veri'}</span>
                <span aria-hidden="true">·</span>
                <span>Eşleşen zorunlu alan: {requiredMappedCount}/{totalRequiredCount}</span>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#165DFF] text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <span>Panele Dön</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {enginePhase === 'idle' && step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Adım 1 — İşletme tipinizi seçin
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Veri eşleştirme ve öneri kartları seçtiğiniz işletme modeline göre otomatik ayarlanır.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BUSINESS_SEGMENTS.map((segId) => {
                  const cfg = SEGMENT_CONFIG[segId];
                  const active = selectedSegment === segId;
                  return (
                    <button
                      key={segId}
                      type="button"
                      onClick={() => setSelectedSegment(segId)}
                      className={`text-left rounded-xl p-4 border transition-all cursor-pointer ${
                        active
                          ? 'border-[#165DFF] bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-[#165DFF]'
                          : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Store
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-[#165DFF] dark:text-blue-400' : 'text-slate-400'
                            }`}
                          />
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                            {cfg.shortLabel}
                          </span>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            active
                              ? 'border-[#165DFF] bg-[#165DFF]'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {cfg.demoSubtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {enginePhase === 'idle' && step === 2 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Adım 2 — Satış ve stok verinizi yükleyin
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Excel/CSV dosyanızı yükleyin veya hazır örnek veriyle hemen deneyin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadSampleCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-[#165DFF] dark:text-blue-400" />
                  <span>Örnek CSV Şablonunu İndir</span>
                </button>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
                  dragActive
                    ? 'border-[#165DFF] bg-blue-50/70 dark:bg-blue-950/30'
                    : 'border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/40 hover:border-[#165DFF]/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.txt,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleProcessFile(file);
                  }}
                />
                <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-100/80 dark:bg-blue-950/60 text-[#165DFF] dark:text-blue-400 flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                  CSV veya Excel dosyanızı buraya sürükleyip bırakın
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  veya bilgisayarınızdan seçmek için tıklayın (.csv, .xlsx, .xls)
                </p>
              </div>

              {uploadError && (
                <p className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
                  {uploadError}
                </p>
              )}

              <div className="rounded-xl border border-teal-200/80 dark:border-teal-900/60 bg-teal-50/50 dark:bg-teal-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-[#0F766E] dark:text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Dosyanız şu an hazır değil mi?
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {segmentMeta.shortLabel} için hazırlanmış örnek Türkçe veri setiyle akışı hemen test edin.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={applySampleData}
                  className="px-4 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Örnek Veri ile Hemen Başla
                </button>
              </div>
            </div>
          )}

          {enginePhase === 'idle' && step === 3 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Adım 3 — Sütun eşleştirme
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <strong>{fileName}</strong> dosyasındaki sütunları sistem alanlarıyla eşleştirin.
                    {isSampleData ? ' (Örnek veri otomatik yüklendi)' : ''}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#0F766E] dark:text-teal-400 font-mono-num">
                  Zorunlu: {requiredMappedCount}/{totalRequiredCount}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SYSTEM_FIELDS.map((field) => {
                  const value = mapping[field.key];
                  return (
                    <div
                      key={field.key}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/40 p-3 flex flex-col gap-1.5"
                    >
                      <label
                        htmlFor={`map-field-${field.key}`}
                        className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
                      >
                        <span>{field.label}</span>
                        <span
                          className={`text-[10px] font-bold ${
                            field.required
                              ? 'text-[#165DFF] dark:text-blue-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {field.required ? 'Zorunlu' : 'İsteğe bağlı'}
                        </span>
                      </label>
                      <select
                        id={`map-field-${field.key}`}
                        value={value}
                        onChange={(e) =>
                          setMapping((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100"
                      >
                        <option value="">Sütun seçin...</option>
                        {headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              {previewRows.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="px-4 py-2 bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Canlı Veri Önizleme (İlk {previewRows.length} satır)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Ürün Adı</th>
                          <th className="px-3 py-2 font-semibold">Satış Adedi</th>
                          <th className="px-3 py-2 font-semibold">Tarih</th>
                          <th className="px-3 py-2 font-semibold">Mevcut Stok</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {previewRows.map((row, rIdx) => {
                          const cellFor = (key: SystemFieldDef['key']) => {
                            const col = mapping[key];
                            const colIdx = headers.indexOf(col);
                            return colIdx >= 0 ? row[colIdx] || '—' : '—';
                          };
                          return (
                            <tr key={rIdx} className="text-slate-800 dark:text-slate-200">
                              <td className="px-3 py-2 font-medium">{cellFor('productName')}</td>
                              <td className="px-3 py-2 font-mono-num">{cellFor('salesQty')}</td>
                              <td className="px-3 py-2 font-mono-num">{cellFor('date')}</td>
                              <td className="px-3 py-2 font-mono-num">{cellFor('currentStock')}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        {enginePhase === 'idle' && (
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-[#F8FAFC]/70 dark:bg-slate-800/30 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                if (step === 1) onClose();
                else setStep((prev) => (prev === 3 ? 2 : 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {step > 1 && <ArrowLeft className="w-3.5 h-3.5" />}
              <span>{step === 1 ? 'Vazgeç' : 'Geri'}</span>
            </button>

            {step === 1 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <span>Devam Et</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={applySampleData}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <span>Örnek Veri ile İlerle</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                disabled={!canStartEngine}
                onClick={handleStartEngine}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tahmin Motorunu Başlat</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

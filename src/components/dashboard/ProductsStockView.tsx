import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Pencil,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  calculateDaysLeft,
  formatMoney,
  generateProductsCsv,
  getProductStockStatus,
  type BusinessSettings,
  type SmallBizProduct,
  type SmallBizSupplier,
} from '../../data/smallBusinessData';

interface ProductsStockViewProps {
  products: SmallBizProduct[];
  suppliers: SmallBizSupplier[];
  settings: BusinessSettings;
  globalSearch?: string;
  onAddStockTen: (productId: string) => void;
  onAddProduct: (product: Omit<SmallBizProduct, 'id'>) => void;
  onUpdateProduct: (product: SmallBizProduct) => void;
  onBulkImportProducts: (products: Array<Omit<SmallBizProduct, 'id'>>) => void;
}

export function ProductsStockView({
  products,
  suppliers,
  settings,
  globalSearch = '',
  onAddStockTen,
  onAddProduct,
  onUpdateProduct,
  onBulkImportProducts,
}: ProductsStockViewProps) {
  const [search, setSearch] = useState(globalSearch);
  const [categoryFilter, setCategoryFilter] = useState('Tümü');
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formState, setFormState] = useState({
    name: '',
    sku: '',
    category: 'Temel Gıda',
    supplierId: suppliers[0]?.id || '',
    currentStock: '10',
    criticalThreshold: '15',
    dailySalesRate: '2',
    unitCostTl: '50',
    salePriceTl: '70',
    unitLabel: 'Adet',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ['Tümü', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'tr'))];
  }, [products]);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = categoryFilter === 'Tümü' || p.category === categoryFilter;
      const matchesSearch =
        !effectiveSearch ||
        p.name.toLowerCase().includes(effectiveSearch) ||
        p.sku.toLowerCase().includes(effectiveSearch) ||
        p.category.toLowerCase().includes(effectiveSearch);
      return matchesCat && matchesSearch;
    });
  }, [products, categoryFilter, effectiveSearch]);

  const openCreateModal = () => {
    setFormError(null);
    setEditingId(null);
    setFormState({
      name: '',
      sku: `URN-${100 + products.length + 1}`,
      category: 'Temel Gıda',
      supplierId: suppliers[0]?.id || '',
      currentStock: '10',
      criticalThreshold: '15',
      dailySalesRate: '2',
      unitCostTl: '50',
      salePriceTl: '70',
      unitLabel: 'Adet',
    });
    setModalMode('create');
  };

  const openEditModal = (product: SmallBizProduct) => {
    setFormError(null);
    setEditingId(product.id);
    setFormState({
      name: product.name,
      sku: product.sku,
      category: product.category,
      supplierId: product.supplierId,
      currentStock: String(product.currentStock),
      criticalThreshold: String(product.criticalThreshold),
      dailySalesRate: String(product.dailySalesRate),
      unitCostTl: String(product.unitCostTl),
      salePriceTl: String(product.salePriceTl),
      unitLabel: product.unitLabel,
    });
    setModalMode('edit');
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.sku.trim()) {
      setFormError('Ürün adı ve SKU kodu zorunludur.');
      return;
    }

    const payload = {
      name: formState.name.trim(),
      sku: formState.sku.trim().toUpperCase(),
      category: formState.category.trim() || 'Genel',
      supplierId: formState.supplierId || suppliers[0]?.id || 'sup-anadolu',
      currentStock: Math.max(0, Number(formState.currentStock) || 0),
      criticalThreshold: Math.max(0, Number(formState.criticalThreshold) || 0),
      dailySalesRate: Math.max(0, Number(formState.dailySalesRate) || 0),
      unitCostTl: Math.max(0, Number(formState.unitCostTl) || 0),
      salePriceTl: Math.max(0, Number(formState.salePriceTl) || 0),
      unitLabel: formState.unitLabel.trim() || 'Adet',
    };

    if (modalMode === 'edit' && editingId) {
      const existing = products.find((p) => p.id === editingId);
      if (existing) {
        onUpdateProduct({
          ...existing,
          ...payload,
        });
      }
    } else {
      onAddProduct({
        ...payload,
        monthlySoldQty: Math.round(payload.dailySalesRate * 30),
        daysWithoutSale: 0,
      });
    }
    setModalMode(null);
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '').replace(/^\uFEFF/, '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        setImportNotice('Dosyada içe aktarılacak ürün satırı bulunamadı.');
        return;
      }

      const imported: Array<Omit<SmallBizProduct, 'id'>> = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i]
          .split(/[,;]/)
          .map((c) => c.replace(/^"|"$/g, '').trim());
        if (cols.length < 4 || !cols[1]) continue;
        const dailySales = Math.max(0.5, Number(cols[7]) || 2);
        imported.push({
          sku: cols[0] || `CSV-${i}`,
          name: cols[1],
          category: cols[2] || 'Genel',
          supplierId: suppliers[0]?.id || 'sup-anadolu',
          currentStock: Math.max(0, Number(cols[3]) || 0),
          criticalThreshold: Math.max(1, Number(cols[4]) || 10),
          unitCostTl: Math.max(0, Number(cols[5]) || 0),
          salePriceTl: Math.max(0, Number(cols[6]) || 0),
          dailySalesRate: dailySales,
          monthlySoldQty: Math.round(dailySales * 30),
          daysWithoutSale: 0,
          unitLabel: cols[8] || 'Adet',
        });
      }

      if (imported.length > 0) {
        onBulkImportProducts(imported);
        setImportNotice(`${imported.length} ürün başarıyla eklendi.`);
      } else {
        setImportNotice('Geçerli ürün satırı okunamadı. Örnek şablonu indirebilirsiniz.');
      }
      e.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDownloadTemplate = () => {
    const csv = generateProductsCsv(products.slice(0, 3));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cc-akilli-stok-sablon.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar: Search, Category Filter, New Product, CSV Upload */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ürün adı veya SKU ile ara..."
              aria-label="Ürün tablosunda ara"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Kategori filtresi"
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#165DFF]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'Tümü' ? 'Tüm Kategoriler' : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleCsvUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Şablon İndir</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>CSV/Excel Yükle</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Ürün Ekle</span>
          </button>
        </div>
      </div>

      {importNotice && (
        <div
          role="status"
          className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/30 px-4 py-2.5 flex items-center justify-between gap-3 text-xs font-medium text-[#0F766E] dark:text-teal-300"
        >
          <span>{importNotice}</span>
          <button
            type="button"
            onClick={() => setImportNotice(null)}
            className="cursor-pointer hover:underline"
          >
            Kapat
          </button>
        </div>
      )}

      {/* Full-width Interactive Product Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Ürün Adı &amp; SKU</th>
                <th className="py-3.5 px-3">Kategori</th>
                <th className="py-3.5 px-3 text-right">Mevcut Stok</th>
                <th className="py-3.5 px-3 text-right">Kritik Eşik</th>
                <th className="py-3.5 px-3 text-right">Birim Maliyet</th>
                <th className="py-3.5 px-3 text-right">Satış Fiyatı</th>
                <th className="py-3.5 px-3 text-right">Kalan Gün</th>
                <th className="py-3.5 px-3 text-center">Durum</th>
                <th className="py-3.5 px-4 text-right">Hızlı İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredProducts.map((product) => {
                const daysLeft = calculateDaysLeft(product);
                const status = getProductStockStatus(product);
                const badgeClass =
                  status.tone === 'danger'
                    ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-900'
                    : status.tone === 'amber'
                      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900'
                      : status.tone === 'slate'
                        ? 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        : 'bg-teal-50 text-[#0F766E] border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900';

                return (
                  <tr
                    key={product.id}
                    className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {product.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        {product.sku}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-300">
                      {product.category}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num font-bold text-slate-900 dark:text-slate-100">
                      {product.currentStock}{' '}
                      <span className="text-[11px] font-normal text-slate-400">
                        {product.unitLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-600 dark:text-slate-300">
                      {product.criticalThreshold}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                      {formatMoney(product.unitCostTl, settings.currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num font-semibold text-slate-900 dark:text-slate-100">
                      {formatMoney(product.salePriceTl, settings.currency)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-num">
                      <span
                        className={
                          daysLeft <= 3
                            ? 'font-bold text-red-600 dark:text-red-400'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        {daysLeft >= 999 ? '—' : `${daysLeft} gün`}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${badgeClass}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onAddStockTen(product.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer font-mono-num"
                        >
                          +10
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Düzenle</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    Arama veya kategori filtrenizle eşleşen ürün bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 bg-[#F8FAFC] dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Toplam <strong className="text-slate-800 dark:text-slate-200">{filteredProducts.length}</strong> ürün listeleniyor
          </span>
          <span>&quot;+10&quot; ile eklediğiniz stok tüm sayfalardaki kalan gün ve kritik sayılarını anında günceller.</span>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalMode(null);
          }}
        >
          <form
            onSubmit={handleSaveForm}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2
                id="product-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-slate-100"
              >
                {modalMode === 'edit' ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                aria-label="Kapat"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {formError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ürün Adı
                  </label>
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    placeholder="Örn. Ayçiçek Yağı 2L"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SKU Kodu
                  </label>
                  <input
                    type="text"
                    value={formState.sku}
                    onChange={(e) => setFormState((s) => ({ ...s, sku: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={formState.category}
                    onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Toptancı
                  </label>
                  <select
                    value={formState.supplierId}
                    onChange={(e) => setFormState((s) => ({ ...s, supplierId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm"
                  >
                    {suppliers.map((sup) => (
                      <option key={sup.id} value={sup.id}>
                        {sup.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mevcut Stok
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formState.currentStock}
                    onChange={(e) => setFormState((s) => ({ ...s, currentStock: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kritik Eşik
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formState.criticalThreshold}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, criticalThreshold: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Birim Maliyet
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formState.unitCostTl}
                    onChange={(e) => setFormState((s) => ({ ...s, unitCostTl: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Satış Fiyatı
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={formState.salePriceTl}
                    onChange={(e) => setFormState((s) => ({ ...s, salePriceTl: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-sm font-mono-num"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F8FAFC] dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                {modalMode === 'edit' ? 'Değişiklikleri Kaydet' : 'Ürünü Kaydet'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

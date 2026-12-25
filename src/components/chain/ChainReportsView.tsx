import React, { useState } from 'react';
import { Eye, FileSpreadsheet, FileText, X } from 'lucide-react';
import {
  ABC_XYZ_MATRIX,
  buildReportCsv,
  formatChainTl,
  READY_REPORTS,
  type ChainBranch,
  type ChainExpiryLot,
  type ChainSupplier,
  type ReadyReportMeta,
} from '../../data/chainMarketData';

interface ChainReportsViewProps {
  branches: ChainBranch[];
  expiryLots: ChainExpiryLot[];
  suppliers: ChainSupplier[];
}

export function ChainReportsView({
  branches,
  expiryLots,
  suppliers,
}: ChainReportsViewProps) {
  const [previewReport, setPreviewReport] = useState<ReadyReportMeta | null>(null);
  const [selectedCell, setSelectedCell] = useState<string>('AX');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const handleDownloadCsv = (report: ReadyReportMeta) => {
    const csv = buildReportCsv(report.id, branches, expiryLots, suppliers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.id}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusNotice(`${report.title} Excel/CSV olarak indirildi.`);
    window.setTimeout(() => setStatusNotice(null), 2600);
  };

  const handleDownloadPdf = (report: ReadyReportMeta) => {
    setPreviewReport(report);
    setStatusNotice(`${report.title} önizlemesi yazdırılabilir PDF görünümü olarak açıldı.`);
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const activeMatrixCell = ABC_XYZ_MATRIX.find(
    (c) => `${c.abc}${c.xyz}` === selectedCell
  );

  const getCellIntensity = (tiedValueTl: number) => {
    if (tiedValueTl >= 5000000) {
      return 'bg-[#165DFF] text-white border-[#165DFF]';
    }
    if (tiedValueTl >= 2500000) {
      return 'bg-blue-100 text-blue-950 border-blue-200 dark:bg-blue-900/60 dark:text-blue-100 dark:border-blue-800';
    }
    return 'bg-[#F8FAFC] text-slate-800 border-slate-200 dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700';
  };

  return (
    <div className="space-y-6">
      {statusNotice && (
        <div
          role="status"
          className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/80 dark:bg-teal-950/30 px-4 py-2.5 text-xs font-semibold text-[#0F766E] dark:text-teal-300"
        >
          {statusNotice}
        </div>
      )}

      {/* 4 Ready Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {READY_REPORTS.map((report) => (
          <div
            key={report.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#165DFF] dark:text-blue-400">
                  {report.period}
                </span>
                <span className="font-mono-num">{report.recordCount} kayıt</span>
              </div>
              <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100">
                {report.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {report.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPreviewReport(report)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Önizle</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPdf(report)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF İndir</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadCsv(report)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Excel/CSV İndir</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ABC-XYZ Matrix Heatmap */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              ABC-XYZ Stok Sınıfı Matrisi (Isı Haritası)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              A/B/C: Ciro katkısı (Yüksek → Düşük) · X/Y/Z: Talep düzeni (Düzenli → Düzensiz)
            </p>
          </div>
          {activeMatrixCell && (
            <span className="text-xs font-semibold text-[#0F766E] dark:text-teal-400">
              {activeMatrixCell.abc}-{activeMatrixCell.xyz}: {activeMatrixCell.note}
            </span>
          )}
        </div>

        <div className="mt-5 overflow-x-auto">
          <div className="min-w-[600px] grid grid-cols-4 gap-3">
            <div />
            {(['X', 'Y', 'Z'] as const).map((xyz) => (
              <div
                key={xyz}
                className="text-center text-xs font-bold text-slate-600 dark:text-slate-300 pb-1"
              >
                {xyz === 'X' ? 'X — Düzenli Talep' : xyz === 'Y' ? 'Y — Dalgalı Talep' : 'Z — Düzensiz Talep'}
              </div>
            ))}

            {(['A', 'B', 'C'] as const).map((abc) => (
              <React.Fragment key={abc}>
                <div className="flex items-center justify-end pr-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                  {abc === 'A' ? 'A — Yüksek Ciro' : abc === 'B' ? 'B — Orta Ciro' : 'C — Düşük Ciro'}
                </div>
                {(['X', 'Y', 'Z'] as const).map((xyz) => {
                  const cell = ABC_XYZ_MATRIX.find((c) => c.abc === abc && c.xyz === xyz)!;
                  const key = `${abc}${xyz}`;
                  const isSelected = selectedCell === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedCell(key)}
                      className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${getCellIntensity(
                        cell.tiedValueTl
                      )} ${isSelected ? 'ring-2 ring-offset-2 ring-[#165DFF] dark:ring-offset-slate-900' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold opacity-85">
                          {abc}-{xyz}
                        </span>
                        <span className="text-xs font-mono-num font-semibold">
                          {cell.productCount} ürün
                        </span>
                      </div>
                      <p className="mt-2 text-lg font-bold font-mono-num">
                        {formatChainTl(cell.tiedValueTl)}
                      </p>
                      <p className="mt-1 text-[11px] opacity-85 truncate">
                        {cell.note}
                      </p>
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Report Preview Modal */}
      {previewReport && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewReport(null);
          }}
        >
          <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3
                  id="report-preview-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  {previewReport.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Dönem: {previewReport.period}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                aria-label="Önizlemeyi kapat"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-auto">
              {previewReport.id === 'branch_gmroi' && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2 pr-3">Şube</th>
                      <th className="py-2 px-2 text-right">Doluluk</th>
                      <th className="py-2 px-2 text-right">Stok Değeri</th>
                      <th className="py-2 px-2 text-right">Devir Hızı</th>
                      <th className="py-2 pl-2 text-right">GMROI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {branches.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2 pr-3 font-semibold">{b.name}</td>
                        <td className="py-2 px-2 text-right font-mono-num">%{b.occupancyPct}</td>
                        <td className="py-2 px-2 text-right font-mono-num">{formatChainTl(b.stockValueTl)}</td>
                        <td className="py-2 px-2 text-right font-mono-num">{b.turnoverRate}</td>
                        <td className="py-2 pl-2 text-right font-mono-num font-bold">{b.gmroi}x</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {previewReport.id === 'abc_xyz' && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2 pr-3">Sınıf</th>
                      <th className="py-2 px-2 text-right">Ürün Sayısı</th>
                      <th className="py-2 px-2 text-right">Bağlı Tutar</th>
                      <th className="py-2 pl-3">Önerilen Strateji</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {ABC_XYZ_MATRIX.map((c) => (
                      <tr key={`${c.abc}${c.xyz}`}>
                        <td className="py-2 pr-3 font-bold">{c.abc}-{c.xyz}</td>
                        <td className="py-2 px-2 text-right font-mono-num">{c.productCount}</td>
                        <td className="py-2 px-2 text-right font-mono-num">{formatChainTl(c.tiedValueTl)}</td>
                        <td className="py-2 pl-3">{c.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {previewReport.id === 'monthly_waste' && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2 pr-3">Ürün / Lot</th>
                      <th className="py-2 px-2">Şube</th>
                      <th className="py-2 px-2 text-right">Kalan Gün</th>
                      <th className="py-2 pl-2 text-right">Risk Tutarı</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {expiryLots.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2 pr-3 font-semibold">{l.productName} ({l.lotNo})</td>
                        <td className="py-2 px-2">{l.branchName}</td>
                        <td className="py-2 px-2 text-right font-mono-num">{l.daysRemaining} gün</td>
                        <td className="py-2 pl-2 text-right font-mono-num font-bold">{formatChainTl(l.riskValueTl)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {previewReport.id === 'supplier_score' && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2 pr-3">Tedarikçi</th>
                      <th className="py-2 px-2 text-right">Lead Time</th>
                      <th className="py-2 px-2 text-right">OTIF</th>
                      <th className="py-2 pl-2 text-right">Skor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {suppliers.map((s) => (
                      <tr key={s.id}>
                        <td className="py-2 pr-3 font-semibold">{s.name}</td>
                        <td className="py-2 px-2 text-right font-mono-num">{s.leadTimeDays} gün</td>
                        <td className="py-2 px-2 text-right font-mono-num">%{s.otifPct}</td>
                        <td className="py-2 pl-2 text-right font-mono-num font-bold">{s.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="px-6 py-4 bg-[#F8FAFC] dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownloadCsv(previewReport)}
                className="px-4 py-2 rounded-xl bg-[#165DFF] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                Excel/CSV İndir
              </button>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

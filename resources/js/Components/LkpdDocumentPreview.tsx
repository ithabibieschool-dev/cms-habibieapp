import { sanitizeHtml } from '@/Utils/sanitizeHtml';
import { useEffect, useState } from 'react';

interface Props {
    title: string;
    fileName: string;
    fileMime?: string | null;
    previewUrl: string;
    downloadUrl: string;
    printMode?: boolean;
}

interface ExcelSheetData {
    name: string;
    html: string;
}

export default function LkpdDocumentPreview({
    title,
    fileName,
    fileMime,
    previewUrl,
    downloadUrl,
    printMode = false,
}: Props) {
    const ext = (fileName.split('.').pop() || '').toLowerCase();
    const mime = (fileMime || '').toLowerCase();

    const isPdf = ext === 'pdf' || mime.includes('pdf');
    const isImage = ['png', 'jpg', 'jpeg', 'webp'].includes(ext) || mime.startsWith('image/');
    const isDocx = ext === 'docx' || mime.includes('wordprocessingml');
    const isExcel = ['xls', 'xlsx'].includes(ext) || mime.includes('spreadsheetml') || mime.includes('ms-excel');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [docxHtml, setDocxHtml] = useState<string>('');
    const [excelSheets, setExcelSheets] = useState<ExcelSheetData[]>([]);
    const [activeSheetIdx, setActiveSheetIdx] = useState(0);

    useEffect(() => {
        if (!isDocx && !isExcel) {
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(null);
        setDocxHtml('');
        setExcelSheets([]);
        setActiveSheetIdx(0);

        const loadOfficeDocument = async () => {
            try {
                const res = await fetch(previewUrl, { credentials: 'same-origin' });
                if (!res.ok) {
                    throw new Error(`Gagal memuat dokumen (${res.status}).`);
                }
                const arrayBuffer = await res.arrayBuffer();

                if (isDocx) {
                    const mammoth = await import('mammoth');
                    const result = await mammoth.convertToHtml({ arrayBuffer });
                    if (!cancelled) {
                        setDocxHtml(sanitizeHtml(result.value));
                    }
                } else if (isExcel) {
                    const XLSX = await import('xlsx');
                    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
                    const parsedSheets: ExcelSheetData[] = workbook.SheetNames.map((name) => {
                        const sheet = workbook.Sheets[name];
                        const rawHtml = XLSX.utils.sheet_to_html(sheet, { editable: false });
                        return {
                            name,
                            html: sanitizeHtml(rawHtml),
                        };
                    });
                    if (!cancelled) {
                        setExcelSheets(parsedSheets);
                    }
                }
            } catch (err: any) {
                if (!cancelled) {
                    setError(err?.message || 'Gagal merender pratinjau dokumen Office.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadOfficeDocument();

        return () => {
            cancelled = true;
        };
    }, [previewUrl, isDocx, isExcel]);

    if (isPdf) {
        return (
            <div className="space-y-2">
                <iframe
                    src={previewUrl}
                    title={title}
                    className={`w-full rounded-xl border border-slate-200 bg-slate-50 ${
                        printMode ? 'h-[78vh] print:h-[90vh] print:border-0' : 'h-[70vh]'
                    }`}
                />
                {printMode && (
                    <p className="text-[11px] text-slate-500 print:hidden">
                        Tips: Untuk mencetak seluruh halaman PDF dengan rapi tanpa header web, klik tombol <strong>↗️ Buka File Asli</strong> lalu tekan Ctrl+P.
                    </p>
                )}
            </div>
        );
    }

    if (isImage) {
        return (
            <div className={`flex justify-center ${printMode ? '' : 'bg-slate-50 rounded-xl border border-slate-200 p-3'}`}>
                <img
                    src={previewUrl}
                    alt={title}
                    className={`max-w-full object-contain rounded-xl ${
                        printMode ? 'max-h-[82vh] border border-slate-200 print:border-0' : 'max-h-[70vh]'
                    }`}
                />
            </div>
        );
    }

    if (isDocx || isExcel) {
        if (loading) {
            return (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center space-y-2">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                    <p className="text-xs font-medium text-slate-600">
                        Memproses pratinjau {isDocx ? 'dokumen Word (.docx)' : 'spreadsheet Excel'}...
                    </p>
                </div>
            );
        }

        if (error) {
            return (
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center space-y-3">
                    <div className="text-sm font-bold text-rose-800">{error}</div>
                    <a
                        href={downloadUrl}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
                    >
                        ⬇️ Unduh Dokumen
                    </a>
                </div>
            );
        }

        if (isDocx) {
            return (
                <div
                    className={`rounded-xl border border-slate-200 bg-white p-5 sm:p-7 text-sm text-slate-800 leading-relaxed overflow-auto lkpd-office-preview ${
                        printMode ? 'print:border-0 print:p-0 print:overflow-visible' : 'max-h-[70vh]'
                    }`}
                >
                    <style>{`
                        .lkpd-office-preview h1 { font-size: 1.35rem; font-weight: 800; margin: 0.75rem 0 0.5rem; }
                        .lkpd-office-preview h2 { font-size: 1.15rem; font-weight: 700; margin: 0.75rem 0 0.4rem; }
                        .lkpd-office-preview h3 { font-size: 1rem; font-weight: 700; margin: 0.6rem 0 0.3rem; }
                        .lkpd-office-preview p { margin: 0.4rem 0; }
                        .lkpd-office-preview ul, .lkpd-office-preview ol { margin: 0.4rem 0 0.4rem 1.25rem; list-style: revert; }
                        .lkpd-office-preview table { width: 100%; border-collapse: collapse; margin: 0.75rem 0; font-size: 0.8125rem; }
                        .lkpd-office-preview th, .lkpd-office-preview td { border: 1px solid #cbd5e1; padding: 0.4rem 0.6rem; text-align: left; vertical-align: top; }
                        .lkpd-office-preview img { max-width: 100%; height: auto; margin: 0.5rem 0; }
                    `}</style>
                    <div dangerouslySetInnerHTML={{ __html: docxHtml }} />
                </div>
            );
        }

        const currentSheet = excelSheets[activeSheetIdx];
        return (
            <div className="space-y-2">
                {excelSheets.length > 1 && (
                    <div className="flex flex-wrap gap-1.5 print:hidden">
                        {excelSheets.map((s, idx) => (
                            <button
                                key={s.name}
                                type="button"
                                onClick={() => setActiveSheetIdx(idx)}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition ${
                                    idx === activeSheetIdx
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                {s.name}
                            </button>
                        ))}
                    </div>
                )}

                <div
                    className={`rounded-xl border border-slate-200 bg-white p-3 overflow-auto lkpd-excel-preview ${
                        printMode ? 'print:border-0 print:p-0 print:overflow-visible' : 'max-h-[66vh]'
                    }`}
                >
                    <style>{`
                        .lkpd-excel-preview table { width: 100%; border-collapse: collapse; font-size: 0.75rem; color: #1e293b; }
                        .lkpd-excel-preview td, .lkpd-excel-preview th { border: 1px solid #cbd5e1; padding: 0.35rem 0.55rem; white-space: pre-wrap; }
                        .lkpd-excel-preview tr:first-child td { background: #f8fafc; font-weight: 700; }
                    `}</style>
                    {currentSheet ? (
                        <div dangerouslySetInnerHTML={{ __html: currentSheet.html }} />
                    ) : (
                        <p className="text-xs text-slate-500 text-center py-6">Sheet Excel kosong.</p>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-3">
            <div className="text-3xl">📄</div>
            <div className="text-sm font-bold text-slate-800">{fileName}</div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
                Format <strong>.{ext || 'dokumen'}</strong> (Word 97–2003 / format biner lama) tidak dapat dirender langsung di browser. Disarankan menyimpan sebagai <strong>.docx</strong>, <strong>.xlsx</strong>, atau <strong>.pdf</strong> agar bisa langsung di-preview, atau unduh file ini.
            </p>
            <a
                href={downloadUrl}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700"
            >
                ⬇️ Unduh Dokumen
            </a>
        </div>
    );
}

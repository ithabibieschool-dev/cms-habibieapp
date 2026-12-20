import LkpdDocumentPreview from '@/Components/LkpdDocumentPreview';
import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { LearningLkpdItem } from '../Material/Partials/LkpdTab';

interface Props {
    lkpd: LearningLkpdItem;
    previewUrl: string;
    downloadUrl: string;
}

const DAY_LABELS: Record<string, string> = {
    senin: 'Senin',
    selasa: 'Selasa',
    rabu: 'Rabu',
    kamis: 'Kamis',
    jumat: 'Jumat',
    sabtu: 'Sabtu',
    minggu: 'Minggu',
};

export default function LkpdPrint({ lkpd, previewUrl, downloadUrl }: Props) {
    const { systemSettings } = usePage<PageProps>().props;
    const schoolName = systemSettings?.school_name || 'Habibie School';
    const schoolLogoUrl = systemSettings?.school_logo_url || null;

    const ext = (lkpd.file_name.split('.').pop() || '').toLowerCase();
    const isPdf = ext === 'pdf' || (lkpd.file_mime || '').includes('pdf');
    const isImage = ['png', 'jpg', 'jpeg', 'webp'].includes(ext) || (lkpd.file_mime || '').startsWith('image/');

    const scheduleLabel = lkpd.schedule
        ? `${DAY_LABELS[lkpd.schedule.day_of_week?.toLowerCase()] || lkpd.schedule.day_of_week} ${String(lkpd.schedule.start_time || '').slice(0, 5)}-${String(lkpd.schedule.end_time || '').slice(0, 5)} • ${lkpd.schedule.school_class?.name || '-'}`
        : '-';

    return (
        <div className="min-h-screen bg-slate-100 print:bg-white p-4 sm:p-6 print:p-0">
            <Head title={`Cetak LKPD - ${lkpd.title}`} />

            {/* Toolbar Cetak (tersembunyi saat print) */}
            <div className="max-w-5xl mx-auto mb-4 bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3 print:hidden">
                <div className="flex items-center gap-2">
                    <Link
                        href={route('learning-materials.index', { tab: 'lkpd' })}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                        ← Kembali ke LKPD
                    </Link>
                    <span className="text-xs text-slate-500 hidden sm:inline">
                        Pratinjau Cetak Sebelum Pelajaran
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {(isPdf || isImage) && (
                        <a
                            href={previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition"
                        >
                            ↗️ Buka File Asli
                        </a>
                    )}
                    <a
                        href={downloadUrl}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
                    >
                        ⬇️ Unduh File
                    </a>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition"
                    >
                        🖨️ Cetak Sekarang
                    </button>
                </div>
            </div>

            {/* Area Cetak A4 */}
            <div className="max-w-5xl mx-auto bg-white rounded-2xl border border-slate-200 print:border-0 print:rounded-none p-6 sm:p-8 print:p-4 shadow-xs print:shadow-none space-y-5">
                {/* Kop / Identitas LKPD */}
                <div className="border-b-2 border-slate-800 pb-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        {schoolLogoUrl && (
                            <img
                                src={schoolLogoUrl}
                                alt={schoolName}
                                className="w-12 h-12 object-contain"
                            />
                        )}
                        <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                {schoolName}
                            </div>
                            <h1 className="text-lg font-extrabold text-slate-900">
                                LEMBAR KERJA PESERTA DIDIK (LKPD)
                            </h1>
                            <div className="text-sm font-semibold text-indigo-700 print:text-slate-900">
                                {lkpd.title}
                            </div>
                        </div>
                    </div>
                    <div className="text-right text-xs text-slate-600 space-y-0.5">
                        <div>Dicetak: {new Date().toLocaleDateString('id-ID')}</div>
                        {lkpd.lesson_date && <div>Tgl Pelajaran: <strong>{lkpd.lesson_date}</strong></div>}
                    </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 print:bg-white border border-slate-200 rounded-xl p-3 text-xs">
                    <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Mata Pelajaran</div>
                        <div className="font-semibold text-slate-800">{lkpd.subject?.name || '-'}</div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Materi / Topik</div>
                        <div className="font-semibold text-slate-800">{lkpd.topic?.name || '-'}</div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Modul</div>
                        <div className="font-semibold text-slate-800">{lkpd.module?.name || '-'}</div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Jadwal &amp; Guru</div>
                        <div className="font-semibold text-slate-800">{scheduleLabel}</div>
                        <div className="text-[11px] text-slate-500">{lkpd.employee?.name || lkpd.user?.name || '-'}</div>
                    </div>
                </div>

                {lkpd.description && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 print:bg-white px-4 py-2.5 text-xs text-slate-700">
                        <strong>Catatan / Instruksi:</strong> {lkpd.description}
                    </div>
                )}

                {/* Konten Lampiran LKPD */}
                <div className="pt-2">
                    <LkpdDocumentPreview
                        title={lkpd.title}
                        fileName={lkpd.file_name}
                        fileMime={lkpd.file_mime}
                        previewUrl={previewUrl}
                        downloadUrl={downloadUrl}
                        printMode
                    />
                </div>
            </div>
        </div>
    );
}

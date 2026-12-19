import InputError from '@/Components/InputError';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { useForm } from '@inertiajs/react';
import axios from 'axios';
import React, { FormEventHandler, useState } from 'react';

type MatchByOption = 'auto' | 'nisn' | 'nis' | 'nipd' | 'nik' | 'email' | 'name';

const MATCH_BY_OPTIONS: Array<{ value: MatchByOption; label: string }> = [
    { value: 'auto', label: 'Otomatis (NISN → NIS → NIPD)' },
    { value: 'nisn', label: 'NISN' },
    { value: 'nis', label: 'NIS' },
    { value: 'nipd', label: 'NIPD' },
    { value: 'nik', label: 'NIK Siswa' },
    { value: 'email', label: 'Email Siswa' },
    { value: 'name', label: 'Nama Lengkap Siswa' },
];

interface PreviewRow {
    row_number: number;
    action: 'create' | 'update' | 'skip' | 'error';
    matched_by?: string | null;
    existing_student_name?: string | null;
    note: string;
    filled_fields?: string[];
    nisn?: string;
    nis?: string;
    nipd?: string;
    name?: string;
    gender?: string;
    learning_type?: string;
    status?: string;
    regency_name?: string;
    province_name?: string;
    father_name?: string;
    mother_name?: string;
}

interface PreviewResponse {
    file_info?: {
        name: string;
        size_bytes: number;
        extension: string;
        detected_columns: string[];
        unknown_columns: string[];
    };
    summary: {
        total_rows: number;
        total_actionable_students?: number;
        will_create: number;
        will_update: number;
        will_skip: number;
        error_count: number;
    };
    rows: PreviewRow[];
    errors: string[];
}

function formatBytes(bytes: number): string {
    if (!bytes) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface Props {
    show: boolean;
    onClose: () => void;
}

export default function StudentExcelSyncModal({ show, onClose }: Props) {
    const form = useForm<{ file: File | null; match_by: MatchByOption }>({
        file: null,
        match_by: 'auto',
    });

    const [preview, setPreview] = useState<PreviewResponse | null>(null);
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [previewError, setPreviewError] = useState<string | null>(null);

    const runPreview = async (file: File | null, matchBy: MatchByOption) => {
        setPreview(null);
        setPreviewError(null);
        if (!file) return;

        setLoadingPreview(true);
        try {
            const payload = new FormData();
            payload.append('file', file);
            payload.append('match_by', matchBy);
            const res = await axios.post<PreviewResponse>(route('students.import.preview'), payload);
            setPreview(res.data);
        } catch (err: any) {
            const msg =
                err?.response?.data?.errors?.file?.[0] ||
                err?.response?.data?.message ||
                'Gagal membaca file Excel untuk preview.';
            setPreviewError(msg);
        } finally {
            setLoadingPreview(false);
        }
    };

    const handleFileChange = (file: File | null) => {
        form.clearErrors('file');
        form.setData('file', file);
        void runPreview(file, form.data.match_by);
    };

    const handleMatchByChange = (nextMatchBy: MatchByOption) => {
        form.setData('match_by', nextMatchBy);
        if (form.data.file) {
            void runPreview(form.data.file, nextMatchBy);
        }
    };

    const handleClose = () => {
        form.reset();
        setPreview(null);
        setPreviewError(null);
        onClose();
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!form.data.file) return;

        form.post(route('students.import.sync'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                handleClose();
            },
        });
    };

    const actionableCount = (preview?.summary.will_create ?? 0) + (preview?.summary.will_update ?? 0);

    return (
        <Modal show={show} onClose={handleClose} maxWidth="4xl">
            <form onSubmit={handleSubmit} className="flex max-h-[88vh] flex-col overflow-hidden rounded-2xl bg-white">
                <div className="shrink-0 flex items-center justify-between border-b border-gray-100 bg-gray-50/70 px-5 py-4">
                    <div>
                        <h3 className="text-base font-bold text-gray-900">
                            Sinkronisasi Data Buku Induk via Excel
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                            Unduh template resmi, unggah file Excel untuk melihat preview data, pilih kolom acuan, lalu konfirmasi sinkronisasi.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-200 transition"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                    {/* Langkah 1: Download Template / Data Eksisting */}
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-2.5">
                        <h4 className="text-xs font-bold text-indigo-950">
                            1. Unduh Template Excel (.xlsx)
                        </h4>
                        <p className="text-[11px] text-indigo-900/80 leading-relaxed">
                            Gunakan template kosong untuk menambah siswa baru, atau unduh data siswa yang sudah ada untuk mengedit massal.
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <a
                                href={route('students.import.template')}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-indigo-300 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/60 transition shadow-2xs"
                            >
                                <span>📄</span>
                                <span>Unduh Template Kosong (.xlsx)</span>
                            </a>
                            <a
                                href={route('students.import.template', { mode: 'export' })}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-700 transition shadow-2xs"
                            >
                                <span>📊</span>
                                <span>Unduh Data Siswa Saat Ini (.xlsx)</span>
                            </a>
                        </div>
                    </div>

                    {/* Langkah 2: Upload File */}
                    <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-4 space-y-2.5">
                        <h4 className="text-xs font-bold text-gray-900">
                            2. Unggah File Excel / CSV untuk Preview
                        </h4>
                        <input
                            type="file"
                            accept=".xlsx,.csv,.txt"
                            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                            className="block w-full text-xs text-gray-700 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-primary file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-brand-dark cursor-pointer"
                            required
                        />
                        <InputError message={form.errors.file || previewError || undefined} className="mt-1" />
                        <p className="text-[11px] text-gray-500">
                            Format yang didukung: <code>.xlsx</code> atau <code>.csv</code> (maks. 5 MB). Sel yang dikosongkan tidak akan menghapus data lama siswa saat pembaruan.
                        </p>
                    </div>

                    {/* Langkah 3: Preview Data & Pilihan Kolom Acuan */}
                    {loadingPreview && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs font-medium text-slate-600">
                            Memeriksa dan menyiapkan preview data Excel...
                        </div>
                    )}

                    {preview && !loadingPreview && (
                        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="text-xs font-bold text-slate-900">
                                        3. Preview Data ({preview.summary.total_rows} Baris • {actionableCount} Data Siswa Siap Diproses)
                                    </h4>
                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                            + {preview.summary.will_create} Siswa Baru
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                                            ~ {preview.summary.will_update} Diperbarui
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                                            {preview.summary.will_skip} Dilewati
                                        </span>
                                    </div>
                                </div>

                                {/* Keterangan File & Daftar Field yang Akan Disinkronkan */}
                                {preview.file_info && (
                                    <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2 text-[11px]">
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700">
                                            <span>
                                                <strong>File:</strong> {preview.file_info.name}
                                            </span>
                                            <span>
                                                <strong>Format:</strong> {preview.file_info.extension}
                                            </span>
                                            <span>
                                                <strong>Ukuran:</strong> {formatBytes(preview.file_info.size_bytes)}
                                            </span>
                                            <span>
                                                <strong>Total Data Siswa:</strong> {actionableCount} siswa ({preview.summary.will_create} baru, {preview.summary.will_update} update)
                                            </span>
                                        </div>

                                        <div>
                                            <span className="font-semibold text-slate-700">
                                                Field yang terdeteksi &amp; siap ditambahkan/diperbarui ({preview.file_info.detected_columns.length} kolom):
                                            </span>
                                            <div className="mt-1 flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                                                {preview.file_info.detected_columns.map((col) => (
                                                    <span
                                                        key={col}
                                                        className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 font-mono text-[10px] text-indigo-800"
                                                    >
                                                        {col}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {preview.file_info.unknown_columns.length > 0 && (
                                            <div className="text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                                                <strong>Kolom tidak dikenali (diabaikan):</strong>{' '}
                                                <span className="font-mono">{preview.file_info.unknown_columns.join(', ')}</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Pilihan Kolom Acuan Tambah / Edit */}
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                                    <label htmlFor="excel_match_by" className="text-[11px] font-semibold text-slate-700">
                                        Kolom Acuan Pencocokan (Jika cocok → Update, jika tidak cocok → Tambah Baru):
                                    </label>
                                    <select
                                        id="excel_match_by"
                                        value={form.data.match_by}
                                        onChange={(e) => handleMatchByChange(e.target.value as MatchByOption)}
                                        className="rounded-lg border-slate-300 text-xs font-semibold text-slate-800 shadow-2xs focus:border-brand-primary focus:ring-brand-primary"
                                    >
                                        {MATCH_BY_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {preview.errors.length > 0 && (
                                <div className="px-4 py-2.5 bg-rose-50 border-b border-rose-200 text-[11px] text-rose-800 space-y-0.5">
                                    {preview.errors.slice(0, 5).map((err, i) => (
                                        <p key={i}>• {err}</p>
                                    ))}
                                </div>
                            )}

                            {preview.rows.length > 0 && (
                                <div className="max-h-60 overflow-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-[11px]">
                                        <thead className="bg-slate-100 sticky top-0 text-left text-slate-600 font-bold">
                                            <tr>
                                                <th className="px-3 py-2">Baris</th>
                                                <th className="px-3 py-2">Status Aksi</th>
                                                <th className="px-3 py-2">NISN / NIS / NIPD</th>
                                                <th className="px-3 py-2">Nama Siswa</th>
                                                <th className="px-3 py-2">L/P</th>
                                                <th className="px-3 py-2">Jalur</th>
                                                <th className="px-3 py-2">Wilayah</th>
                                                <th className="px-3 py-2">Orang Tua</th>
                                                <th className="px-3 py-2">Field Diisi / Diubah</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {preview.rows.map((r) => (
                                                <tr key={r.row_number} className={r.action === 'skip' ? 'bg-slate-50/70 text-slate-400' : 'hover:bg-slate-50'}>
                                                    <td className="px-3 py-2 font-mono">{r.row_number}</td>
                                                    <td className="px-3 py-2 whitespace-nowrap">
                                                        {r.action === 'create' && (
                                                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                                                                Baru
                                                            </span>
                                                        )}
                                                        {r.action === 'update' && (
                                                            <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-bold text-[10px]">
                                                                Update ({r.matched_by})
                                                            </span>
                                                        )}
                                                        {r.action === 'skip' && (
                                                            <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 font-semibold text-[10px]">
                                                                Lewati
                                                            </span>
                                                        )}
                                                        {r.action === 'error' && (
                                                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px]">
                                                                Error
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2 font-mono whitespace-nowrap">
                                                        {[r.nisn, r.nis, r.nipd].filter(Boolean).join(' / ') || '-'}
                                                    </td>
                                                    <td className="px-3 py-2 font-semibold text-slate-900">
                                                        {r.name || '-'}
                                                        {r.action === 'update' && r.existing_student_name && r.existing_student_name !== r.name && (
                                                            <span className="block text-[10px] font-normal text-slate-500">
                                                                Sebelumnya: {r.existing_student_name}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2">{r.gender || '-'}</td>
                                                    <td className="px-3 py-2 capitalize">{r.learning_type || '-'}</td>
                                                    <td className="px-3 py-2">
                                                        {[r.regency_name, r.province_name].filter(Boolean).join(', ') || '-'}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {[r.father_name, r.mother_name].filter(Boolean).join(' / ') || '-'}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {r.filled_fields && r.filled_fields.length > 0 ? (
                                                            <span
                                                                title={r.filled_fields.join(', ')}
                                                                className="text-[10px] font-mono text-slate-600"
                                                            >
                                                                {r.filled_fields.length} field ({r.filled_fields.slice(0, 4).join(', ')}
                                                                {r.filled_fields.length > 4 ? ', ...' : ''})
                                                            </span>
                                                        ) : (
                                                            '-'
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="shrink-0 flex items-center justify-end gap-2 border-t border-gray-100 bg-gray-50/80 px-5 py-3">
                    <SecondaryButton type="button" onClick={handleClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        disabled={form.processing || loadingPreview || !form.data.file || actionableCount === 0}
                        className="text-xs"
                    >
                        {form.processing
                            ? 'Menyinkronkan...'
                            : actionableCount > 0
                            ? `Proses Sinkronisasi (${actionableCount} Siswa)`
                            : 'Proses Sinkronisasi Excel'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

import InputError from '@/Components/InputError';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { useForm } from '@inertiajs/react';
import axios from 'axios';
import React, { FormEventHandler, useState } from 'react';

type MatchByOption = 'auto' | 'nip' | 'nuptk' | 'nik' | 'email' | 'name';

const MATCH_BY_OPTIONS: Array<{ value: MatchByOption; label: string }> = [
    { value: 'auto', label: 'Otomatis (NIP → NUPTK → NIK → Email)' },
    { value: 'nip', label: 'NIP' },
    { value: 'nuptk', label: 'NUPTK' },
    { value: 'nik', label: 'NIK' },
    { value: 'email', label: 'Email Pegawai' },
    { value: 'name', label: 'Nama Lengkap Pegawai' },
];

interface PreviewRow {
    row_number: number;
    action: 'create' | 'update' | 'skip' | 'error';
    matched_by?: string | null;
    existing_employee_name?: string | null;
    note: string;
    filled_fields?: string[];
    nip?: string;
    nuptk?: string;
    nik?: string;
    name?: string;
    gender?: string;
    type?: string;
    employment_status?: string;
    email?: string;
    phone?: string;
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
        total_actionable_employees?: number;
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

export default function EmployeeExcelSyncModal({ show, onClose }: Props) {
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
            const res = await axios.post<PreviewResponse>(route('employees.import.preview'), payload);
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] || null;
        form.setData('file', selected);
        void runPreview(selected, form.data.match_by);
    };

    const handleMatchByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const nextMatch = e.target.value as MatchByOption;
        form.setData('match_by', nextMatch);
        if (form.data.file) {
            void runPreview(form.data.file, nextMatch);
        }
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!form.data.file) return;

        form.post(route('employees.import.sync'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setPreview(null);
                onClose();
            },
        });
    };

    const handleClose = () => {
        form.clearErrors();
        setPreview(null);
        setPreviewError(null);
        onClose();
    };

    return (
        <Modal show={show} onClose={handleClose} maxWidth="4xl">
            <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[88vh] overflow-y-auto">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Sinkronisasi Excel Data Pendidik &amp; Pegawai
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Unduh template Excel, lengkapi atau perbarui data guru &amp; staf, lalu unggah untuk meninjau preview sebelum disimpan.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                    >
                        ✕
                    </button>
                </div>

                {/* Langkah 1: Unduh Template / Export */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                    <div className="text-xs font-bold text-slate-800">
                        1. Unduh Template atau Data Pegawai Saat Ini
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={route('employees.import.template')}
                            className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
                        >
                            📄 Unduh Template Kosong (.xlsx)
                        </a>
                        <a
                            href={route('employees.import.template', { mode: 'export' })}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition"
                        >
                            📤 Export Data Pegawai Eksisting (.xlsx)
                        </a>
                    </div>
                    <p className="text-[11px] text-slate-500">
                        Kolom didukung: <code>nip, nuptk, nik, name, gender (L/P), type (guru/staf/kepala_sekolah/konselor_bk), employment_status (tetap/kontrak/honorer), phone, email, address, join_date, max_student_capacity, specialization_notes, is_active</code>.
                    </p>
                </div>

                {/* Langkah 2: Pilih Acuan Pencocokan & Upload File */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                            Kolom Acuan Tambah / Update
                        </label>
                        <select
                            value={form.data.match_by}
                            onChange={handleMatchByChange}
                            className="w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            {MATCH_BY_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <p className="text-[11px] text-slate-400 mt-1">
                            Jika nilai kolom acuan cocok dengan data di database, baris akan memperbarui pegawai tersebut; jika tidak, dibuat pegawai baru.
                        </p>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                            2. Unggah File Excel (.xlsx / .csv)
                        </label>
                        <input
                            type="file"
                            accept=".xlsx,.csv"
                            onChange={handleFileChange}
                            className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        <InputError message={form.errors.file} className="mt-1" />
                    </div>
                </div>

                {/* Loading / Error Preview */}
                {loadingPreview && (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-xs font-semibold text-indigo-700">
                        Membaca dan menganalisis file Excel...
                    </div>
                )}

                {previewError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
                        {previewError}
                    </div>
                )}

                {/* Hasil Preview */}
                {preview && (
                    <div className="space-y-3">
                        {preview.file_info && (
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-bold text-slate-800">
                                        File: {preview.file_info.name} ({formatBytes(preview.file_info.size_bytes)})
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                        {preview.file_info.detected_columns.length} kolom valid terdeteksi
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {preview.file_info.detected_columns.map((col) => (
                                        <span
                                            key={col}
                                            className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-medium text-slate-700"
                                        >
                                            {col}
                                        </span>
                                    ))}
                                </div>
                                {preview.file_info.unknown_columns.length > 0 && (
                                    <p className="text-[11px] text-amber-700">
                                        Kolom diabaikan (tidak dikenal): {preview.file_info.unknown_columns.join(', ')}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
                                <div className="text-[10px] uppercase font-bold text-emerald-700">Pegawai Baru</div>
                                <div className="text-lg font-black text-emerald-900">{preview.summary.will_create}</div>
                            </div>
                            <div className="rounded-xl border border-sky-200 bg-sky-50 p-2.5">
                                <div className="text-[10px] uppercase font-bold text-sky-700">Diperbarui</div>
                                <div className="text-lg font-black text-sky-900">{preview.summary.will_update}</div>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                                <div className="text-[10px] uppercase font-bold text-slate-600">Dilewati</div>
                                <div className="text-lg font-black text-slate-800">{preview.summary.will_skip}</div>
                            </div>
                            <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5">
                                <div className="text-[10px] uppercase font-bold text-rose-700">Error / Bentrok</div>
                                <div className="text-lg font-black text-rose-900">{preview.summary.error_count}</div>
                            </div>
                        </div>

                        {preview.rows.length > 0 && (
                            <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-64">
                                <table className="min-w-full divide-y divide-slate-200 text-[11px]">
                                    <thead className="bg-slate-50 sticky top-0 text-slate-600 font-bold">
                                        <tr>
                                            <th className="px-3 py-2 text-left">Baris</th>
                                            <th className="px-3 py-2 text-left">Status</th>
                                            <th className="px-3 py-2 text-left">Nama</th>
                                            <th className="px-3 py-2 text-left">NIP / NUPTK</th>
                                            <th className="px-3 py-2 text-left">Tipe / Status</th>
                                            <th className="px-3 py-2 text-left">Keterangan</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {preview.rows.map((r) => (
                                            <tr key={r.row_number}>
                                                <td className="px-3 py-2 font-mono">{r.row_number}</td>
                                                <td className="px-3 py-2">
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                                            r.action === 'create'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : r.action === 'update'
                                                                ? 'bg-sky-100 text-sky-800'
                                                                : r.action === 'error'
                                                                ? 'bg-rose-100 text-rose-800'
                                                                : 'bg-slate-100 text-slate-600'
                                                        }`}
                                                    >
                                                        {r.action}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2 font-semibold text-slate-800">{r.name || '-'}</td>
                                                <td className="px-3 py-2 text-slate-600">{r.nip || r.nuptk || '-'}</td>
                                                <td className="px-3 py-2 text-slate-600">
                                                    {[r.type, r.employment_status].filter(Boolean).join(' • ') || '-'}
                                                </td>
                                                <td className="px-3 py-2 text-slate-600">{r.note}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <SecondaryButton type="button" onClick={handleClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        type="submit"
                        disabled={
                            form.processing ||
                            !form.data.file ||
                            loadingPreview ||
                            !!previewError ||
                            (preview !== null && (preview.summary.will_create + preview.summary.will_update) === 0)
                        }
                    >
                        {form.processing ? 'Menyinkronkan...' : 'Simpan & Sinkronkan'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

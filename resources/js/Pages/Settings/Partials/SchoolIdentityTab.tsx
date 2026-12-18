import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { formatCurrency } from '@/Utils/formatters';
import { useForm } from '@inertiajs/react';
import React, { useRef, useState } from 'react';

interface Props {
    settings: Record<string, any>;
}

export default function SchoolIdentityTab({ settings }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);

    const currentLogoUrl = settings.school_logo_url || (settings.school_logo ? `/storage/${settings.school_logo}` : null);

    const form = useForm<{
        _method: string;
        school_name: string;
        school_npsn: string;
        school_address: string;
        school_phone: string;
        school_email: string;
        attendance_late_tolerance: number;
        school_start_time: string;
        ui_theme: string;
        school_logo: File | null;
        remove_logo: boolean;
    }>({
        _method: 'put',
        school_name: settings.school_name || '',
        school_npsn: settings.school_npsn || '',
        school_address: settings.school_address || '',
        school_phone: settings.school_phone || '',
        school_email: settings.school_email || '',
        attendance_late_tolerance: settings.attendance_late_tolerance ?? 15,
        school_start_time: settings.school_start_time || '07:00',
        ui_theme: settings.ui_theme || 'modern',
        school_logo: null,
        remove_logo: false,
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            form.setData((data) => ({
                ...data,
                school_logo: file,
                remove_logo: false,
            }));
            const reader = new FileReader();
            reader.onload = (event) => {
                setLogoPreview(event.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveLogo = () => {
        if (confirm('Apakah Anda yakin ingin menghapus logo sekolah saat ini?')) {
            form.setData((data) => ({
                ...data,
                school_logo: null,
                remove_logo: true,
            }));
            setLogoPreview(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(route('settings.update'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                setLogoPreview(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                            🏫
                        </span>
                        Identitas & Logo Resmi Sekolah
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Konfigurasi nama resmi, logo institusi untuk kop surat/rapor/portal, alamat, dan kontak sekolah.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
                {/* 1. SEKSI UPLOAD LOGO SEKOLAH */}
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 sm:p-5">
                    <label className="block text-xs font-bold text-slate-900 mb-2 uppercase tracking-wider">
                        Logo Resmi Institusi
                    </label>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Preview Box */}
                        <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex items-center justify-center p-2 shadow-2xs relative shrink-0">
                            {logoPreview ? (
                                <img
                                    src={logoPreview}
                                    alt="Preview Logo"
                                    className="max-h-full max-w-full object-contain"
                                />
                            ) : !form.data.remove_logo && currentLogoUrl ? (
                                <img
                                    src={currentLogoUrl}
                                    alt="Logo Sekolah"
                                    className="max-h-full max-w-full object-contain"
                                />
                            ) : (
                                <div className="text-center text-slate-400">
                                    <svg className="w-8 h-8 mx-auto stroke-current" fill="none" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <span className="text-[10px] block mt-1">Belum ada logo</span>
                                </div>
                            )}

                            {logoPreview && (
                                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[9px] font-bold">
                                    Baru
                                </span>
                            )}
                            {form.data.remove_logo && (
                                <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold">
                                    Dihapus
                                </span>
                            )}
                        </div>

                        {/* Controls */}
                        <div className="space-y-2 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                                    onChange={handleFileChange}
                                    className="hidden"
                                    id="school-logo-input"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition flex items-center gap-1.5"
                                >
                                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                    </svg>
                                    <span>Pilih File Logo</span>
                                </button>

                                {((currentLogoUrl && !form.data.remove_logo) || logoPreview) && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveLogo}
                                        className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition"
                                    >
                                        Hapus Logo
                                    </button>
                                )}

                                {logoPreview && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setLogoPreview(null);
                                            form.setData('school_logo', null);
                                            if (fileInputRef.current) fileInputRef.current.value = '';
                                        }}
                                        className="px-2.5 py-2 text-slate-500 hover:text-slate-700 text-xs transition"
                                    >
                                        Batal Pilihan
                                    </button>
                                )}
                            </div>

                            <p className="text-[11px] text-slate-500">
                                Format didukung: <strong>PNG, JPG, WEBP, atau SVG</strong> (Maks. 2 MB). Disarankan menggunakan gambar rasio persegi atau transparan berkualitas tinggi untuk hasil terbaik pada kop surat, slip gaji, dan kartu pelajar.
                            </p>
                        </div>
                    </div>
                </div>

                {/* 2. FORM IDENTITAS SEKOLAH */}
                <div className="space-y-4">
                    <div>
                        <InputLabel htmlFor="school_name" value="Nama Resmi Sekolah *" />
                        <TextInput
                            id="school_name"
                            type="text"
                            className="mt-1 block w-full text-xs font-medium"
                            value={form.data.school_name}
                            onChange={(e) => form.setData('school_name', e.target.value)}
                            placeholder="Contoh: SMA Karakter Bangsa"
                            required
                        />
                        <InputError message={form.errors.school_name} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="school_npsn" value="NPSN / Nomor Statistik Sekolah" />
                            <TextInput
                                id="school_npsn"
                                type="text"
                                className="mt-1 block w-full text-xs font-medium"
                                value={form.data.school_npsn}
                                onChange={(e) => form.setData('school_npsn', e.target.value)}
                                placeholder="10203040"
                            />
                            <InputError message={form.errors.school_npsn} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="school_phone" value="Nomor Telepon Kantor" />
                            <TextInput
                                id="school_phone"
                                type="text"
                                className="mt-1 block w-full text-xs font-medium"
                                value={form.data.school_phone}
                                onChange={(e) => form.setData('school_phone', e.target.value)}
                                placeholder="(021) 7890123"
                            />
                            <InputError message={form.errors.school_phone} className="mt-1" />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="school_email" value="Alamat Email Resmi Sekolah" />
                        <TextInput
                            id="school_email"
                            type="email"
                            className="mt-1 block w-full text-xs font-medium"
                            value={form.data.school_email}
                            onChange={(e) => form.setData('school_email', e.target.value)}
                            placeholder="info@sekolah.sch.id"
                        />
                        <InputError message={form.errors.school_email} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="school_address" value="Alamat Lengkap Institusi" />
                        <textarea
                            id="school_address"
                            rows={3}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs font-medium focus:border-indigo-500 focus:ring-indigo-500"
                            value={form.data.school_address}
                            onChange={(e) => form.setData('school_address', e.target.value)}
                            placeholder="Jl. Pendidikan No. 123, Kelurahan, Kecamatan, Kota/Kabupaten..."
                        />
                        <InputError message={form.errors.school_address} className="mt-1" />
                    </div>
                </div>

                {/* 3. PARAMETER KEHADIRAN OPERASIONAL */}
                <div className="pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                        Parameter Operasional & Presensi
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="school_start_time" value="Jam Masuk Standar KBM *" />
                            <TextInput
                                id="school_start_time"
                                type="time"
                                className="mt-1 block w-full text-xs font-medium"
                                value={form.data.school_start_time}
                                onChange={(e) => form.setData('school_start_time', e.target.value)}
                                required
                            />
                            <p className="text-[11px] text-slate-400 mt-1">Acuan jam batas kehadiran tepat waktu</p>
                            <InputError message={form.errors.school_start_time} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="attendance_late_tolerance" value="Toleransi Terlambat (Menit) *" />
                            <TextInput
                                id="attendance_late_tolerance"
                                type="number"
                                min={0}
                                max={180}
                                className="mt-1 block w-full text-xs font-medium"
                                value={form.data.attendance_late_tolerance}
                                onChange={(e) => form.setData('attendance_late_tolerance', Number(e.target.value))}
                                required
                            />
                            <p className="text-[11px] text-slate-400 mt-1">Menit setelah jam masuk sebelum dicatat Terlambat</p>
                            <InputError message={form.errors.attendance_late_tolerance} className="mt-1" />
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold shadow-xs transition flex items-center gap-2 disabled:opacity-50"
                    >
                        {form.processing ? (
                            <>
                                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                </svg>
                                <span>Menyimpan...</span>
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Simpan Identitas & Logo</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

import { useForm } from '@inertiajs/react';
import React from 'react';

interface Props {
    settings: Record<string, any>;
}

export default function SchoolFeatureTogglesTab({ settings }: Props) {
    const form = useForm({
        feature_lms: Boolean(settings.feature_lms),
        feature_homeschooling: Boolean(settings.feature_homeschooling),
        feature_cbt: Boolean(settings.feature_cbt),
        feature_extracurricular: Boolean(settings.feature_extracurricular ?? true),
        feature_library: Boolean(settings.feature_library ?? true),
        registration_enabled: Boolean(settings.registration_enabled ?? true),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(route('settings.update'), { preserveScroll: true });
    };

    const modules = [
        {
            key: 'feature_lms' as const,
            title: 'Learning Management System (LMS)',
            desc: 'Materi belajar digital, tugas terstruktur, portofolio siswa, dan penilaian mandiri.',
            icon: '📚',
        },
        {
            key: 'feature_cbt' as const,
            title: 'Computer-Based Testing (CBT)',
            desc: 'Ujian digital online terintegrasi, bank soal, anti-cheat, dan penilaian instan.',
            icon: '💻',
        },
        {
            key: 'feature_homeschooling' as const,
            title: 'Fitur Homeschooling & Self-Paced Learning',
            desc: 'Mendukung model kurikulum individual, rencana pembelajaran IEP, dan pendampingan mentor.',
            icon: '🏡',
        },
        {
            key: 'feature_extracurricular' as const,
            title: 'Modul Ekstrakurikuler & Klub Bakat',
            desc: 'Pendaftaran kegiatan ekstrakurikuler, presensi pelatih, dan portofolio prestasi.',
            icon: '⚽',
        },
        {
            key: 'feature_library' as const,
            title: 'Perpustakaan & Katalog Pustaka Digital',
            desc: 'Inventaris buku, sirkulasi peminjaman, kartu anggota, dan riwayat bacaan siswa.',
            icon: '📖',
        },
        {
            key: 'registration_enabled' as const,
            title: 'Portal Penerimaan Peserta Didik Baru (PPDB Online)',
            desc: 'Membuka formulir pendaftaran calon siswa dan booking trial class via publik.',
            icon: '📝',
        },
    ];

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="border-b border-slate-100 pb-4 mb-5">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">⚡</span>
                    Sakelar Modul Fitur Sistem
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                    Aktifkan atau nonaktifkan modul sesuai dengan kebutuhan dan skala operasional sekolah Anda.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {modules.map((m) => {
                        const isChecked = form.data[m.key];
                        return (
                            <label
                                key={m.key}
                                className={`flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer select-none transition ${
                                    isChecked
                                        ? 'border-indigo-600 bg-indigo-50/20'
                                        : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/60'
                                }`}
                            >
                                <span className="text-2xl mt-0.5 shrink-0">{m.icon}</span>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-slate-900 text-xs">{m.title}</span>
                                        <input
                                            type="checkbox"
                                            checked={isChecked}
                                            onChange={(e) => form.setData(m.key, e.target.checked)}
                                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                                        />
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{m.desc}</p>
                                </div>
                            </label>
                        );
                    })}
                </div>

                <div className="flex justify-end pt-3 border-t border-slate-100">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan Sakelar Modul'}
                    </button>
                </div>
            </form>
        </div>
    );
}

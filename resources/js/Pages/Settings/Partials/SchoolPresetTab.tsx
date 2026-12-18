import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { SchoolTerminology } from '@/types';
import { router, useForm } from '@inertiajs/react';
import React from 'react';

interface PresetItem {
    name: string;
    description: string;
    features: Record<string, boolean>;
    terminology: Record<string, string>;
}

interface Props {
    presets: Record<string, PresetItem>;
    currentPreset: string;
    terminology: SchoolTerminology;
}

export default function SchoolPresetTab({
    presets = {},
    currentPreset = 'reguler_formal',
    terminology,
}: Props) {
    const terminologyForm = useForm({
        teacher: terminology?.teacher || '',
        student: terminology?.student || '',
        class: terminology?.class || '',
        subject: terminology?.subject || '',
        report_card: terminology?.report_card || '',
        guardian: terminology?.guardian || '',
    });

    const submitPreset = (presetKey: string) => {
        if (
            confirm(
                `Terapkan preset "${presets[presetKey]?.name || presetKey}"? Fitur modul dan istilah bawaan akan disesuaikan secara otomatis.`
            )
        ) {
            router.put(route('settings.preset.update'), { school_preset: presetKey }, { preserveScroll: true });
        }
    };

    const submitTerminology = (e: React.FormEvent) => {
        e.preventDefault();
        terminologyForm.put(route('settings.terminology.update'), { preserveScroll: true });
    };

    return (
        <div className="space-y-6">
            {/* 1. KARTU PRESET SISTEM SEKOLAH */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="border-b border-slate-100 pb-4 mb-5">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">🎯</span>
                        Preset Karakter Institusi Pendidikan
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Pilih jenis institusi sekolah untuk otomatis mengonfigurasi sakelar modul fitur serta kamus istilah bawaan di seluruh sistem.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(presets).map(([key, item]) => {
                        const isCurrent = key === currentPreset;
                        return (
                            <div
                                key={key}
                                className={`rounded-2xl border p-4.5 flex flex-col justify-between transition ${
                                    isCurrent
                                        ? 'border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-500/20 shadow-xs'
                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                }`}
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-bold text-slate-900 text-sm">{item.name}</h4>
                                        {isCurrent && (
                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                                                Aktif
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

                                    <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                                        <div>
                                            Pendidik:{' '}
                                            <strong className="text-slate-800">{item.terminology.teacher}</strong>
                                        </div>
                                        <div>
                                            Peserta Didik:{' '}
                                            <strong className="text-slate-800">{item.terminology.student}</strong>
                                        </div>
                                        <div>
                                            Rombel:{' '}
                                            <strong className="text-slate-800">{item.terminology.class}</strong>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        disabled={isCurrent}
                                        onClick={() => submitPreset(key)}
                                        className={`w-full py-2 px-3 rounded-xl text-xs font-semibold transition ${
                                            isCurrent
                                                ? 'bg-indigo-100 text-indigo-700 cursor-default'
                                                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                                        }`}
                                    >
                                        {isCurrent ? '✓ Preset Aktif Saat Ini' : 'Terapkan Preset Ini'}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 2. KAMUS ISTILAH DINAMIS (CUSTOM TERMINOLOGY) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="border-b border-slate-100 pb-4 mb-5">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">📖</span>
                        Penyesuaian Kamus Istilah Mandiri (Custom Terminology)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Anda dapat menyesuaikan panggilan istilah spesifik sekolah tanpa mengubah preset umum sistem.
                    </p>
                </div>

                <form onSubmit={submitTerminology} className="space-y-4 max-w-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="term_teacher" value="Istilah Pengajar / Guru" />
                            <TextInput
                                id="term_teacher"
                                type="text"
                                className="mt-1 block w-full text-xs font-medium"
                                value={terminologyForm.data.teacher}
                                onChange={(e) => terminologyForm.setData('teacher', e.target.value)}
                                placeholder="Contoh: Ustadz, Fasilitator, Sensei"
                            />
                            <InputError message={terminologyForm.errors.teacher} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="term_student" value="Istilah Murid / Siswa" />
                            <TextInput
                                id="term_student"
                                type="text"
                                className="mt-1 block w-full text-xs font-medium"
                                value={terminologyForm.data.student}
                                onChange={(e) => terminologyForm.setData('student', e.target.value)}
                                placeholder="Contoh: Santri, Learner, Peserta Didik"
                            />
                            <InputError message={terminologyForm.errors.student} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="term_class" value="Istilah Rombel / Kelas" />
                            <TextInput
                                id="term_class"
                                type="text"
                                className="mt-1 block w-full text-xs font-medium"
                                value={terminologyForm.data.class}
                                onChange={(e) => terminologyForm.setData('class', e.target.value)}
                                placeholder="Contoh: Halaqah, Sentra, Kelompok"
                            />
                            <InputError message={terminologyForm.errors.class} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="term_subject" value="Istilah Mata Pelajaran" />
                            <TextInput
                                id="term_subject"
                                type="text"
                                className="mt-1 block w-full text-xs font-medium"
                                value={terminologyForm.data.subject}
                                onChange={(e) => terminologyForm.setData('subject', e.target.value)}
                                placeholder="Contoh: Mata Kuliah, Modul, Kitab"
                            />
                            <InputError message={terminologyForm.errors.subject} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="term_report_card" value="Istilah Rapor / Hasil Belajar" />
                            <TextInput
                                id="term_report_card"
                                type="text"
                                className="mt-1 block w-full text-xs font-medium"
                                value={terminologyForm.data.report_card}
                                onChange={(e) => terminologyForm.setData('report_card', e.target.value)}
                                placeholder="Contoh: Syahadah, Laporan Portofolio"
                            />
                            <InputError message={terminologyForm.errors.report_card} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="term_guardian" value="Istilah Orang Tua / Wali" />
                            <TextInput
                                id="term_guardian"
                                type="text"
                                className="mt-1 block w-full text-xs font-medium"
                                value={terminologyForm.data.guardian}
                                onChange={(e) => terminologyForm.setData('guardian', e.target.value)}
                                placeholder="Contoh: Wali Santri, Pendamping Belajar"
                            />
                            <InputError message={terminologyForm.errors.guardian} className="mt-1" />
                        </div>
                    </div>

                    <div className="flex justify-end pt-3 border-t border-slate-100">
                        <button
                            type="submit"
                            disabled={terminologyForm.processing}
                            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
                        >
                            {terminologyForm.processing ? 'Menyimpan...' : 'Simpan Kamus Istilah'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

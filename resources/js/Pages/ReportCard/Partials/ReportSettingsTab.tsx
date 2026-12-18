import PrimaryButton from '@/Components/PrimaryButton';
import { ReportCardCharacterAspect, ReportCardSettings } from '@/types';
import { router } from '@inertiajs/react';
import {
    IconAward,
    IconBook,
    IconBuilding,
    IconCheck,
    IconPlus,
    IconSave,
    IconTrash,
} from '@/Components/ReportCardIcons';
import React, { useState } from 'react';

interface Props {
    settings: ReportCardSettings;
}

export default function ReportSettingsTab({ settings }: Props) {
    const [nationalConfig, setNationalConfig] = useState({
        default_paper_size: settings.national?.default_paper_size || 'A4',
        show_kkm: settings.national?.show_kkm ?? true,
        show_predicate: settings.national?.show_predicate ?? true,
        show_competence: settings.national?.show_competence ?? true,
        show_extracurricular: settings.national?.show_extracurricular ?? true,
        show_attendance: settings.national?.show_attendance ?? true,
    });

    const [schoolConfig, setSchoolConfig] = useState({
        default_paper_size: settings.school?.default_paper_size || 'F4',
        character_aspects: settings.school?.character_aspects || [
            { id: '1', name: 'Adab & Sopan Santun', description: 'Menunjukkan adab mulia kepada guru dan sesama teman' },
            { id: '2', name: 'Kemandirian Belajar', description: 'Mampu mengelola waktu dan inisiatif belajar mandiri' },
            { id: '3', name: 'Kejujuran & Tanggung Jawab', description: 'Menjunjung integritas dalam berbicara dan bertindak' },
            { id: '4', name: 'Kedisiplinan & Kerapian', description: 'Disiplin waktu dan tertib terhadap tata tertib sekolah' },
            { id: '5', name: 'Tahfidz & Ibadah Harian', description: 'Istiqamah dalam menjalankan ibadah dan capaian hafalan' },
        ],
        scale_options: settings.school?.scale_options || ['Sangat Baik', 'Baik', 'Cukup', 'Perlu Bimbingan'],
    });

    const [schoolIdentity, setSchoolIdentity] = useState({
        city: settings.school_identity?.city || 'Jakarta',
        headmaster_name: settings.school_identity?.headmaster_name || '',
        headmaster_nip: settings.school_identity?.headmaster_nip || '',
        signature_date: settings.school_identity?.signature_date || new Date().toISOString().split('T')[0],
    });

    const [newAspectName, setNewAspectName] = useState('');
    const [newAspectDesc, setNewAspectDesc] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [savedSuccess, setSavedSuccess] = useState(false);

    const handleAddAspect = () => {
        if (!newAspectName.trim()) return;
        const newAspect: ReportCardCharacterAspect = {
            id: String(Date.now()),
            name: newAspectName.trim(),
            description: newAspectDesc.trim() || undefined,
        };
        setSchoolConfig({
            ...schoolConfig,
            character_aspects: [...schoolConfig.character_aspects, newAspect],
        });
        setNewAspectName('');
        setNewAspectDesc('');
    };

    const handleRemoveAspect = (id: string) => {
        setSchoolConfig({
            ...schoolConfig,
            character_aspects: schoolConfig.character_aspects.filter((a) => a.id !== id),
        });
    };

    const handleSaveSettings = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setSavedSuccess(false);

        router.post(
            route('report-cards.settings'),
            {
                settings: {
                    national: nationalConfig,
                    school: schoolConfig,
                    school_identity: schoolIdentity,
                },
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSaving(false);
                    setSavedSuccess(true);
                    setTimeout(() => setSavedSuccess(false), 4000);
                },
                onError: () => {
                    setIsSaving(false);
                },
            }
        );
    };

    return (
        <form onSubmit={handleSaveSettings} className="space-y-8 max-w-5xl">
            {savedSuccess && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800 text-sm font-semibold animate-in fade-in">
                    <IconCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>Pengaturan komponen rapor berhasil disimpan dan diterapkan pada seluruh kelas!</span>
                </div>
            )}

            {/* SECTION 1: STANDAR NASIONAL */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-blue-50/50 to-transparent flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                            <IconBook className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-gray-900">Format Rapor Standar Nasional (Kurikulum Merdeka)</h3>
                            <p className="text-xs text-gray-500">Konfigurasi komponen resmi kedinasan dan penilaian capaian pembelajaran</p>
                        </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wider">
                        Resmi Diknas
                    </span>
                </div>

                <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                            Ukuran Kertas Standar Default
                        </label>
                        <div className="grid grid-cols-2 gap-4 max-w-md">
                            <label
                                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                                    nationalConfig.default_paper_size === 'A4'
                                        ? 'border-blue-600 bg-blue-50/50 text-blue-900 ring-2 ring-blue-600/20'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="nat_paper"
                                    value="A4"
                                    checked={nationalConfig.default_paper_size === 'A4'}
                                    onChange={(e) =>
                                        setNationalConfig({
                                            ...nationalConfig,
                                            default_paper_size: e.target.value as 'A4' | 'F4',
                                        })
                                    }
                                    className="text-blue-600 focus:ring-blue-500"
                                />
                                <div>
                                    <div className="font-bold text-sm">Kertas A4</div>
                                    <div className="text-xs text-gray-500">210 × 297 mm (Standar Internasional)</div>
                                </div>
                            </label>

                            <label
                                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                                    nationalConfig.default_paper_size === 'F4'
                                        ? 'border-blue-600 bg-blue-50/50 text-blue-900 ring-2 ring-blue-600/20'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="nat_paper"
                                    value="F4"
                                    checked={nationalConfig.default_paper_size === 'F4'}
                                    onChange={(e) =>
                                        setNationalConfig({
                                            ...nationalConfig,
                                            default_paper_size: e.target.value as 'A4' | 'F4',
                                        })
                                    }
                                    className="text-blue-600 focus:ring-blue-500"
                                />
                                <div>
                                    <div className="font-bold text-sm">Kertas F4 / Folio</div>
                                    <div className="text-xs text-gray-500">215 × 330 mm (Standar Indonesia)</div>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                            Komponen yang Ditampilkan di Lembar Rapor
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <label className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:bg-gray-50/80 cursor-pointer transition-colors">
                                <div>
                                    <span className="text-sm font-semibold text-gray-900">Nilai KKM / Kriteria Kelulusan</span>
                                    <p className="text-xs text-gray-500">Tampilkan batas nilai lulus mata pelajaran</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={nationalConfig.show_kkm}
                                    onChange={(e) =>
                                        setNationalConfig({ ...nationalConfig, show_kkm: e.target.checked })
                                    }
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-5 h-5"
                                />
                            </label>

                            <label className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:bg-gray-50/80 cursor-pointer transition-colors">
                                <div>
                                    <span className="text-sm font-semibold text-gray-900">Predikat Huruf (A, B, C, D)</span>
                                    <p className="text-xs text-gray-500">Tampilkan konversi skala huruf di samping angka</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={nationalConfig.show_predicate}
                                    onChange={(e) =>
                                        setNationalConfig({ ...nationalConfig, show_predicate: e.target.checked })
                                    }
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-5 h-5"
                                />
                            </label>

                            <label className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:bg-gray-50/80 cursor-pointer transition-colors">
                                <div>
                                    <span className="text-sm font-semibold text-gray-900">Deskripsi Capaian Kompetensi</span>
                                    <p className="text-xs text-gray-500">Narasi kompetensi tertinggi dan yang perlu ditingkatkan</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={nationalConfig.show_competence}
                                    onChange={(e) =>
                                        setNationalConfig({ ...nationalConfig, show_competence: e.target.checked })
                                    }
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-5 h-5"
                                />
                            </label>

                            <label className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:bg-gray-50/80 cursor-pointer transition-colors">
                                <div>
                                    <span className="text-sm font-semibold text-gray-900">Rekap Kegiatan Ekstrakurikuler</span>
                                    <p className="text-xs text-gray-500">Tabel kegiatan ekskul yang diikuti siswa beserta predikat</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={nationalConfig.show_extracurricular}
                                    onChange={(e) =>
                                        setNationalConfig({ ...nationalConfig, show_extracurricular: e.target.checked })
                                    }
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-5 h-5"
                                />
                            </label>

                            <label className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:bg-gray-50/80 cursor-pointer transition-colors md:col-span-2">
                                <div>
                                    <span className="text-sm font-semibold text-gray-900">Rekapitulasi Presensi Kehadiran</span>
                                    <p className="text-xs text-gray-500">Tabel jumlah Sakit, Izin, dan Tanpa Keterangan selama semester</p>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={nationalConfig.show_attendance}
                                    onChange={(e) =>
                                        setNationalConfig({ ...nationalConfig, show_attendance: e.target.checked })
                                    }
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-5 h-5"
                                />
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* SECTION 2: STANDAR SEKOLAH (HABIBIE SCHOOL) */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-emerald-50/50 to-transparent flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <IconAward className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-gray-900">Format Rapor Standar Sekolah (Habibie School / Institusi)</h3>
                            <p className="text-xs text-gray-500">Kustomisasi aspek perkembangan karakter, kepribadian, tahfidz, dan adab santri</p>
                        </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                        Khas Sekolah
                    </span>
                </div>

                <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                            Ukuran Kertas Standar Default (Standar Sekolah)
                        </label>
                        <div className="grid grid-cols-2 gap-4 max-w-md">
                            <label
                                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                                    schoolConfig.default_paper_size === 'A4'
                                        ? 'border-emerald-600 bg-emerald-50/50 text-emerald-900 ring-2 ring-emerald-600/20'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="sch_paper"
                                    value="A4"
                                    checked={schoolConfig.default_paper_size === 'A4'}
                                    onChange={(e) =>
                                        setSchoolConfig({
                                            ...schoolConfig,
                                            default_paper_size: e.target.value as 'A4' | 'F4',
                                        })
                                    }
                                    className="text-emerald-600 focus:ring-emerald-500"
                                />
                                <div>
                                    <div className="font-bold text-sm">Kertas A4</div>
                                    <div className="text-xs text-gray-500">210 × 297 mm</div>
                                </div>
                            </label>

                            <label
                                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                                    schoolConfig.default_paper_size === 'F4'
                                        ? 'border-emerald-600 bg-emerald-50/50 text-emerald-900 ring-2 ring-emerald-600/20'
                                        : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="sch_paper"
                                    value="F4"
                                    checked={schoolConfig.default_paper_size === 'F4'}
                                    onChange={(e) =>
                                        setSchoolConfig({
                                            ...schoolConfig,
                                            default_paper_size: e.target.value as 'A4' | 'F4',
                                        })
                                    }
                                    className="text-emerald-600 focus:ring-emerald-500"
                                />
                                <div>
                                    <div className="font-bold text-sm">Kertas F4 / Folio (Rekomendasi)</div>
                                    <div className="text-xs text-gray-500">215 × 330 mm (Muat tabel karakter luas)</div>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* MANAJEMEN ASPEK KARAKTER */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                                Daftar Aspek Penilaian Karakter & Kepribadian Khas Sekolah
                            </label>
                            <span className="text-xs text-gray-500">{schoolConfig.character_aspects.length} Aspek Terdaftar</span>
                        </div>

                        <div className="space-y-3 mb-4">
                            {schoolConfig.character_aspects.map((aspect, idx) => (
                                <div
                                    key={aspect.id}
                                    className="flex items-center justify-between p-3.5 bg-gray-50/80 rounded-xl border border-gray-200 gap-4"
                                >
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                                            {idx + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-bold text-sm text-gray-900">{aspect.name}</div>
                                            {aspect.description && (
                                                <div className="text-xs text-gray-500 mt-0.5">{aspect.description}</div>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveAspect(aspect.id)}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Hapus Aspek"
                                    >
                                        <IconTrash className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* TAMBAH ASPEK FORM */}
                        <div className="p-4 bg-emerald-50/40 rounded-xl border border-emerald-200/60 space-y-3">
                            <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                                <IconPlus className="w-4 h-4" /> Tambah Aspek Karakter Baru
                            </span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    value={newAspectName}
                                    onChange={(e) => setNewAspectName(e.target.value)}
                                    placeholder="Contoh: Kepemimpinan & Kerjasama Tim"
                                    className="rounded-xl border-gray-300 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                                />
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newAspectDesc}
                                        onChange={(e) => setNewAspectDesc(e.target.value)}
                                        placeholder="Deskripsi singkat (opsional)"
                                        className="rounded-xl border-gray-300 text-sm focus:border-emerald-500 focus:ring-emerald-500 flex-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddAspect}
                                        disabled={!newAspectName.trim()}
                                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5"
                                    >
                                        <IconPlus className="w-4 h-4" /> Tambah
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SECTION 3: IDENTITAS & TITIMANGSA RAPOR */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-gray-50 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center">
                        <IconBuilding className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-gray-900">Identitas Titimangsa & Penandatangan Rapor</h3>
                        <p className="text-xs text-gray-500">Informasi kota penerbitan dan tanggal terbit yang tercetak di bagian tanda tangan</p>
                    </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                            Kota / Kabupaten Penerbitan Rapor
                        </label>
                        <input
                            type="text"
                            value={schoolIdentity.city}
                            onChange={(e) => setSchoolIdentity({ ...schoolIdentity, city: e.target.value })}
                            placeholder="Contoh: Jakarta Selatan, Bandung, dll"
                            className="w-full rounded-xl border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Dicetak sebagai format: [Kota], [Tanggal Terbit]</p>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                            Tanggal Terbit Rapor
                        </label>
                        <input
                            type="date"
                            value={schoolIdentity.signature_date}
                            onChange={(e) => setSchoolIdentity({ ...schoolIdentity, signature_date: e.target.value })}
                            className="w-full rounded-xl border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </div>

            {/* SUBMIT BUTTON BAR */}
            <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3 p-4 bg-white/95 backdrop-blur rounded-2xl border border-gray-200 shadow-lg">
                <PrimaryButton
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold bg-[#005A9C] hover:bg-[#00487c] text-white shadow-md shadow-blue-900/10"
                >
                    <IconSave className="w-4 h-4" />
                    {isSaving ? 'Menyimpan Pengaturan...' : 'Simpan Seluruh Pengaturan Komponen Rapor'}
                </PrimaryButton>
            </div>
        </form>
    );
}

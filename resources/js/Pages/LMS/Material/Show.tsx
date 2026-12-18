import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    LearningMaterialItem,
    LearningMaterialSubItem,
    MaterialDifficultyLevel,
    PageProps,
} from '@/types';
import { can, hasRole } from '@/Utils/authorization';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    material: LearningMaterialItem;
    difficultyLevels?: MaterialDifficultyLevel[];
}

export default function LearningMaterialShow({
    material,
    difficultyLevels = [],
}: Props) {
    const { auth } = usePage<PageProps>().props;
    const user = auth?.user;
    const canManage = can(user, 'lms.materials.manage') || hasRole(user, 'Superadmin') || hasRole(user, 'Admin') || user?.id === material.uploaded_by;

    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [selectedLevelId, setSelectedLevelId] = useState<number | null>(null);

    const itemForm = useForm({
        material_difficulty_level_id: difficultyLevels[0]?.id || ('' as string | number),
        title: '',
        description: '',
        type: 'dokumen' as 'dokumen' | 'video' | 'artikel' | 'tautan' | 'kuis_latihan',
        file: null as File | null,
        external_url: '',
        content: '',
        requires_previous_level: false,
    });

    const getYouTubeEmbedUrl = (url: string | null | undefined): string | null => {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return match && match[2].length === 11
            ? `https://www.youtube.com/embed/${match[2]}`
            : url;
    };

    const embedUrl = material.type === 'video' ? getYouTubeEmbedUrl(material.external_url) : null;

    const openCreateItemModal = (levelId?: number) => {
        itemForm.reset();
        itemForm.clearErrors();
        itemForm.setData({
            material_difficulty_level_id: levelId || difficultyLevels[0]?.id || '',
            title: '',
            description: '',
            type: 'dokumen',
            file: null,
            external_url: '',
            content: '',
            requires_previous_level: false,
        });
        setShowAddItemModal(true);
    };

    const submitItem: FormEventHandler = (e) => {
        e.preventDefault();
        itemForm.post(route('learning-materials.items.store', material.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowAddItemModal(false);
                itemForm.reset();
            },
        });
    };

    const handleDeleteItem = (item: LearningMaterialSubItem) => {
        if (confirm(`Hapus sub-materi "${item.title}"?`)) {
            router.delete(route('learning-material-items.destroy', item.id), {
                preserveScroll: true,
            });
        }
    };

    const getColorBadgeClass = (color?: string) => {
        switch (color) {
            case 'emerald':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'rose':
                return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'purple':
                return 'bg-purple-50 text-purple-700 border-purple-200';
            case 'amber':
                return 'bg-amber-50 text-amber-700 border-amber-200';
            default:
                return 'bg-blue-50 text-blue-700 border-blue-200';
        }
    };

    const items = material.items || [];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('learning-materials.index')}
                            className="p-2 text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-bold"
                            title="Kembali ke Repositori"
                        >
                            ←
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                    {material.subject?.name} ({material.subject?.code})
                                </span>
                                {material.grade_level && (
                                    <span className="text-xs text-gray-400">
                                        • Tingkat {material.grade_level.name}
                                    </span>
                                )}
                                {material.branch && (
                                    <span className="text-xs text-gray-500 font-medium">
                                        • {material.branch.name}
                                    </span>
                                )}
                            </div>
                            <h2 className="text-xl font-bold leading-tight text-gray-900 mt-0.5">
                                {material.title}
                            </h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {canManage && (
                            <PrimaryButton type="button" onClick={() => openCreateItemModal()}>
                                + Tambah Konten Level
                            </PrimaryButton>
                        )}
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                            material.type === 'dokumen'
                                ? 'bg-blue-100 text-blue-700'
                                : material.type === 'video'
                                ? 'bg-rose-100 text-rose-700'
                                : material.type === 'artikel'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                        }`}>
                            {material.type === 'dokumen' && '📄 Bab Dokumen'}
                            {material.type === 'video' && '🎥 Bab Video'}
                            {material.type === 'artikel' && '📝 Bab Modul'}
                            {material.type === 'tautan' && '🔗 Bab Tautan'}
                        </span>
                    </div>
                </div>
            }
        >
            <Head title={`${material.title} - ${material.subject?.name}`} />

            <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                {/* Meta Bar */}
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                        <div className="h-8 w-8 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center">
                            {material.uploader?.name.charAt(0) || 'G'}
                        </div>
                        <div>
                            <span className="font-semibold text-gray-900 block">{material.uploader?.name || 'Guru Pengampu'}</span>
                            <span>Diunggah pada {material.created_at ? new Date(material.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '-'}</span>
                        </div>
                    </div>

                    {material.school_class && (
                        <div className="flex items-center gap-2 text-xs">
                            <span className="text-gray-400">Target Khusus:</span>
                            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
                                {material.school_class.name}
                            </span>
                        </div>
                    )}
                </div>

                {/* Deskripsi Materi */}
                {material.description && (
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                        <h3 className="text-sm font-bold text-gray-900 mb-2">Panduan / Silabus Pembelajaran:</h3>
                        <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                            {material.description}
                        </p>
                    </div>
                )}

                {/* LEVEL KESULITAN & SUB-MATERI BERJENJANG (Hierarki Tingkat 6) */}
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-bold text-gray-900">
                                    Sub-Materi & Latihan Berdasarkan Level Kesulitan
                                </h3>
                                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
                                    Level Progression
                                </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Siswa dapat belajar dan mengerjakan penugasan bertahap dari level dasar/mudah hingga tingkat lanjutan (HOTS).
                            </p>
                        </div>
                        {canManage && (
                            <SecondaryButton type="button" onClick={() => openCreateItemModal()}>
                                + Tambah Konten Level
                            </SecondaryButton>
                        )}
                    </div>

                    {/* Render per Difficulty Level */}
                    {difficultyLevels.length === 0 ? (
                        <div className="text-center py-8 bg-gray-50 rounded-xl text-xs text-gray-400">
                            Belum ada master level kesulitan untuk cabang ini. Atur master level di menu Kurikulum & Mapel.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {difficultyLevels.map((lvl) => {
                                const levelItems = items.filter((it) => it.material_difficulty_level_id === lvl.id);
                                return (
                                    <div
                                        key={lvl.id}
                                        className="rounded-xl border border-gray-200 overflow-hidden bg-slate-50/50"
                                    >
                                        <div className="flex items-center justify-between bg-white px-4 py-3 border-b border-gray-100">
                                            <div className="flex items-center gap-2.5">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getColorBadgeClass(lvl.color_badge)}`}>
                                                    Tier #{lvl.rank_order} • {lvl.name}
                                                </span>
                                                <span className="text-xs text-gray-500 font-mono">({lvl.code})</span>
                                                {lvl.description && (
                                                    <span className="hidden md:inline text-xs text-gray-400 italic">
                                                        — {lvl.description}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-400 font-semibold">
                                                    {levelItems.length} Konten
                                                </span>
                                                {canManage && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openCreateItemModal(lvl.id)}
                                                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        + Tambah
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Items in this level */}
                                        <div className="p-4">
                                            {levelItems.length === 0 ? (
                                                <p className="text-xs text-gray-400 italic py-2">
                                                    Belum ada berkas atau latihan untuk level {lvl.name}.
                                                </p>
                                            ) : (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    {levelItems.map((sub) => (
                                                        <div
                                                            key={sub.id}
                                                            className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-xs flex flex-col justify-between"
                                                        >
                                                            <div>
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-base">
                                                                            {sub.type === 'dokumen' ? '📄' : sub.type === 'video' ? '🎥' : sub.type === 'kuis_latihan' ? '📝' : '🔗'}
                                                                        </span>
                                                                        <h5 className="text-xs font-bold text-gray-900 line-clamp-1">
                                                                            {sub.title}
                                                                        </h5>
                                                                    </div>
                                                                    {sub.requires_previous_level && (
                                                                        <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                                                                            🔒 Prasyarat
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                {sub.description && (
                                                                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                                                                        {sub.description}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs">
                                                                <div>
                                                                    {sub.file_path && (
                                                                        <a
                                                                            href={`/storage/${sub.file_path}`}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="font-semibold text-indigo-600 hover:text-indigo-800"
                                                                        >
                                                                            Unduh Berkas ↗
                                                                        </a>
                                                                    )}
                                                                    {sub.external_url && (
                                                                        <a
                                                                            href={sub.external_url}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="font-semibold text-amber-600 hover:text-amber-800"
                                                                        >
                                                                            Buka Tautan ↗
                                                                        </a>
                                                                    )}
                                                                </div>

                                                                {canManage && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDeleteItem(sub)}
                                                                        className="text-xs font-semibold text-red-500 hover:text-red-700"
                                                                    >
                                                                        Hapus
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Konten Pokok Bab (Jika ada file atau video di level utama bab) */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    {/* VIDEO PLAYER */}
                    {material.type === 'video' && (
                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900">Pemutar Video Pokok Bab</h3>
                            {embedUrl ? (
                                <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-inner bg-black">
                                    <iframe
                                        src={embedUrl}
                                        title={material.title}
                                        className="w-full h-full border-0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            ) : (
                                <div className="p-6 text-center bg-gray-50 rounded-xl text-xs text-gray-500">
                                    Tautan video bab belum diisi.
                                </div>
                            )}
                        </div>
                    )}

                    {/* DOKUMEN / PDF */}
                    {material.type === 'dokumen' && (
                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900">Lampiran Dokumen Pokok Bab</h3>
                            {material.file_path ? (
                                <div className="border border-gray-200 rounded-2xl p-6 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
                                            📄
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-900">{material.file_name}</h4>
                                            <p className="text-xs text-gray-500">
                                                Format: {material.file_type?.toUpperCase()} • {material.file_size ? `${(material.file_size / (1024 * 1024)).toFixed(2)} MB` : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <a
                                        href={`/storage/${material.file_path}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-sm"
                                    >
                                        Buka & Unduh File
                                    </a>
                                </div>
                            ) : (
                                <div className="p-6 text-center bg-gray-50 rounded-xl text-xs text-gray-500">
                                    File dokumen bab belum diunggah.
                                </div>
                            )}
                        </div>
                    )}

                    {/* ARTIKEL / TEKS MODUL */}
                    {material.type === 'artikel' && (
                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900">Modul Belajar Pokok</h3>
                            <div className="prose max-w-none text-gray-800 leading-relaxed whitespace-pre-line text-xs sm:text-sm border-t border-gray-100 pt-4 font-sans">
                                {material.content || 'Konten teks modul belum tersedia.'}
                            </div>
                        </div>
                    )}

                    {/* TAUTAN / SUMBER LUAR */}
                    {material.type === 'tautan' && (
                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900">Referensi Sumber Pokok</h3>
                            <div className="p-6 bg-amber-50/60 border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div>
                                    <h4 className="text-sm font-bold text-amber-950">Tautan Web Resmi</h4>
                                    <p className="text-xs font-mono text-amber-700 truncate max-w-lg mt-0.5">
                                        {material.external_url}
                                    </p>
                                </div>
                                <a
                                    href={material.external_url || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors shadow-sm whitespace-nowrap"
                                >
                                    Kunjungi Situs ↗
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal: Tambah Konten Level Kesulitan */}
            <Modal show={showAddItemModal} onClose={() => setShowAddItemModal(false)} maxWidth="md">
                <form onSubmit={submitItem} className="p-6">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        Tambah Konten Berdasarkan Level Kesulitan
                    </h3>

                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel htmlFor="item_level" value="Tingkat Level Kesulitan" />
                            <select
                                id="item_level"
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={itemForm.data.material_difficulty_level_id}
                                onChange={(e) => itemForm.setData('material_difficulty_level_id', Number(e.target.value))}
                                required
                            >
                                {difficultyLevels.map((lvl) => (
                                    <option key={lvl.id} value={lvl.id}>
                                        Tier #{lvl.rank_order}: {lvl.name} ({lvl.code})
                                    </option>
                                ))}
                            </select>
                            <InputError message={itemForm.errors.material_difficulty_level_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="item_title" value="Judul Konten / Tugas" />
                            <TextInput
                                id="item_title"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Contoh: Latihan 1: Soal Konsep Dasar"
                                value={itemForm.data.title}
                                onChange={(e) => itemForm.setData('title', e.target.value)}
                                required
                            />
                            <InputError message={itemForm.errors.title} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="item_type" value="Format Konten" />
                            <select
                                id="item_type"
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={itemForm.data.type}
                                onChange={(e) => itemForm.setData('type', e.target.value as any)}
                            >
                                <option value="dokumen">Dokumen (PDF, PPT, Word, Gambar)</option>
                                <option value="video">Video (YouTube / Drive Link)</option>
                                <option value="kuis_latihan">Lembar Aktivitas / Kuis</option>
                                <option value="tautan">Tautan Eksternal</option>
                            </select>
                        </div>

                        {(itemForm.data.type === 'dokumen' || itemForm.data.type === 'kuis_latihan') && (
                            <div>
                                <InputLabel htmlFor="item_file" value="Unggah Berkas Lampiran (Opsional, Maks 50 MB)" />
                                <input
                                    id="item_file"
                                    type="file"
                                    className="mt-1 block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                    onChange={(e) => itemForm.setData('file', e.target.files?.[0] || null)}
                                />
                                <InputError message={itemForm.errors.file} className="mt-1" />
                            </div>
                        )}

                        {(itemForm.data.type === 'video' || itemForm.data.type === 'tautan') && (
                            <div>
                                <InputLabel htmlFor="item_url" value="Tautan Web / YouTube / Google Drive" />
                                <TextInput
                                    id="item_url"
                                    type="url"
                                    className="mt-1 block w-full"
                                    placeholder="https://..."
                                    value={itemForm.data.external_url}
                                    onChange={(e) => itemForm.setData('external_url', e.target.value)}
                                />
                                <InputError message={itemForm.errors.external_url} className="mt-1" />
                            </div>
                        )}

                        <div>
                            <InputLabel htmlFor="item_desc" value="Instruksi & Catatan Guru (Opsional)" />
                            <TextInput
                                id="item_desc"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Petunjuk pengerjaan bagi siswa..."
                                value={itemForm.data.description}
                                onChange={(e) => itemForm.setData('description', e.target.value)}
                            />
                        </div>

                        <div className="pt-2 border-t border-gray-100">
                            <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                                <Checkbox
                                    checked={itemForm.data.requires_previous_level}
                                    onChange={(e) => itemForm.setData('requires_previous_level', e.target.checked)}
                                />
                                <div>
                                    <span className="font-semibold block">Progression Lock (Wajib Selesaikan Level Sebelumnya)</span>
                                    <span className="text-gray-400 text-[11px]">Siswa harus menuntaskan level lebih rendah sebelum membuka level ini.</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2.5 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowAddItemModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={itemForm.processing}>
                            {itemForm.processing ? 'Menyimpan...' : 'Simpan Konten'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}

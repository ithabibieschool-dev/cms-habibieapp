import Checkbox from '@/Components/Checkbox';
import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { InstitutionStructureSettings, PageProps, SchoolBranch } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface BranchesPageProps {
    branches: SchoolBranch[];
    structureSettings: InstitutionStructureSettings;
}

export default function Branches({
    branches = [],
    structureSettings = {
        institution_structure_type: 'single',
        allow_cross_branch_teaching: true,
        allow_student_branch_transfer: true,
        enable_branch_switcher: false,
    },
}: BranchesPageProps) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);

    // Modal states
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [editingBranch, setEditingBranch] = useState<SchoolBranch | null>(null);

    // Form for Institution Structure Settings
    const structureForm = useForm({
        institution_structure_type: structureSettings?.institution_structure_type || 'single',
        allow_cross_branch_teaching: structureSettings?.allow_cross_branch_teaching ?? true,
        allow_student_branch_transfer: structureSettings?.allow_student_branch_transfer ?? true,
        enable_branch_switcher: structureSettings?.enable_branch_switcher ?? false,
    });

    // Form for Create & Edit Branch
    const branchForm = useForm<{
        name: string;
        code: string;
        type: 'pusat' | 'cabang_sekolah' | 'tempat_les' | 'kampus_satelit';
        curriculum_mode: 'shared_from_center' | 'independent';
        address: string;
        phone: string;
        email: string;
        head_name: string;
        is_active: boolean;
    }>({
        name: '',
        code: '',
        type: 'cabang_sekolah',
        curriculum_mode: 'shared_from_center',
        address: '',
        phone: '',
        email: '',
        head_name: '',
        is_active: true,
    });

    const submitStructure: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);
        structureForm.post(route('settings.branches.structure'), {
            preserveScroll: true,
        });
    };

    const openCreateBranchModal = () => {
        setEditingBranch(null);
        branchForm.setData({
            name: '',
            code: '',
            type: 'cabang_sekolah',
            curriculum_mode: 'shared_from_center',
            address: '',
            phone: '',
            email: '',
            head_name: '',
            is_active: true,
        });
        branchForm.clearErrors();
        setShowBranchModal(true);
    };

    const openEditBranchModal = (branch: SchoolBranch) => {
        setEditingBranch(branch);
        branchForm.setData({
            name: branch.name,
            code: branch.code,
            type: branch.type,
            curriculum_mode: branch.curriculum_mode,
            address: branch.address || '',
            phone: branch.phone || '',
            email: branch.email || '',
            head_name: branch.head_name || '',
            is_active: branch.is_active,
        });
        branchForm.clearErrors();
        setShowBranchModal(true);
    };

    const submitBranch: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);

        if (editingBranch) {
            branchForm.put(route('settings.branches.update', editingBranch.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowBranchModal(false);
                    setEditingBranch(null);
                },
            });
        } else {
            branchForm.post(route('settings.branches.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowBranchModal(false);
                    branchForm.reset();
                },
            });
        }
    };

    const handleDeleteBranch = (branch: SchoolBranch) => {
        if (branch.type === 'pusat') {
            alert('Cabang Pusat / Utama tidak dapat dihapus demi integritas data sistem.');
            return;
        }

        if (confirm(`Yakin ingin menghapus cabang/unit "${branch.name}" (${branch.code})?`)) {
            setDismissFlash(false);
            router.delete(route('settings.branches.destroy', branch.id), {
                preserveScroll: true,
            });
        }
    };

    const structureModels = [
        {
            key: 'single',
            title: 'Sekolah Mandiri (Tunggal)',
            badge: 'Tunggal',
            desc: 'Satu kampus operasional tanpa cabang regional. Sederhana, efisien, dan seluruh data berpusat di satu entitas sekolah.',
            icon: (
                <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
            ),
        },
        {
            key: 'multi_branch',
            title: 'Sekolah Multi-Cabang',
            badge: 'Multi-Kampus',
            desc: 'Memiliki Kampus Pusat dan Cabang-Cabang regional. Rombel, materi, dan staf dapat dikelola spesifik per cabang.',
            icon: (
                <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                </svg>
            ),
        },
        {
            key: 'school_and_tutoring',
            title: 'Sekolah + Tempat Les / Bimbel',
            badge: 'Unit Les / Bimbel',
            desc: 'Menyelenggarakan sekolah formal/mandiri sekaligus unit les privat atau bimbingan belajar dengan jadwal fleksibel.',
            icon: (
                <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
            ),
        },
        {
            key: 'hybrid_group',
            title: 'Konsorsium Yayasan Pendidikan',
            badge: 'Yayasan Terpadu',
            desc: 'Ekosistem lengkap yang menaungi multi-cabang sekolah regional dan beberapa unit bimbingan belajar/kursus independen.',
            icon: (
                <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
            ),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900">
                            Pengaturan Jenis Sekolah, Cabang & Tempat Les
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Konfigurasikan model organisasi institusi, pendaftaran cabang regional, serta unit bimbingan belajar/les privat.
                        </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <Link
                            href={route('settings.index')}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition shadow-xs"
                        >
                            <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Kembali ke Pengaturan
                        </Link>
                        <PrimaryButton type="button" onClick={openCreateBranchModal}>
                            + Tambah Cabang / Unit
                        </PrimaryButton>
                    </div>
                </div>
                )
            }
        >
            <Head title="Pengaturan Cabang & Struktur Sekolah" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🏢 PENGATURAN CABANG &amp; UNIT SEKOLAH
                        </span>
                        <div className="flex items-center gap-1.5">
                            <Link
                                href={route('settings.index')}
                                className="px-2.5 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm"
                            >
                                ← Pengaturan
                            </Link>
                            <button
                                type="button"
                                onClick={openCreateBranchModal}
                                className="px-2.5 py-1 text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-sm"
                            >
                                + Tambah Cabang
                            </button>
                        </div>
                    </div>
                )}
                {/* Flash Messages */}
                {flash?.success && !dismissFlash && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-emerald-900">Berhasil</h4>
                                <p className="text-xs text-emerald-700">{flash.success}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-100"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {flash?.error && !dismissFlash && (
                    <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500 text-white">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-rose-900">Pemberitahuan</h4>
                                <p className="text-xs text-rose-700">{flash.error}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Panel 1: Pengaturan Model Struktur Lembaga */}
                <form onSubmit={submitStructure} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="border-b border-gray-100 pb-4">
                        <h3 className="text-base font-bold text-gray-900">
                            1. Model Struktur Organisasi Lembaga
                        </h3>
                        <p className="text-xs text-gray-500">
                            Tentukan bagaimana sistem mengenali cabang, tempat les, serta aturan mobilitas guru dan siswa.
                        </p>
                    </div>

                    {/* Radio Cards */}
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {structureModels.map((item) => {
                            const isSelected = structureForm.data.institution_structure_type === item.key;
                            return (
                                <div
                                    key={item.key}
                                    onClick={() => structureForm.setData('institution_structure_type', item.key as any)}
                                    className={`relative flex cursor-pointer flex-col justify-between rounded-xl border p-4.5 transition ${
                                        isSelected
                                            ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20 shadow-xs'
                                            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <div className="p-2 rounded-lg bg-gray-100/80">
                                                {item.icon}
                                            </div>
                                            <span
                                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                    isSelected
                                                        ? 'bg-indigo-600 text-white'
                                                        : 'bg-gray-100 text-gray-600'
                                                }`}
                                            >
                                                {item.badge}
                                            </span>
                                        </div>
                                        <h4 className="mt-3 text-sm font-bold text-gray-900">
                                            {item.title}
                                        </h4>
                                        <p className="mt-1 text-xs text-gray-600 leading-relaxed">
                                            {item.desc}
                                        </p>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-gray-100/80 flex items-center gap-2">
                                        <input
                                            type="radio"
                                            name="institution_structure_type"
                                            checked={isSelected}
                                            onChange={() => {}}
                                            className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                        />
                                        <span className={`text-xs font-semibold ${isSelected ? 'text-indigo-900' : 'text-gray-500'}`}>
                                            {isSelected ? 'Model Aktif' : 'Pilih Model Ini'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Sakelar Fitur Mobilitas & Tampilan */}
                    <div className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <label className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-slate-50/60 cursor-pointer hover:bg-slate-50 transition">
                            <Checkbox
                                checked={structureForm.data.allow_cross_branch_teaching}
                                onChange={(e) => structureForm.setData('allow_cross_branch_teaching', e.target.checked)}
                                className="mt-0.5"
                            />
                            <div>
                                <span className="text-xs font-bold text-gray-900">Penugasan Guru Lintas Cabang</span>
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                    Mengizinkan guru mengajar di lebih dari satu cabang atau mengajar di tempat les.
                                </p>
                            </div>
                        </label>

                        <label className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-slate-50/60 cursor-pointer hover:bg-slate-50 transition">
                            <Checkbox
                                checked={structureForm.data.allow_student_branch_transfer}
                                onChange={(e) => structureForm.setData('allow_student_branch_transfer', e.target.checked)}
                                className="mt-0.5"
                            />
                            <div>
                                <span className="text-xs font-bold text-gray-900">Alur Mutasi Cabang Siswa</span>
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                    Memungkinkan pengajuan pindah cabang dengan alur persetujuan (approval) berjenjang.
                                </p>
                            </div>
                        </label>

                        <label className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-slate-50/60 cursor-pointer hover:bg-slate-50 transition">
                            <Checkbox
                                checked={structureForm.data.enable_branch_switcher}
                                onChange={(e) => structureForm.setData('enable_branch_switcher', e.target.checked)}
                                className="mt-0.5"
                            />
                            <div>
                                <span className="text-xs font-bold text-gray-900">Selektor Filter Cabang Topbar</span>
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                    Menampilkan dropdown filter cabang di navbar atas untuk peran administrator.
                                </p>
                            </div>
                        </label>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <PrimaryButton type="submit" disabled={structureForm.processing}>
                            {structureForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan Struktur Lembaga'}
                        </PrimaryButton>
                    </div>
                </form>

                {/* Panel 2: Manajemen Daftar Cabang & Unit Operasional */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">
                                2. Daftar Cabang & Unit Operasional ({branches.length})
                            </h3>
                            <p className="text-xs text-gray-500">
                                Unit fisik sekolah, kampus cabang, atau tempat bimbingan belajar yang aktif terdaftar.
                            </p>
                        </div>
                        <PrimaryButton type="button" onClick={openCreateBranchModal}>
                            + Tambah Cabang / Unit
                        </PrimaryButton>
                    </div>

                    <div className="mt-5 overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                            <thead>
                                <tr className="border-b border-gray-100 text-gray-500 font-semibold text-xs">
                                    <th className="pb-3 pl-2">Kode</th>
                                    <th className="pb-3">Nama Cabang / Unit</th>
                                    <th className="pb-3">Tipe Lembaga</th>
                                    <th className="pb-3">Mode Materi / Kurikulum</th>
                                    <th className="pb-3">Kepala Cabang / Kontak</th>
                                    <th className="pb-3 text-center">Status</th>
                                    <th className="pb-3 text-right pr-2">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {branches.map((b) => {
                                    const isPusat = b.type === 'pusat';
                                    const isLes = b.type === 'tempat_les';

                                    return (
                                        <tr key={b.id} className="transition hover:bg-gray-50/60">
                                            <td className="py-3.5 pl-2">
                                                <span
                                                    className={`inline-flex px-2 py-0.5 rounded font-mono font-bold text-xs ${
                                                        isPusat
                                                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                                            : isLes
                                                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                                    }`}
                                                >
                                                    {b.code}
                                                </span>
                                            </td>
                                            <td className="py-3.5">
                                                <div>
                                                    <span className="font-bold text-gray-900 block">
                                                        {b.name}
                                                    </span>
                                                    <span className="text-[11px] text-gray-500 block line-clamp-1">
                                                        {b.address || 'Alamat belum diisi'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3.5">
                                                {isPusat ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                        ★ Kampus Pusat
                                                    </span>
                                                ) : isLes ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                                        Tempat Les / Bimbel
                                                    </span>
                                                ) : b.type === 'kampus_satelit' ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                        Kampus Satelit
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        Cabang Sekolah
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 text-xs text-gray-600">
                                                {b.curriculum_mode === 'independent' ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                                                        Kurikulum Mandiri
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                                                        Ikut Standar Pusat
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 text-xs">
                                                <div className="text-gray-900 font-medium">
                                                    {b.head_name || '-'}
                                                </div>
                                                <div className="text-[11px] text-gray-500 font-mono">
                                                    {b.phone || b.email || '-'}
                                                </div>
                                            </td>
                                            <td className="py-3.5 text-center">
                                                <span
                                                    className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                        b.is_active
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-rose-100 text-rose-800'
                                                    }`}
                                                >
                                                    {b.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="py-3.5 text-right pr-2">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditBranchModal(b)}
                                                        className="rounded-lg p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 transition"
                                                        title="Edit Cabang"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                        </svg>
                                                    </button>
                                                    {!isPusat && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteBranch(b)}
                                                            className="rounded-lg p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 transition"
                                                            title="Hapus Cabang"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Tambah / Edit Cabang */}
            <Modal show={showBranchModal} onClose={() => setShowBranchModal(false)} maxWidth="xl">
                <form onSubmit={submitBranch} className="p-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <h3 className="text-base font-bold text-gray-900">
                            {editingBranch ? `Edit Cabang: ${editingBranch.name}` : 'Tambah Cabang / Unit Baru'}
                        </h3>
                        <button
                            type="button"
                            onClick={() => setShowBranchModal(false)}
                            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="mt-4 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                                <InputLabel htmlFor="branch_name" value="Nama Cabang / Unit *" />
                                <TextInput
                                    id="branch_name"
                                    type="text"
                                    className="mt-1 block w-full text-xs"
                                    value={branchForm.data.name}
                                    onChange={(e) => branchForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Cabang Dago Bandung, Unit Bimbel Cendekia"
                                    required
                                />
                                <InputError message={branchForm.errors.name} className="mt-1 text-xs" />
                            </div>

                            <div>
                                <InputLabel htmlFor="branch_code" value="Kode Cabang *" />
                                <TextInput
                                    id="branch_code"
                                    type="text"
                                    className="mt-1 block w-full text-xs font-mono uppercase"
                                    value={branchForm.data.code}
                                    onChange={(e) => branchForm.setData('code', e.target.value.toUpperCase())}
                                    placeholder="BDG-01 / LES01"
                                    disabled={editingBranch?.type === 'pusat'}
                                    required
                                />
                                <InputError message={branchForm.errors.code} className="mt-1 text-xs" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="branch_type" value="Jenis / Tipe Unit *" />
                                <select
                                    id="branch_type"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    value={branchForm.data.type}
                                    onChange={(e) => branchForm.setData('type', e.target.value as any)}
                                    disabled={editingBranch?.type === 'pusat'}
                                    required
                                >
                                    <option value="cabang_sekolah">Sekolah Cabang</option>
                                    <option value="tempat_les">Tempat Les / Bimbingan Belajar</option>
                                    <option value="kampus_satelit">Kampus Satelit</option>
                                    {editingBranch?.type === 'pusat' && <option value="pusat">Kampus Pusat (Utama)</option>}
                                </select>
                                <InputError message={branchForm.errors.type} className="mt-1 text-xs" />
                            </div>

                            <div>
                                <InputLabel htmlFor="curriculum_mode" value="Mode Materi / Kurikulum *" />
                                <select
                                    id="curriculum_mode"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    value={branchForm.data.curriculum_mode}
                                    onChange={(e) => branchForm.setData('curriculum_mode', e.target.value as any)}
                                    required
                                >
                                    <option value="shared_from_center">Mengikuti Standar Pusat</option>
                                    <option value="independent">Kurikulum Mandiri / Spesifik Cabang</option>
                                </select>
                                <InputError message={branchForm.errors.curriculum_mode} className="mt-1 text-xs" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="head_name" value="Kepala Cabang / Koordinator Unit" />
                                <TextInput
                                    id="head_name"
                                    type="text"
                                    className="mt-1 block w-full text-xs"
                                    value={branchForm.data.head_name}
                                    onChange={(e) => branchForm.setData('head_name', e.target.value)}
                                    placeholder="Nama penanggung jawab cabang"
                                />
                                <InputError message={branchForm.errors.head_name} className="mt-1 text-xs" />
                            </div>

                            <div>
                                <InputLabel htmlFor="branch_phone" value="No. Telepon / WhatsApp" />
                                <TextInput
                                    id="branch_phone"
                                    type="text"
                                    className="mt-1 block w-full text-xs font-mono"
                                    value={branchForm.data.phone}
                                    onChange={(e) => branchForm.setData('phone', e.target.value)}
                                    placeholder="022-1234567 / 0812..."
                                />
                                <InputError message={branchForm.errors.phone} className="mt-1 text-xs" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="branch_email" value="Email Resmi Cabang" />
                            <TextInput
                                id="branch_email"
                                type="email"
                                className="mt-1 block w-full text-xs"
                                value={branchForm.data.email}
                                onChange={(e) => branchForm.setData('email', e.target.value)}
                                placeholder="cabang@sekolah.sch.id"
                            />
                            <InputError message={branchForm.errors.email} className="mt-1 text-xs" />
                        </div>

                        <div>
                            <InputLabel htmlFor="branch_address" value="Alamat Fisik / Lokasi" />
                            <textarea
                                id="branch_address"
                                rows={2}
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                value={branchForm.data.address}
                                onChange={(e) => branchForm.setData('address', e.target.value)}
                                placeholder="Alamat jalan, gedung, kota..."
                            />
                            <InputError message={branchForm.errors.address} className="mt-1 text-xs" />
                        </div>

                        <div className="pt-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                    checked={branchForm.data.is_active}
                                    onChange={(e) => branchForm.setData('is_active', e.target.checked)}
                                />
                                <span className="text-xs font-medium text-gray-700">Status Aktif Beroperasi</span>
                            </label>
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                        <SecondaryButton type="button" onClick={() => setShowBranchModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton type="submit" disabled={branchForm.processing}>
                            {editingBranch ? 'Perbarui Cabang' : 'Simpan Cabang'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}


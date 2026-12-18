import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import Checkbox from '@/Components/Checkbox';
import { router, useForm } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

export interface TrialObservationAspectItem {
    id: number;
    school_branch_id?: number | null;
    section: string;
    title?: string | null;
    code?: string | null;
    type: 'option' | 'dropdown' | 'matrix_scale' | 'option_and_matrix' | 'heading' | 'text';
    options?: string[] | null;
    has_environment_matrix: boolean;
    default_score?: number | null;
    order_index: number;
    is_active: boolean;
}

interface CustomAspectModalProps {
    show: boolean;
    onClose: () => void;
    aspects: TrialObservationAspectItem[];
}

export default function CustomAspectModal({
    show,
    onClose,
    aspects,
}: CustomAspectModalProps) {
    const [activeTab, setActiveTab] = useState<'list' | 'form'>('list');
    const [editingItem, setEditingItem] = useState<TrialObservationAspectItem | null>(null);
    const [newOptionInput, setNewOptionInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm<{
        title: string;
        code: string;
        type: 'option' | 'dropdown' | 'matrix_scale' | 'option_and_matrix' | 'heading' | 'text';
        options: string[];
        has_environment_matrix: boolean;
        default_score: number;
        order_index: number;
        is_active: boolean;
    }>({
        title: '',
        code: '',
        type: 'option_and_matrix',
        options: [],
        has_environment_matrix: true,
        default_score: 5,
        order_index: 0,
        is_active: true,
    });

    const startCreate = () => {
        setEditingItem(null);
        setData({
            title: '',
            code: '',
            type: 'option_and_matrix',
            options: ['Anak tetap tenang & fokus', 'Mudah teralihkan saat ada aktivitas sekitar'],
            has_environment_matrix: true,
            default_score: 5,
            order_index: aspects.length + 1,
            is_active: true,
        });
        clearErrors();
        setActiveTab('form');
    };

    const startEdit = (item: TrialObservationAspectItem) => {
        setEditingItem(item);
        setData({
            title: item.title || '',
            code: item.code || '',
            type: item.type,
            options: item.options ? [...item.options] : [],
            has_environment_matrix: item.has_environment_matrix,
            default_score: item.default_score || 5,
            order_index: item.order_index,
            is_active: item.is_active,
        });
        clearErrors();
        setActiveTab('form');
    };

    const cancelForm = () => {
        setEditingItem(null);
        reset();
        clearErrors();
        setActiveTab('list');
    };

    const addOption = () => {
        const trimmed = newOptionInput.trim();
        if (!trimmed) return;
        if (data.options.includes(trimmed)) {
            alert('Pilihan ini sudah ada di dalam daftar!');
            return;
        }
        setData('options', [...data.options, trimmed]);
        setNewOptionInput('');
    };

    const removeOption = (index: number) => {
        const updated = [...data.options];
        updated.splice(index, 1);
        setData('options', updated);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(route('trial-class-aspects.update', editingItem.id), {
                preserveScroll: true,
                onSuccess: () => cancelForm(),
            });
        } else {
            post(route('trial-class-aspects.store'), {
                preserveScroll: true,
                onSuccess: () => cancelForm(),
            });
        }
    };

    const handleDelete = (item: TrialObservationAspectItem) => {
        if (confirm(`Yakin ingin menghapus poin aspek "${item.title}"?`)) {
            router.delete(route('trial-class-aspects.destroy', item.id), {
                preserveScroll: true,
                onSuccess: () => {
                    if (editingItem?.id === item.id) cancelForm();
                },
            });
        }
    };

    const getTypeBadge = (type: string) => {
        switch (type) {
            case 'option_and_matrix':
                return (
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-900 border border-indigo-300">
                        <span>🔘</span> Pilihan + Matriks (1-5)
                    </span>
                );
            case 'option':
                return (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900 border border-emerald-300">
                        <span>🔘</span> Pilihan Opsi Saja
                    </span>
                );
            case 'dropdown':
                return (
                    <span className="inline-flex items-center gap-1 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-900 border border-blue-300">
                        <span>▼</span> Dropdown Menu
                    </span>
                );
            case 'matrix_scale':
                return (
                    <span className="inline-flex items-center gap-1 rounded-md bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-900 border border-purple-300">
                        <span>📊</span> Matriks Skor Saja
                    </span>
                );
            case 'heading':
                return (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-900 border border-slate-400">
                        <span>📑</span> Judul Pemisah / Header
                    </span>
                );
            case 'text':
                return (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 border border-amber-300">
                        <span>📝</span> Catatan Teks
                    </span>
                );
            default:
                return <span className="text-xs font-medium text-gray-700">{type}</span>;
        }
    };

    const filteredAspects = aspects.filter((asp) =>
        (asp.title && asp.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (asp.code && asp.code.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <Modal show={show} onClose={onClose} maxWidth="5xl">
            <div className="flex flex-col max-h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl">
                {/* MODAL HEADER */}
                <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-lg shadow-md">
                            ⚙️
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-white tracking-wide">
                                Kustomisasi Poin Aspek Pengamatan Perilaku
                            </h3>
                            <p className="text-xs text-slate-300">
                                Atur judul pengamatan, tipe pilihan opsi perilaku, dan matriks skor rubrik observasi.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* TAB NAVIGATOR */}
                        <div className="inline-flex rounded-lg bg-slate-800 p-1 border border-slate-700">
                            <button
                                type="button"
                                onClick={() => setActiveTab('list')}
                                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                                    activeTab === 'list'
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                📋 Daftar Aspek ({aspects.length})
                            </button>
                            <button
                                type="button"
                                onClick={editingItem ? () => setActiveTab('form') : startCreate}
                                className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                                    activeTab === 'form'
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                {editingItem ? '✏️ Edit Aspek' : '➕ Tambah Aspek'}
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="h-8 w-8 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 flex items-center justify-center text-sm font-bold transition ml-2"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* MODAL BODY (SCROLLABLE) */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/60">
                    {/* TAB 1: FORM CREATE / EDIT */}
                    {activeTab === 'form' && (
                        <form onSubmit={handleSubmit} className="space-y-5 max-w-4xl mx-auto">
                            {/* CARD 1: INFORMASI UTAMA & TIPE */}
                            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                    <div className="flex items-center gap-2">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs">
                                            1
                                        </span>
                                        <h4 className="text-sm font-bold text-gray-900">
                                            {editingItem ? `Edit Aspek: "${editingItem.title}"` : 'Identitas & Tipe Aspek Pengamatan'}
                                        </h4>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={cancelForm}
                                        className="text-xs font-semibold text-gray-500 hover:text-gray-800"
                                    >
                                        ← Kembali ke Daftar
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                                    <div className="sm:col-span-8">
                                        <div className="flex items-center justify-between">
                                            <InputLabel
                                                value="Judul Aspek Pengamatan"
                                                className="font-bold text-gray-800 text-xs"
                                            />
                                            <span className="text-[11px] text-gray-500 font-medium">
                                                (Opsional - Kosongkan jika tanpa judul)
                                            </span>
                                        </div>
                                        <TextInput
                                            type="text"
                                            className="mt-1 block w-full text-xs font-medium text-gray-900 border-gray-300 focus:border-indigo-600 focus:ring-indigo-600 rounded-lg"
                                            placeholder="Kosongkan jika ingin langsung menampilkan pilihan opsi perilaku..."
                                            value={data.title}
                                            onChange={(e) => setData('title', e.target.value)}
                                        />
                                        <p className="mt-1 text-[11px] text-gray-500">
                                            Jika dikosongkan, formulir pengamatan guru akan langsung menampilkan pilihan opsi perilaku tanpa teks judul.
                                        </p>
                                        <InputError message={errors.title} className="mt-1" />
                                    </div>

                                    <div className="sm:col-span-4">
                                        <InputLabel
                                            value="Kode Aspek (Opsional)"
                                            className="font-bold text-gray-800 text-xs"
                                        />
                                        <TextInput
                                            type="text"
                                            className="mt-1 block w-full text-xs font-mono text-gray-800 border-gray-300 focus:border-indigo-600 focus:ring-indigo-600 rounded-lg"
                                            placeholder="misal: ketenangan"
                                            value={data.code}
                                            onChange={(e) => setData('code', e.target.value)}
                                        />
                                        <p className="mt-1 text-[11px] text-gray-500">
                                            Kunci unik data di sistem.
                                        </p>
                                        <InputError message={errors.code} className="mt-1" />
                                    </div>

                                    <div className="sm:col-span-12">
                                        <InputLabel
                                            value="Tipe Input / Format Penilaian *"
                                            className="font-bold text-gray-800 text-xs"
                                        />
                                        <select
                                            className="mt-1 block w-full rounded-lg border-gray-300 text-xs font-medium text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 py-2"
                                            value={data.type}
                                            onChange={(e) => setData('type', e.target.value as any)}
                                        >
                                            <option value="option_and_matrix">
                                                🔘 Pilihan Opsi Perilaku + Matriks Skor Skor Lingkungan 1-5 (Direkomendasikan)
                                            </option>
                                            <option value="option">
                                                🔘 Pilihan Ganda (Tombol Radio - Guru Memilih Salah Satu Kondisi)
                                            </option>
                                            <option value="dropdown">
                                                ▼ Pilihan Menu Dropdown (Pilih Salah Satu dari Daftar)
                                            </option>
                                            <option value="matrix_scale">
                                                📊 Hanya Matriks Skor Lingkungan (Skala 1-5 Tanpa Opsi Perilaku)
                                            </option>
                                            <option value="heading">
                                                📑 Judul Seksi / Header Pemisah Kategori
                                            </option>
                                            <option value="text">
                                                📝 Catatan Teks Pengamatan Naratif
                                            </option>
                                        </select>
                                        <div className="mt-2 rounded-lg bg-indigo-50 border border-indigo-200 p-2.5 text-xs text-indigo-900">
                                            {data.type === 'option_and_matrix' && (
                                                <span>
                                                    <strong>Format Paling Sesuai:</strong> Guru dapat memilih salah satu opsi perilaku anak (misal: "Anak tetap tenang" vs "Mudah teralihkan") <em>sekaligus</em> mengisi nilai skor matriks lingkungan (1-5).
                                                </span>
                                            )}
                                            {data.type === 'option' && (
                                                <span>
                                                    <strong>Pilihan Ganda:</strong> Guru memilih salah satu opsi perilaku yang ditampilkan sebagai tombol pill/radio.
                                                </span>
                                            )}
                                            {data.type === 'dropdown' && (
                                                <span>
                                                    <strong>Dropdown:</strong> Pilihan perilaku ditampilkan dalam menu select dropdown.
                                                </span>
                                            )}
                                            {data.type === 'matrix_scale' && (
                                                <span>
                                                    <strong>Matriks Saja:</strong> Guru hanya mengisi kolom skor matriks 1-5 (Umum, Guru, Teman, Benda, Luar Kelas).
                                                </span>
                                            )}
                                            {data.type === 'heading' && (
                                                <span>
                                                    <strong>Pemisah Seksi:</strong> Baris ini akan tampil sebagai judul kategori/seksi pemisah (bukan pertanyaan penilaian).
                                                </span>
                                            )}
                                            {data.type === 'text' && (
                                                <span>
                                                    <strong>Catatan Teks:</strong> Guru mengetik catatan bebas untuk pengamatan aspek ini.
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* CARD 2: KONFIGURASI PILIHAN OPSI (Hanya untuk tipe option, dropdown, option_and_matrix) */}
                            {(data.type === 'option' ||
                                data.type === 'dropdown' ||
                                data.type === 'option_and_matrix') && (
                                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
                                    <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">
                                            2
                                        </span>
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-900">
                                                Daftar Pilihan Opsi Perilaku (Guru Memilih Salah Satu)
                                            </h4>
                                            <p className="text-xs text-gray-500">
                                                Masukkan opsi-opsi yang akan muncul sebagai pilihan bagi guru (misal opsi positif vs opsi perlu perhatian).
                                            </p>
                                        </div>
                                    </div>

                                    {/* Input Tambah Opsi */}
                                    <div className="space-y-2">
                                        <InputLabel
                                            value="Tambah Pilihan Opsi Baru"
                                            className="font-bold text-gray-800 text-xs"
                                        />
                                        <div className="flex gap-2">
                                            <TextInput
                                                type="text"
                                                className="flex-1 text-xs font-medium text-gray-900 border-gray-300 focus:border-emerald-600 focus:ring-emerald-600 rounded-lg"
                                                placeholder="Contoh: Mudah teralihkan saat melihat aktivitas sekitar..."
                                                value={newOptionInput}
                                                onChange={(e) => setNewOptionInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        addOption();
                                                    }
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={addOption}
                                                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                                            >
                                                + Tambah Opsi
                                            </button>
                                        </div>
                                    </div>

                                    {/* Daftar Chips Opsi */}
                                    <div className="space-y-2 pt-2">
                                        <span className="text-xs font-bold text-gray-700 block">
                                            Pilihan Opsi yang Tersedia ({data.options.length}):
                                        </span>

                                        <div className="flex flex-wrap gap-2">
                                            {data.options.map((opt, idx) => (
                                                <div
                                                    key={idx}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/80 px-3 py-1.5 text-xs font-semibold text-indigo-950 shadow-xs"
                                                >
                                                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-white text-[10px]">
                                                        {idx + 1}
                                                    </span>
                                                    <span>{opt}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeOption(idx)}
                                                        className="ml-1 text-indigo-400 hover:text-rose-600 transition p-0.5 rounded"
                                                        title="Hapus opsi ini"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        {data.options.length === 0 && (
                                            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                                                ⚠️ Belum ada pilihan opsi yang dimasukkan. Mohon ketik opsi di atas dan klik <strong>"+ Tambah Opsi"</strong> (minimal 2 pilihan).
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* CARD 3: PENGATURAN MATRIKS SKOR & NILAI DEFAULT */}
                            {data.type !== 'heading' && (
                                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
                                    <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-purple-700 font-bold text-xs">
                                            3
                                        </span>
                                        <h4 className="text-sm font-bold text-gray-900">
                                            Pengaturan Matriks Skor Lingkungan
                                        </h4>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="rounded-lg border border-gray-200 bg-gray-50/70 p-3.5 flex items-start gap-3">
                                            <Checkbox
                                                id="matrix_checkbox"
                                                checked={data.has_environment_matrix}
                                                onChange={(e) =>
                                                    setData('has_environment_matrix', e.target.checked)
                                                }
                                                className="mt-0.5"
                                            />
                                            <label
                                                htmlFor="matrix_checkbox"
                                                className="text-xs font-semibold text-gray-800 cursor-pointer"
                                            >
                                                <span>Sertakan Kolom Matriks Skor Lingkungan</span>
                                                <span className="block text-[11px] text-gray-500 font-normal mt-0.5">
                                                    Menyediakan kolom input skor 1-5 untuk Umum, Dalam Kelas (Guru, Teman, Benda), dan Luar Kelas (Semua Org, Benda).
                                                </span>
                                            </label>
                                        </div>

                                        <div className="rounded-lg border border-gray-200 bg-gray-50/70 p-3.5 flex items-center justify-between">
                                            <div>
                                                <span className="text-xs font-bold text-gray-800 block">
                                                    Nilai Skor Bawaan (Default)
                                                </span>
                                                <span className="text-[11px] text-gray-500">
                                                    Skala 1 (Sangat Kurang) s/d 5 (Sangat Bagus)
                                                </span>
                                            </div>
                                            <input
                                                type="number"
                                                min={1}
                                                max={5}
                                                className="w-16 rounded-lg border-gray-300 py-1.5 text-center font-bold text-indigo-700 text-sm shadow-sm"
                                                value={data.default_score}
                                                onChange={(e) =>
                                                    setData('default_score', Number(e.target.value))
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* CARD 4: LIVE PREVIEW TAMPILAN GURU */}
                            <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/50 to-white p-5 shadow-sm space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-2">
                                        <span>👁️</span> Pratinjau Tampilan pada Formulir Guru
                                    </h4>
                                    <span className="text-[11px] text-indigo-600 font-medium">
                                        Pratinjau Interaktif Realtime
                                    </span>
                                </div>

                                <div className="rounded-lg border border-gray-300 bg-white p-4 shadow-xs">
                                    {data.type === 'heading' ? (
                                        <div className="py-2 px-3 bg-slate-100 rounded-lg border-l-4 border-indigo-600 font-bold text-slate-800 text-xs">
                                            📌 {data.title || '(Judul Seksi Kosong)'}
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {data.title && (
                                                <div className="mb-1">
                                                    <span className="font-bold text-xs sm:text-sm text-gray-900 leading-snug">
                                                        {data.title}
                                                    </span>
                                                </div>
                                            )}

                                            {(data.type === 'option' || data.type === 'option_and_matrix') && (
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    {data.options.length > 0 ? (
                                                        data.options.map((opt, i) => (
                                                            <div
                                                                key={i}
                                                                className={`px-3 py-1.5 text-xs rounded-lg border font-medium flex items-center gap-1.5 ${
                                                                    i === 0
                                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                                        : 'bg-white text-gray-700 border-gray-300'
                                                                }`}
                                                            >
                                                                <span
                                                                    className={`w-2.5 h-2.5 rounded-full border ${
                                                                        i === 0
                                                                            ? 'bg-white border-white'
                                                                            : 'border-gray-400'
                                                                    }`}
                                                                />
                                                                <span>{opt}</span>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-gray-400 italic">
                                                            (Belum ada opsi perilaku yang ditambahkan)
                                                        </span>
                                                    )}
                                                </div>
                                            )}

                                            {data.type === 'dropdown' && (
                                                <select className="mt-1 block w-full rounded-lg border-gray-300 text-xs py-1.5 text-gray-700">
                                                    <option>-- Pilih Opsi Perilaku --</option>
                                                    {data.options.map((opt, i) => (
                                                        <option key={i}>{opt}</option>
                                                    ))}
                                                </select>
                                            )}

                                            {data.type === 'text' && (
                                                <input
                                                    type="text"
                                                    disabled
                                                    placeholder="Tulis catatan hasil pengamatan..."
                                                    className="w-full text-xs rounded-lg border-gray-300 bg-gray-50 text-gray-500"
                                                />
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* SUBMIT ACTIONS */}
                            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                                <SecondaryButton type="button" onClick={cancelForm}>
                                    Batal & Kembali
                                </SecondaryButton>

                                <PrimaryButton
                                    type="submit"
                                    disabled={processing}
                                    className="py-2 px-6 text-xs font-bold shadow-md"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : editingItem
                                        ? '💾 Simpan Perubahan Aspek'
                                        : '➕ Tambahkan Poin Aspek'}
                                </PrimaryButton>
                            </div>
                        </form>
                    )}

                    {/* TAB 2: DAFTAR ASPEK AKTIF */}
                    {activeTab === 'list' && (
                        <div className="space-y-4">
                            {/* SEARCH & ACTION BAR */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
                                <div className="flex-1 max-w-md">
                                    <TextInput
                                        type="text"
                                        placeholder="Cari aspek pengamatan berdasarkan judul / kode..."
                                        className="w-full text-xs border-gray-300 rounded-lg text-gray-800"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                <div className="flex items-center gap-2">
                                    <PrimaryButton
                                        type="button"
                                        onClick={startCreate}
                                        className="py-2 px-4 text-xs font-bold shadow-sm"
                                    >
                                        ➕ Tambah Poin Aspek Baru
                                    </PrimaryButton>
                                </div>
                            </div>

                            {/* TABEL DAFTAR ASPEK */}
                            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-xs">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-900 text-white font-bold border-b border-slate-800">
                                        <tr>
                                            <th className="py-3 px-3 w-12 text-center text-slate-300">#</th>
                                            <th className="py-3 px-4 w-72">Judul Aspek Pengamatan</th>
                                            <th className="py-3 px-4 w-52">Tipe Input / Penilaian</th>
                                            <th className="py-3 px-4">Pilihan Opsi Perilaku / Format</th>
                                            <th className="py-3 px-3 text-center w-28">Matriks 1-5</th>
                                            <th className="py-3 px-4 text-right pr-4 w-32">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {filteredAspects.map((asp, idx) => {
                                            const isHeading = asp.type === 'heading';
                                            return (
                                                <tr
                                                    key={asp.id}
                                                    className={`transition ${
                                                        isHeading
                                                            ? 'bg-slate-100 font-bold text-slate-900 border-l-4 border-indigo-600'
                                                            : idx % 2 === 0
                                                            ? 'bg-white hover:bg-indigo-50/30'
                                                            : 'bg-gray-50/60 hover:bg-indigo-50/40'
                                                    }`}
                                                >
                                                    <td className="py-3 px-3 text-center font-bold font-mono text-gray-600">
                                                        {idx + 1}
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        {asp.title ? (
                                                            <span className="font-bold text-gray-900 block leading-snug">
                                                                {asp.title}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-500 italic text-xs font-medium block">
                                                                (Tanpa Judul)
                                                            </span>
                                                        )}
                                                        {asp.code && (
                                                            <span className="inline-block mt-0.5 text-[10px] font-mono font-medium text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                                                                kode: {asp.code}
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        {getTypeBadge(asp.type)}
                                                    </td>

                                                    <td className="py-3 px-4">
                                                        {asp.options && asp.options.length > 0 ? (
                                                            <div className="flex flex-wrap gap-1">
                                                                {asp.options.map((opt, i) => (
                                                                    <span
                                                                        key={i}
                                                                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-800 border border-slate-300"
                                                                    >
                                                                        {opt}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-400 text-xs italic">
                                                                {isHeading
                                                                    ? '(Pemisah Seksi)'
                                                                    : asp.type === 'text'
                                                                    ? '(Input Catatan Teks)'
                                                                    : '(Skor Matriks Saja)'}
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="py-3 px-3 text-center">
                                                        {asp.has_environment_matrix ? (
                                                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                                                                ✓ Aktif
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400 font-mono text-xs">-</span>
                                                        )}
                                                    </td>

                                                    <td className="py-3 px-4 text-right pr-4">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => startEdit(asp)}
                                                                className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-600 hover:text-white transition border border-indigo-200"
                                                                title="Edit Aspek"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(asp)}
                                                                className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white transition border border-rose-200"
                                                                title="Hapus Aspek"
                                                            >
                                                                Hapus
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}

                                        {filteredAspects.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="py-8 text-center text-xs text-gray-500"
                                                >
                                                    Tidak ditemukan poin aspek yang sesuai dengan pencarian Anda.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* MODAL FOOTER */}
                <div className="flex items-center justify-between px-6 py-3.5 bg-white border-t border-gray-200 shrink-0">
                    <span className="text-xs text-gray-600 font-medium">
                        Total {aspects.length} poin aspek pengamatan aktif di sistem.
                    </span>

                    <SecondaryButton type="button" onClick={onClose} className="text-xs font-semibold">
                        Tutup Modal
                    </SecondaryButton>
                </div>
            </div>
        </Modal>
    );
}

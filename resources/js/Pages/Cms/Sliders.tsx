import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

export interface SliderItem {
    id?: string;
    tag: string;
    title: string;
    description: string;
    image: string;
    image_file?: File | null;
    is_active?: boolean;
}

export interface FooterCardItem {
    title: string;
    subtitle: string;
    color?: string;
}

export interface FooterInfo {
    badge_text?: string;
    help_title?: string;
    help_subtitle?: string;
    copyright_text?: string;
}

interface CmsSlidersProps {
    cmsData?: {
        sliders?: SliderItem[];
        footer_cards?: FooterCardItem[];
        footer_info?: FooterInfo;
    };
    settings?: Record<string, any>;
}

export default function CmsSliders({ cmsData, settings }: CmsSlidersProps) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    const initialSliders: SliderItem[] =
        cmsData?.sliders && cmsData.sliders.length > 0
            ? cmsData.sliders
            : [
                  {
                      id: 'slide_1',
                      tag: 'Simulasi Belajar Gratis',
                      title: 'Trial Class Interaktif',
                      description:
                          'Ajak ananda mencoba langsung suasana belajar nyata, fasilitas modern, dan metode pengajaran aktif bersama guru pendamping ramah.',
                      image:
                          'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80',
                      is_active: true,
                  },
                  {
                      id: 'slide_2',
                      tag: 'Gedung & Kampus Terpadu',
                      title: 'Selamat Datang di Sekolah Kami',
                      description:
                          'Membentuk generasi cerdas, berkarakter mulia, mandiri, dan berwawasan global dengan lingkungan belajar aman & nyaman.',
                      image:
                          'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1400&q=80',
                      is_active: true,
                  },
              ];

    const initialFooterCards: FooterCardItem[] =
        cmsData?.footer_cards && cmsData.footer_cards.length > 0
            ? cmsData.footer_cards
            : [
                  {
                      title: 'Trial Gratis',
                      subtitle: 'Simulasi KBM & Observasi Siswa',
                      color: 'indigo',
                  },
                  {
                      title: 'PPDB Online',
                      subtitle: 'Admisi Terpadu & Jalur Beasiswa',
                      color: 'emerald',
                  },
                  {
                      title: 'Informasi Lengkap',
                      subtitle: 'Website Profil Resmi Sekolah',
                      color: 'amber',
                  },
              ];

    const initialFooterInfo: FooterInfo = cmsData?.footer_info || {
        badge_text: 'Pendaftaran & Trial Dibuka',
        help_title: 'Butuh Bantuan Pendaftaran?',
        help_subtitle: 'Hubungi WhatsApp tim admisi kami untuk konsultasi jadwal.',
        copyright_text: `© ${new Date().getFullYear()} ${settings?.school_name || 'Sekolah Terpadu'}. All rights reserved.`,
    };

    const [activeTab, setActiveTab] = useState<'sliders' | 'footer'>('sliders');

    const { data, setData, post, processing, errors } = useForm({
        sliders: initialSliders,
        footer_cards: initialFooterCards,
        footer_info: initialFooterInfo,
    });

    // Preview URL untuk file yang baru diunggah
    const [previewUrls, setPreviewUrls] = useState<Record<number, string>>({});

    const handleAddSlide = () => {
        const newSlide: SliderItem = {
            id: `slide_${Date.now()}`,
            tag: 'Program Unggulan',
            title: 'Judul Slider Baru',
            description: 'Tuliskan deskripsi ringkas mengenai program atau fasilitas unggulan sekolah Anda di sini.',
            image:
                'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80',
            is_active: true,
        };
        setData('sliders', [...data.sliders, newSlide]);
    };

    const handleRemoveSlide = (index: number) => {
        if (data.sliders.length <= 1) {
            alert('Minimal harus memiliki 1 slider aktif!');
            return;
        }
        if (confirm(`Hapus slide #${index + 1}?`)) {
            const updated = data.sliders.filter((_, i) => i !== index);
            setData('sliders', updated);
        }
    };

    const handleMoveSlide = (index: number, direction: 'up' | 'down') => {
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= data.sliders.length) return;

        const updated = [...data.sliders];
        const temp = updated[index];
        updated[index] = updated[targetIndex];
        updated[targetIndex] = temp;
        setData('sliders', updated);
    };

    const handleSlideChange = (index: number, field: keyof SliderItem, value: any) => {
        const updated = [...data.sliders];
        updated[index] = { ...updated[index], [field]: value };
        setData('sliders', updated);
    };

    const handleImageFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Set file di form state
            const updated = [...data.sliders];
            updated[index] = { ...updated[index], image_file: file };
            setData('sliders', updated);

            // Buat preview lokal langsung dan bersihkan blob lama untuk mencegah kebocoran memori
            const localUrl = URL.createObjectURL(file);
            setPreviewUrls((prev) => {
                if (prev[index]?.startsWith('blob:')) {
                    URL.revokeObjectURL(prev[index]);
                }
                return { ...prev, [index]: localUrl };
            });
        }
    };

    const handleFooterCardChange = (index: number, field: keyof FooterCardItem, value: any) => {
        const updated = [...data.footer_cards];
        updated[index] = { ...updated[index], [field]: value };
        setData('footer_cards', updated);
    };

    const handleAddFooterCard = () => {
        if (data.footer_cards.length >= 4) {
            alert('Maksimal 4 kartu highlight agar tampilan desktop tetap seimbang.');
            return;
        }
        setData('footer_cards', [
            ...data.footer_cards,
            {
                title: 'Fitur Baru',
                subtitle: 'Keterangan ringkas fitur',
                color: 'blue',
            },
        ]);
    };

    const handleRemoveFooterCard = (index: number) => {
        if (data.footer_cards.length <= 1) {
            alert('Minimal harus ada 1 kartu highlight.');
            return;
        }
        const updated = data.footer_cards.filter((_, i) => i !== index);
        setData('footer_cards', updated);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('cms.sliders.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700">
                                CMS Website Publik
                            </span>
                            <span className="text-xs text-slate-400">&bull;</span>
                            <span className="text-xs text-slate-500 font-medium">Linktree & Trial Class</span>
                        </div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 mt-1">
                            Manajemen Slider & Tampilan Publik
                        </h2>
                        <p className="mt-0.5 text-xs text-gray-500">
                            Kelola jumlah foto slider, konten teks promosi, background, dan kartu highlight di halaman publik.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <a
                            href={route('public.links')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-xs transition inline-flex items-center gap-1.5"
                        >
                            <span>Lihat Linktree</span>
                            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </a>
                        <a
                            href={route('public.trial-class.index')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition inline-flex items-center gap-1.5"
                        >
                            <span>Lihat Trial Class</span>
                            <svg className="w-3.5 h-3.5 text-indigo-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </a>
                    </div>
                </div>
                )
            }
        >
            <Head title="Manajemen Slider & Tampilan Publik" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🖼️ MANAJEMEN SLIDER &amp; TAMPILAN PUBLIK (CMS)
                        </span>
                        <div className="flex items-center gap-1.5">
                            <a
                                href={route('public.links')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm"
                            >
                                🌐 Linktree
                            </a>
                            <a
                                href={route('public.trial-class.index')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-sm"
                            >
                                🎯 Trial Class
                            </a>
                        </div>
                    </div>
                )}
                {/* Alert Flash Message */}
                {flash?.success && (
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{flash.success}</span>
                        </div>
                    </div>
                )}

                {/* Tab Navigasi Konten */}
                <div className="flex border-b border-slate-200">
                    <button
                        type="button"
                        onClick={() => setActiveTab('sliders')}
                        className={`py-3 px-5 text-sm font-bold border-b-2 transition flex items-center gap-2 ${
                            activeTab === 'sliders'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <span>🖼️ Galeri Slider Publik</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600">
                            {data.sliders.length} Slide
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('footer')}
                        className={`py-3 px-5 text-sm font-bold border-b-2 transition flex items-center gap-2 ${
                            activeTab === 'footer'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <span>✨ Kartu Highlight & Footer</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600">
                            {data.footer_cards.length} Kartu
                        </span>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* ======================================================== */}
                    {/* TAB 1: MANAJEMEN SLIDER PUBLIK                           */}
                    {/* ======================================================== */}
                    {activeTab === 'sliders' && (
                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                                <div>
                                    <h3 className="text-base font-bold text-slate-800">
                                        Daftar Slide Foto & Informasi Publik
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Slide ini akan ditampilkan di section kiri halaman Linktree dan pendaftaran Trial Class desktop secara bergantian.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleAddSlide}
                                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 self-start sm:self-auto"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                                    </svg>
                                    <span>Tambah Slide Baru</span>
                                </button>
                            </div>

                            {/* Daftar Card Sliders */}
                            <div className="space-y-5">
                                {data.sliders.map((slide, index) => {
                                    const currentImage = previewUrls[index] || slide.image;

                                    return (
                                        <div
                                            key={slide.id || index}
                                            className={`bg-white rounded-3xl border transition shadow-sm overflow-hidden ${
                                                slide.is_active !== false
                                                    ? 'border-slate-200'
                                                    : 'border-slate-200 opacity-60 bg-slate-50/50'
                                            }`}
                                        >
                                            {/* Header Bar Slide Item */}
                                            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center gap-2.5">
                                                    <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
                                                        #{index + 1}
                                                    </span>
                                                    <span className="text-xs font-bold text-slate-800">
                                                        {slide.title || 'Slide Tanpa Judul'}
                                                    </span>
                                                    {slide.is_active !== false ? (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                                                            Aktif
                                                        </span>
                                                    ) : (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200 text-slate-600">
                                                            Nonaktif
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    {/* Toggle Aktif */}
                                                    <label className="inline-flex items-center gap-1.5 mr-2 text-xs font-semibold text-slate-600 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={slide.is_active !== false}
                                                            onChange={(e) =>
                                                                handleSlideChange(index, 'is_active', e.target.checked)
                                                            }
                                                            className="rounded text-indigo-600 focus:ring-indigo-500"
                                                        />
                                                        <span>Tayangkan</span>
                                                    </label>

                                                    {/* Geser Atas */}
                                                    <button
                                                        type="button"
                                                        disabled={index === 0}
                                                        onClick={() => handleMoveSlide(index, 'up')}
                                                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center text-xs transition disabled:opacity-30 disabled:cursor-not-allowed"
                                                        title="Pindah ke Atas"
                                                    >
                                                        ↑
                                                    </button>
                                                    {/* Geser Bawah */}
                                                    <button
                                                        type="button"
                                                        disabled={index === data.sliders.length - 1}
                                                        onClick={() => handleMoveSlide(index, 'down')}
                                                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center text-xs transition disabled:opacity-30 disabled:cursor-not-allowed"
                                                        title="Pindah ke Bawah"
                                                    >
                                                        ↓
                                                    </button>

                                                    {/* Hapus */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveSlide(index)}
                                                        className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition ml-2"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Body Form Slide Item */}
                                            <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                                {/* Kolom Kiri: Form Input Text */}
                                                <div className="lg:col-span-7 space-y-4">
                                                    <div>
                                                        <InputLabel value="Tag / Kategori Badge *" />
                                                        <TextInput
                                                            value={slide.tag}
                                                            onChange={(e) =>
                                                                handleSlideChange(index, 'tag', e.target.value)
                                                            }
                                                            placeholder="Contoh: Simulasi Belajar Gratis"
                                                            className="w-full mt-1"
                                                            required
                                                        />
                                                        <p className="text-[10px] text-slate-400 mt-0.5">
                                                            Muncul sebagai pill badge di atas judul utama slide.
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <InputLabel value="Judul Slide (Headline) *" />
                                                        <TextInput
                                                            value={slide.title}
                                                            onChange={(e) =>
                                                                handleSlideChange(index, 'title', e.target.value)
                                                            }
                                                            placeholder="Contoh: Trial Class Interaktif"
                                                            className="w-full mt-1 font-bold text-slate-800"
                                                            required
                                                        />
                                                    </div>

                                                    <div>
                                                        <InputLabel value="Deskripsi Slide *" />
                                                        <textarea
                                                            value={slide.description}
                                                            onChange={(e) =>
                                                                handleSlideChange(index, 'description', e.target.value)
                                                            }
                                                            placeholder="Tuliskan keterangan menarik seputar keunggulan atau ajakan belajar..."
                                                            rows={3}
                                                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                                                            required
                                                        />
                                                    </div>

                                                    <div>
                                                        <InputLabel value="Pilihan Background: Upload File Gambar" />
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={(e) => handleImageFileChange(index, e)}
                                                            className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition mt-1"
                                                        />
                                                        <p className="text-[10px] text-slate-400 mt-0.5">
                                                            Format: JPG, PNG, WEBP (maks. 4MB). Mengunggah file baru akan menggantikan URL gambar saat ini.
                                                        </p>
                                                    </div>

                                                    <div>
                                                        <InputLabel value="Atau Masukkan URL Gambar (Opsional)" />
                                                        <TextInput
                                                            value={slide.image}
                                                            onChange={(e) =>
                                                                handleSlideChange(index, 'image', e.target.value)
                                                            }
                                                            placeholder="https://images.unsplash.com/photo-..."
                                                            className="w-full mt-1 text-xs text-slate-600 font-mono"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Kolom Kanan: Live Visual Preview */}
                                                <div className="lg:col-span-5">
                                                    <span className="text-[11px] font-bold text-slate-500 block uppercase tracking-wider mb-2">
                                                        Visual Live Preview (Section Kiri Publik)
                                                    </span>
                                                    <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-slate-900 border border-slate-700 shadow-md flex flex-col justify-between p-4 text-white">
                                                        {/* Background Image */}
                                                        {currentImage && (
                                                            <div
                                                                className="absolute inset-0 bg-cover bg-center transition-all duration-300"
                                                                style={{ backgroundImage: `url(${currentImage})` }}
                                                            >
                                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />
                                                            </div>
                                                        )}

                                                        <div className="relative z-10 flex items-center justify-between">
                                                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-500/30 border border-indigo-400/40 text-indigo-300 uppercase tracking-wider">
                                                                {slide.tag || 'Kategori'}
                                                            </span>
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                                        </div>

                                                        <div className="relative z-10 space-y-1">
                                                            <h4 className="text-sm font-black text-white leading-tight drop-shadow-sm line-clamp-2">
                                                                {slide.title || 'Judul Slide'}
                                                            </h4>
                                                            <p className="text-[10px] text-slate-300 leading-relaxed line-clamp-2 drop-shadow-xs">
                                                                {slide.description || 'Deskripsi slide...'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ======================================================== */}
                    {/* TAB 2: KARTU HIGHLIGHT & FOOTER                          */}
                    {/* ======================================================== */}
                    {activeTab === 'footer' && (
                        <div className="space-y-6">
                            {/* Kartu Highlight Desktop */}
                            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-800">
                                            3 Kartu Highlight Bawah Slider (Desktop Footer Strip)
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Kartu ini tampil di bagian bawah section foto slider desktop pada halaman Linktree dan Trial Class.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleAddFooterCard}
                                        disabled={data.footer_cards.length >= 4}
                                        className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-xs transition disabled:opacity-40 self-start sm:self-auto"
                                    >
                                        + Tambah Kartu
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {data.footer_cards.map((card, idx) => (
                                        <div
                                            key={idx}
                                            className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3 relative group"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                                    Kartu #{idx + 1}
                                                </span>
                                                {data.footer_cards.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveFooterCard(idx)}
                                                        className="text-rose-500 hover:text-rose-700 text-xs font-semibold"
                                                    >
                                                        Hapus
                                                    </button>
                                                )}
                                            </div>

                                            <div>
                                                <InputLabel value="Judul Kartu *" />
                                                <TextInput
                                                    value={card.title}
                                                    onChange={(e) =>
                                                        handleFooterCardChange(idx, 'title', e.target.value)
                                                    }
                                                    placeholder="Contoh: Trial Gratis"
                                                    className="w-full mt-1"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <InputLabel value="Keterangan Ringkas *" />
                                                <TextInput
                                                    value={card.subtitle}
                                                    onChange={(e) =>
                                                        handleFooterCardChange(idx, 'subtitle', e.target.value)
                                                    }
                                                    placeholder="Contoh: Simulasi KBM Langsung"
                                                    className="w-full mt-1"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <InputLabel value="Warna Aksen" />
                                                <select
                                                    value={card.color || 'indigo'}
                                                    onChange={(e) =>
                                                        handleFooterCardChange(idx, 'color', e.target.value)
                                                    }
                                                    className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                                                >
                                                    <option value="indigo">Indigo / Ungu Elegan</option>
                                                    <option value="emerald">Emerald / Hijau Segar</option>
                                                    <option value="amber">Amber / Kuning Emas</option>
                                                    <option value="blue">Blue / Biru Langit</option>
                                                    <option value="rose">Rose / Merah Cerah</option>
                                                </select>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Info Tambahan & Bantuan Kontak */}
                            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
                                <h3 className="text-base font-bold text-slate-800 pb-2 border-b border-slate-100">
                                    Teks Tambahan, Bantuan WhatsApp, & Hak Cipta
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                        <InputLabel value="Teks Badge Status (Top Bar Slider)" />
                                        <TextInput
                                            value={data.footer_info.badge_text || ''}
                                            onChange={(e) =>
                                                setData('footer_info', {
                                                    ...data.footer_info,
                                                    badge_text: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: Pendaftaran & Trial Dibuka"
                                            className="w-full mt-1"
                                        />
                                        <p className="text-[10px] text-slate-400 mt-0.5">
                                            Muncul di pojok kanan atas slider foto desktop bersama titik hijau berkedip.
                                        </p>
                                    </div>

                                    <div>
                                        <InputLabel value="Judul Kotak Bantuan WhatsApp" />
                                        <TextInput
                                            value={data.footer_info.help_title || ''}
                                            onChange={(e) =>
                                                setData('footer_info', {
                                                    ...data.footer_info,
                                                    help_title: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: Butuh Bantuan Pendaftaran?"
                                            className="w-full mt-1"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel value="Keterangan Kotak Bantuan WhatsApp" />
                                        <TextInput
                                            value={data.footer_info.help_subtitle || ''}
                                            onChange={(e) =>
                                                setData('footer_info', {
                                                    ...data.footer_info,
                                                    help_subtitle: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: Hubungi WhatsApp tim admisi kami untuk konsultasi jadwal."
                                            className="w-full mt-1"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel value="Teks Hak Cipta / Copyright Footer" />
                                        <TextInput
                                            value={data.footer_info.copyright_text || ''}
                                            onChange={(e) =>
                                                setData('footer_info', {
                                                    ...data.footer_info,
                                                    copyright_text: e.target.value,
                                                })
                                            }
                                            placeholder="Contoh: © 2026 Nama Sekolah. All rights reserved."
                                            className="w-full mt-1"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tombol Simpan Sticky Bar */}
                    <div className="sticky bottom-4 z-30 p-4 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-xl flex items-center justify-between gap-4">
                        <span className="text-xs text-slate-500">
                            Perubahan akan langsung diterapkan ke seluruh halaman publik sekolah (Linktree & Trial Class).
                        </span>

                        <PrimaryButton disabled={processing} className="px-6 py-2.5">
                            {processing ? 'Menyimpan Perubahan...' : 'Simpan Semua Pengaturan'}
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}


import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

interface Props {
    canLogin?: boolean;
    school?: {
        name?: string;
        school_name?: string;
        npsn?: string;
        address?: string;
        phone?: string;
        whatsapp_number?: string;
        email?: string;
        logo?: string | null;
        principal?: string;
        headline?: string;
        subheadline?: string;
    };
    cmsData?: {
        headline?: string;
        subheadline?: string;
        vision?: string;
        mission?: string;
        facilities_summary?: string;
        sliders?: Array<{
            id?: string;
            tag: string;
            title: string;
            description: string;
            image: string;
            is_active?: boolean;
        }>;
        footer_cards?: Array<{
            title: string;
            subtitle: string;
            color?: string;
        }>;
        footer_info?: {
            badge_text?: string;
            help_title?: string;
            help_subtitle?: string;
            copyright_text?: string;
        };
    };
}

export default function ParentInquiryRegister({ canLogin = true, school, cmsData }: Props) {
    const { auth, systemSettings } = usePage<PageProps>().props;

    const schoolName =
        school?.name || school?.school_name || systemSettings?.school_name || 'Sekolah Terpadu Unggulan';
    const schoolPhone = school?.phone || systemSettings?.school_phone || '0812-3456-7890';
    const schoolEmail = school?.email || systemSettings?.school_email || 'admisi@sekolah.sch.id';
    const schoolNpsn = school?.npsn || '10203040';
    const schoolLogo = school?.logo || systemSettings?.school_logo_url;
    const whatsappNumber = school?.whatsapp_number || schoolPhone.replace(/\D/g, '');

    const [activeSlide, setActiveSlide] = useState(0);
    const [copied, setCopied] = useState(false);

    const handleCopyLink = () => {
        if (navigator?.clipboard) {
            navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    const activeSliders =
        cmsData?.sliders && cmsData.sliders.length > 0
            ? cmsData.sliders.filter((s) => s.is_active !== false)
            : [];

    const defaultSlides = [
        {
            image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80',
            tag: 'Pendaftaran Siswa Baru',
            title: 'Mulai Langkah Belajar Ananda',
            description:
                'Daftarkan kontak Anda agar tim yayasan kami dapat memberikan informasi program, jadwal observasi, dan konsultasi pendidikan terbaik untuk putra-putri Anda.',
        },
        {
            image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1400&q=80',
            tag: 'Gedung & Kampus Terpadu',
            title: `Selamat Datang di ${schoolName}`,
            description:
                school?.subheadline ||
                'Membentuk generasi cerdas, berkarakter mulia, mandiri, dan berwawasan global dengan lingkungan belajar aman & nyaman.',
        },
        {
            image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1400&q=80',
            tag: 'Pendampingan Personal',
            title: 'Konsultasi Bersama Tim Yayasan',
            description:
                'Setiap anak unik! Tim kami siap mendengarkan kebutuhan belajar ananda dan membantu memilih program yang paling sesuai.',
        },
    ];

    const slides = activeSliders.length > 0 ? activeSliders : defaultSlides;

    const footerCards =
        cmsData?.footer_cards && cmsData.footer_cards.length > 0
            ? cmsData.footer_cards
            : [
                  { title: 'Respon Cepat', subtitle: 'Dihubungi Tim Yayasan', color: 'indigo' },
                  { title: 'Konsultasi Gratis', subtitle: 'Kebutuhan Belajar Anak', color: 'emerald' },
                  { title: 'Program Fleksibel', subtitle: 'Reguler & Homeschooling', color: 'amber' },
              ];

    const badgeText = cmsData?.footer_info?.badge_text || 'Pendaftaran Dibuka';

    const getCardColorClass = (color?: string) => {
        switch (color) {
            case 'emerald':
                return 'text-emerald-300';
            case 'amber':
                return 'text-amber-300';
            case 'blue':
                return 'text-blue-300';
            case 'rose':
                return 'text-rose-300';
            default:
                return 'text-indigo-300';
        }
    };

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % slides.length);
        }, 5500);
        return () => clearInterval(interval);
    }, [slides.length]);

    const { data, setData, post, processing, errors } = useForm({
        parent_name: '',
        parent_phone: '',
        parent_address: '',
        parent_email: '',
        student_name: '',
        child_interests_notes: '',
        willing_to_be_contacted: true,
    });

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('public.parent-inquiry.store'));
    };

    const waHelpUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Halo Tim Yayasan ${schoolName}, saya ingin bertanya mengenai pendaftaran siswa baru.`
    )}`;

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
            <Head title={`Formulir Pendaftaran Orang Tua - ${schoolName}`} />

            <div className="flex-1 flex flex-col lg:flex-row min-h-screen">
                {/* SECTION KIRI (DESKTOP): FOTO SLIDER & INFORMASI SEKOLAH */}
                <div className="hidden lg:flex lg:w-7/12 xl:w-3/5 relative overflow-hidden bg-slate-900 flex-col justify-between p-8 xl:p-12 border-r border-slate-800/80 sticky top-0 h-screen">
                    {slides.map((slide, idx) => (
                        <div
                            key={idx}
                            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                                activeSlide === idx
                                    ? 'opacity-100 scale-100'
                                    : 'opacity-0 scale-105 pointer-events-none'
                            }`}
                            style={{
                                backgroundImage: `url(${slide.image})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                transitionProperty: 'opacity, transform',
                                transitionDuration: '1000ms',
                            }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/30" />
                            <div className="absolute inset-0 bg-indigo-950/25 mix-blend-multiply" />
                        </div>
                    ))}

                    <div className="relative z-10 flex items-center justify-between">
                        <Link href={route('home')} className="flex items-center gap-3 group">
                            {schoolLogo ? (
                                <img
                                    src={schoolLogo}
                                    alt={schoolName}
                                    className="w-11 h-11 rounded-2xl object-cover bg-white/90 p-1 shadow-md shadow-indigo-950/50 ring-2 ring-white/20 group-hover:ring-indigo-400 transition"
                                />
                            ) : (
                                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-indigo-950/50 ring-2 ring-white/20">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                                    </svg>
                                </div>
                            )}
                            <div>
                                <span className="block font-black text-white text-base leading-tight tracking-tight group-hover:text-indigo-200 transition">
                                    {schoolName}
                                </span>
                                <span className="text-[11px] font-semibold text-indigo-300/90 tracking-wide uppercase">
                                    NPSN: {schoolNpsn} &bull; Pendaftaran Siswa Baru
                                </span>
                            </div>
                        </Link>

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-emerald-300">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            {badgeText}
                        </span>
                    </div>

                    <div className="relative z-10 my-auto max-w-xl py-12">
                        <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 backdrop-blur-md border border-indigo-400/30 text-indigo-300 text-xs font-bold tracking-wider uppercase mb-4">
                            {slides[activeSlide].tag}
                        </div>

                        <h2 className="text-3xl xl:text-4xl font-black text-white leading-tight drop-shadow-md">
                            {slides[activeSlide].title}
                        </h2>

                        <p className="mt-4 text-slate-300 text-sm xl:text-base leading-relaxed drop-shadow-xs">
                            {slides[activeSlide].description}
                        </p>

                        <div className="flex items-center gap-4 mt-8">
                            <div className="flex items-center gap-1.5">
                                {slides.map((_, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setActiveSlide(i)}
                                        aria-label={`Pindah ke slide ${i + 1}`}
                                        className={`h-1.5 rounded-full transition-all duration-300 ${
                                            activeSlide === i
                                                ? 'w-8 bg-indigo-400'
                                                : 'w-2 bg-white/30 hover:bg-white/60'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 grid grid-cols-3 gap-3 pt-6 border-t border-white/10">
                        {footerCards.slice(0, 3).map((card, idx) => (
                            <div key={idx} className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
                                <span className={`text-xs font-bold block ${getCardColorClass(card.color)}`}>
                                    {card.title}
                                </span>
                                <span className="text-[11px] text-slate-400 mt-0.5 block truncate">
                                    {card.subtitle}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* SECTION KANAN: FORMULIR PENDAFTARAN ORANG TUA */}
                <div className="w-full lg:w-5/12 xl:w-2/5 flex flex-col justify-between bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 p-4 sm:p-6 lg:p-8 min-h-screen overflow-y-auto text-slate-100">
                    {/* Header Atas */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                        <Link href={route('home')} className="flex items-center gap-2.5">
                            {schoolLogo ? (
                                <img
                                    src={schoolLogo}
                                    alt={schoolName}
                                    className="w-9 h-9 rounded-xl object-cover bg-white p-0.5 ring-1 ring-slate-700"
                                />
                            ) : (
                                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-bold text-sm">
                                    S
                                </div>
                            )}
                            <div className="min-w-0">
                                <span className="block font-bold text-white text-xs sm:text-sm truncate">
                                    {schoolName}
                                </span>
                                <span className="block text-[10px] text-slate-400">
                                    Formulir Pendaftaran Orang Tua
                                </span>
                            </div>
                        </Link>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleCopyLink}
                                title="Salin Tautan"
                                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition text-xs border border-slate-700"
                            >
                                {copied ? (
                                    <span className="text-emerald-400 font-bold text-[11px] px-1">Tersalin!</span>
                                ) : (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                    </svg>
                                )}
                            </button>

                            <Link
                                href={route('home')}
                                className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition hidden sm:inline-flex items-center gap-1"
                            >
                                &larr; Beranda
                            </Link>

                            {auth?.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-900/30 transition"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                canLogin && (
                                    <Link
                                        href={route('login')}
                                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-900/30 transition"
                                    >
                                        Login
                                    </Link>
                                )
                            )}
                        </div>
                    </div>

                    {/* Formulir Pendaftaran Konten */}
                    <main className="max-w-xl mx-auto py-6 sm:py-8 w-full flex-1">
                        <div className="mb-6 space-y-2 text-center sm:text-left">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
                                📝 Pendaftaran Minat Orang Tua
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                                Formulir Pendaftaran Siswa Baru
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                                Silakan isi data kontak Anda dan catatan awal kebutuhan ananda. Tim yayasan kami akan segera menghubungi Anda untuk informasi lebih lanjut.
                            </p>
                        </div>

                        {/* Card Formulir Putih Elegan */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl shadow-indigo-950/60 border border-slate-800/40 text-slate-800">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <InputLabel value="Nama Orang Tua / Wali *" />
                                    <TextInput
                                        value={data.parent_name}
                                        onChange={(e) => setData('parent_name', e.target.value)}
                                        placeholder="Contoh: Ibu Rina Kartika"
                                        className="w-full mt-1 text-xs"
                                        required
                                    />
                                    <InputError message={errors.parent_name} className="mt-1" />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel value="No. Telepon / WhatsApp *" />
                                        <TextInput
                                            value={data.parent_phone}
                                            onChange={(e) => setData('parent_phone', e.target.value)}
                                            placeholder="Contoh: 081234567890"
                                            className="w-full mt-1 text-xs"
                                            required
                                        />
                                        <InputError message={errors.parent_phone} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel value="Email (Opsional)" />
                                        <TextInput
                                            type="email"
                                            value={data.parent_email}
                                            onChange={(e) => setData('parent_email', e.target.value)}
                                            placeholder="email@domain.com"
                                            className="w-full mt-1 text-xs"
                                        />
                                        <InputError message={errors.parent_email} className="mt-1" />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel value="Alamat Lengkap *" />
                                    <textarea
                                        rows={2}
                                        required
                                        value={data.parent_address}
                                        onChange={(e) => setData('parent_address', e.target.value)}
                                        placeholder="Alamat domisili saat ini..."
                                        className="w-full mt-1 text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    <InputError message={errors.parent_address} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel value="Nama Anak" />
                                    <TextInput
                                        value={data.student_name}
                                        onChange={(e) => setData('student_name', e.target.value)}
                                        placeholder="Nama lengkap / panggilan ananda..."
                                        className="w-full mt-1 text-xs"
                                    />
                                    <InputError message={errors.student_name} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel value="Catatan Awal / Kebutuhan" />
                                    <textarea
                                        rows={3}
                                        value={data.child_interests_notes}
                                        onChange={(e) => setData('child_interests_notes', e.target.value)}
                                        placeholder="Contoh: Rencana masuk SD kelas 1 / butuh pendampingan khusus / minat di bidang seni..."
                                        className="w-full mt-1 text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    <InputError message={errors.child_interests_notes} className="mt-1" />
                                </div>

                                {/* Keterangan & Persetujuan Dihubungi Tim Yayasan */}
                                <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                                    <label className="flex items-start gap-2.5 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={data.willing_to_be_contacted}
                                            onChange={(e) => setData('willing_to_be_contacted', e.target.checked)}
                                            required
                                            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <span className="text-xs text-slate-700 leading-relaxed">
                                            Dengan mengirimkan formulir ini, <strong>orang tua/wali bersedia dihubungi oleh tim yayasan</strong> melalui telepon atau WhatsApp terkait informasi pendaftaran dan tindak lanjut calon siswa.
                                        </span>
                                    </label>
                                    <InputError message={errors.willing_to_be_contacted} className="mt-1" />
                                </div>

                                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <span className="text-[11px] text-slate-400 text-center sm:text-left">
                                        Data Anda tersimpan aman sesuai kebijakan privasi sekolah.
                                    </span>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full sm:w-auto px-7 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-200 transition disabled:opacity-50"
                                    >
                                        {processing ? 'Mengirim Data...' : 'Kirim Pendaftaran'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Bantuan WhatsApp & Kontak Admin */}
                        <div className="mt-6 p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-between gap-4 text-white shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.969.585 1.961.905 2.796.905 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.586-5.766-5.768-5.766zm9.969 5.766c0 5.485-4.464 9.949-9.949 9.949-1.745 0-3.376-.455-4.797-1.246l-5.254 1.378 1.402-5.12c-.899-1.488-1.42-3.23-1.42-5.093 0-5.485 4.464-9.949 9.949-9.949 5.485 0 9.949 4.464 9.949 9.949z" />
                                    </svg>
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-white">
                                        {cmsData?.footer_info?.help_title || 'Butuh Bantuan Pendaftaran?'}
                                    </h4>
                                    <p className="text-[11px] text-slate-400">
                                        {cmsData?.footer_info?.help_subtitle || 'Hubungi WhatsApp tim yayasan kami untuk konsultasi.'}
                                    </p>
                                </div>
                            </div>
                            <a
                                href={waHelpUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="shrink-0 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition"
                            >
                                Chat Admin
                            </a>
                        </div>
                    </main>

                    <footer className="pt-8 pb-4 text-center border-t border-slate-800/80 text-xs text-slate-500">
                        <div className="flex items-center justify-center gap-2 text-slate-400">
                            <span>
                                {cmsData?.footer_info?.copyright_text || `© ${new Date().getFullYear()} ${schoolName}. All rights reserved.`}
                            </span>
                        </div>
                        <div className="mt-2 flex items-center justify-center gap-4 text-slate-500 text-xs">
                            <span>Telp: {schoolPhone}</span>
                            <span>&bull;</span>
                            <span>{schoolEmail}</span>
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
}

import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';

interface LinktreeProps {
    canLogin?: boolean;
    school: {
        name: string;
        npsn: string;
        address: string;
        phone: string;
        whatsapp_number: string;
        email: string;
        logo: string | null;
        principal: string;
        headline: string;
        subheadline: string;
    };
    cmsData?: {
        headline?: string;
        subheadline?: string;
        vision?: string;
        mission?: string;
        featured_programs?: Array<{ title: string; desc: string }>;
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

export default function Linktree({ canLogin = true, school, cmsData }: LinktreeProps) {
    const { auth } = usePage<PageProps>().props;

    // Carousel state for left desktop section
    const [activeSlide, setActiveSlide] = useState(0);
    const [copied, setCopied] = useState(false);

    const activeSliders =
        cmsData?.sliders && cmsData.sliders.length > 0
            ? cmsData.sliders.filter((s) => s.is_active !== false)
            : [];

    const defaultSlides = [
        {
            image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1400&q=80',
            tag: 'Gedung & Kampus Terpadu',
            title: `Selamat Datang di ${school.name}`,
            description: school.subheadline || 'Membentuk generasi cerdas, berkarakter mulia, mandiri, dan berwawasan global.',
        },
        {
            image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80',
            tag: 'Simulasi Belajar Gratis',
            title: 'Trial Class Interaktif',
            description: 'Ajak putra-putri Anda merasakan langsung pengalaman belajar seru dengan metode pembelajaran aktif bersama guru terbaik.',
        },
        {
            image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80',
            tag: 'Fasilitas & Sains Digital',
            title: 'Laboratorium & Teknologi Modern',
            description: cmsData?.facilities_summary || 'Ruang kelas ber-AC, laboratorium komputer & sains digital, serta perpustakaan multimedia.',
        },
        {
            image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1400&q=80',
            tag: 'Literasi & Karakter',
            title: 'Pengembangan Minat & Bakat',
            description: 'Mendukung minat belajar siswa dengan pendampingan guru berpengalaman dan bimbingan konseling personal.',
        },
    ];

    const slides = activeSliders.length > 0 ? activeSliders : defaultSlides;

    const footerCards =
        cmsData?.footer_cards && cmsData.footer_cards.length > 0
            ? cmsData.footer_cards
            : [
                  { title: 'Trial Class', subtitle: 'Simulasi KBM & Observasi Siswa', color: 'indigo' },
                  { title: 'PPDB Online', subtitle: 'Admisi Terpadu & Jalur Beasiswa', color: 'emerald' },
                  { title: 'Informasi Lengkap', subtitle: 'Website Profil Resmi Sekolah', color: 'amber' },
              ];

    const badgeText = cmsData?.footer_info?.badge_text || 'Pendaftaran & Trial Dibuka';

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

    // Auto-advance slides every 5.5 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % slides.length);
        }, 5500);
        return () => clearInterval(interval);
    }, [slides.length]);

    const handleCopyLink = () => {
        if (navigator?.clipboard) {
            navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    const whatsappUrl = `https://wa.me/${school.whatsapp_number}?text=${encodeURIComponent(
        `Halo Admin ${school.name}, saya ingin bertanya seputar pendaftaran siswa baru dan program trial class.`
    )}`;

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
            <Head title={`Tautan Resmi & Informasi - ${school.name}`} />

            {/* Container Utama: Desktop 2 Section (Kiri: Slider/Info, Kanan: Mobile Linktree) */}
            <div className="flex-1 flex flex-col lg:flex-row min-h-screen">
                
                {/* ============================================================ */}
                {/* SECTION KIRI (DESKTOP): FOTO SLIDER & INFORMASI SEKOLAH      */}
                {/* ============================================================ */}
                <div className="hidden lg:flex lg:w-7/12 xl:w-3/5 relative overflow-hidden bg-slate-900 flex-col justify-between p-8 xl:p-12 border-r border-slate-800/80">
                    {/* Background Images with Crossfade */}
                    {slides.map((slide, idx) => (
                        <div
                            key={idx}
                            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                                activeSlide === idx ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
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

                    {/* Top Bar Section Kiri */}
                    <div className="relative z-10 flex items-center justify-between">
                        <Link href={route('home')} className="flex items-center gap-3 group">
                            {school.logo ? (
                                <img
                                    src={school.logo}
                                    alt={school.name}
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
                                    {school.name}
                                </span>
                                <span className="text-[11px] font-semibold text-indigo-300/90 tracking-wide uppercase">
                                    NPSN: {school.npsn} &bull; Portal Tautan Resmi
                                </span>
                            </div>
                        </Link>

                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-emerald-300">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                {badgeText}
                            </span>
                        </div>
                    </div>

                    {/* Middle Info & Captions */}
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

                        {/* Slider Controls */}
                        <div className="flex items-center gap-4 mt-8">
                            <div className="flex items-center gap-1.5">
                                {slides.map((_, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setActiveSlide(i)}
                                        aria-label={`Pindah ke slide ${i + 1}`}
                                        className={`h-1.5 rounded-full transition-all duration-300 ${
                                            activeSlide === i ? 'w-8 bg-indigo-400' : 'w-2 bg-white/30 hover:bg-white/60'
                                        }`}
                                    />
                                ))}
                            </div>

                            <div className="flex items-center gap-2 ml-4">
                                <button
                                    type="button"
                                    onClick={() => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white text-xs transition"
                                    aria-label="Slide sebelumnya"
                                >
                                    &#8592;
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white text-xs transition"
                                    aria-label="Slide berikutnya"
                                >
                                    &#8594;
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Features Strip */}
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

                {/* ============================================================ */}
                {/* SECTION KANAN: TAMPILAN MOBILE-STYLE LINKTREE                */}
                {/* ============================================================ */}
                <div className="w-full lg:w-5/12 xl:w-2/5 flex flex-col justify-between bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 p-4 sm:p-6 lg:p-8 min-h-screen overflow-y-auto">
                    
                    {/* Header Atas: Logo Sekolah & Button Login */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                        <Link href={route('home')} className="flex items-center gap-2.5">
                            {school.logo ? (
                                <img
                                    src={school.logo}
                                    alt={school.name}
                                    className="w-9 h-9 rounded-xl object-cover bg-white p-0.5 ring-1 ring-slate-700"
                                />
                            ) : (
                                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white font-bold text-sm">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                                    </svg>
                                </div>
                            )}
                            <div className="min-w-0">
                                <span className="block font-bold text-white text-xs sm:text-sm truncate">
                                    {school.name}
                                </span>
                                <span className="block text-[10px] text-slate-400">
                                    Official Links
                                </span>
                            </div>
                        </Link>

                        {/* Button Login di Samping */}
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

                            {auth?.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-900/30 transition flex items-center gap-1.5"
                                >
                                    <span>Dashboard</span>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </Link>
                            ) : (
                                canLogin && (
                                    <Link
                                        href={route('login')}
                                        className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-900/30 transition flex items-center gap-1.5"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                        </svg>
                                        <span>Login</span>
                                    </Link>
                                )
                            )}
                        </div>
                    </div>

                    {/* Profil Sekolah Linktree Center */}
                    <div className="py-6 sm:py-8 text-center flex flex-col items-center">
                        <div className="relative group">
                            <div className="absolute -inset-1.5 bg-gradient-to-r from-indigo-500 via-emerald-500 to-indigo-500 rounded-full blur-md opacity-70 group-hover:opacity-100 transition duration-700 animate-pulse" />
                            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-slate-900 shadow-xl ring-2 ring-white/20 flex items-center justify-center overflow-hidden">
                                {school.logo ? (
                                    <img
                                        src={school.logo}
                                        alt={school.name}
                                        className="w-full h-full object-cover rounded-full bg-white p-1"
                                    />
                                ) : (
                                    <div className="w-full h-full rounded-full bg-gradient-to-tr from-indigo-600 to-emerald-600 flex items-center justify-center text-white">
                                        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-center gap-1.5">
                            <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">
                                {school.name}
                            </h1>
                            <span className="text-blue-400" title="Terverifikasi Resmi">
                                <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-300 max-w-sm leading-relaxed px-4">
                            {school.subheadline || 'Portal Tautan Cepat & Akses Informasi Resmi Sekolah'}
                        </p>

                        <div className="mt-2.5 flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-semibold border border-slate-700">
                                NPSN: {school.npsn}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 text-[10px] font-semibold border border-indigo-800/80">
                                Terakreditasi
                            </span>
                        </div>
                    </div>

                    {/* ============================================================ */}
                    {/* TENGAH-TENGAH: BUTTON TRIAL CLASS & INFORMASI SEKOLAH        */}
                    {/* ============================================================ */}
                    <div className="space-y-3.5 my-auto max-w-md w-full mx-auto">
                        
                        {/* 1. BUTTON TRIAL CLASS (Menonjol & Utama) */}
                        <Link
                            href={route('public.parent-inquiry.index')}
                            className="group relative flex items-center justify-between p-4 sm:p-4.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white font-bold shadow-lg shadow-emerald-950/50 hover:shadow-emerald-600/30 hover:scale-[1.02] active:scale-[0.99] transition-all duration-300 border border-emerald-400/30 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="flex items-center gap-3.5 relative z-10 min-w-0">
                                <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center shrink-0 shadow-inner">
                                    <svg className="w-6 h-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <div className="min-w-0 text-left">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm sm:text-base font-black tracking-tight leading-snug">
                                            Trial Class
                                        </span>
                                        <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                                            GRATIS
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-emerald-100/90 font-medium truncate mt-0.5">
                                        Daftar simulasi KBM & observasi calon siswa
                                    </p>
                                </div>
                            </div>
                            <div className="relative z-10 text-white/80 group-hover:text-white group-hover:translate-x-1 transition shrink-0 pl-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                                </svg>
                            </div>
                        </Link>

                        {/* 2. BUTTON INFORMASI [NAMA SEKOLAH] (Mengarah ke Website Home) */}
                        <Link
                            href={route('home')}
                            className="group relative flex items-center justify-between p-4 sm:p-4.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 text-white font-bold shadow-lg shadow-indigo-950/50 hover:shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.99] transition-all duration-300 border border-indigo-400/30 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="flex items-center gap-3.5 relative z-10 min-w-0">
                                <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center shrink-0 shadow-inner">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                </div>
                                <div className="min-w-0 text-left">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm sm:text-base font-black tracking-tight leading-snug truncate">
                                            Informasi {school.name}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-indigo-100/90 font-medium truncate mt-0.5">
                                        Kunjungi website profil resmi, visi-misi & agenda
                                    </p>
                                </div>
                            </div>
                            <div className="relative z-10 text-white/80 group-hover:text-white group-hover:translate-x-1 transition shrink-0 pl-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                                </svg>
                            </div>
                        </Link>
                    </div>

                    {/* ============================================================ */}
                    {/* BAGIAN BAWAH: KONTAK ADMIN & INFORMASI LAYANAN              */}
                    {/* ============================================================ */}
                    <div className="pt-6 mt-6 border-t border-slate-800/80 max-w-md w-full mx-auto space-y-4">
                        
                        {/* Tombol Langsung Hubungi WhatsApp Admin */}
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-2xl shadow-lg shadow-emerald-950/60 transition active:scale-[0.99] border border-emerald-500/40"
                        >
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                            </svg>
                            <span>Chat WhatsApp Admin Sekolah</span>
                        </a>

                        {/* Kontak Rincian Admin */}
                        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs text-slate-400 space-y-2">
                            <div className="flex items-center justify-between text-slate-300 font-bold border-b border-slate-800 pb-2">
                                <span>Kontak & Alamat Sekolah</span>
                                <span className="text-[10px] text-slate-500 font-normal">Layanan Informasi</span>
                            </div>

                            <div className="flex items-start gap-2.5">
                                <span className="text-slate-500 shrink-0 mt-0.5">📍</span>
                                <span className="leading-snug text-slate-300">{school.address}</span>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/60 text-[11px]">
                                <div className="flex items-center gap-1.5 truncate">
                                    <span className="text-slate-500">📞</span>
                                    <a href={`tel:${school.phone}`} className="text-slate-300 hover:text-indigo-400 transition font-mono">
                                        {school.phone}
                                    </a>
                                </div>
                                <div className="flex items-center gap-1.5 truncate">
                                    <span className="text-slate-500">✉️</span>
                                    <a href={`mailto:${school.email}`} className="text-slate-300 hover:text-indigo-400 transition">
                                        {school.email}
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Footer Copyright */}
                        <div className="text-center text-[10px] text-slate-500 pb-2">
                            &copy; {new Date().getFullYear()} {school.name}. All rights reserved.
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}


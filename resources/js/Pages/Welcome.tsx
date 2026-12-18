import { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

interface WelcomeProps {
    canLogin?: boolean;
    canRegister?: boolean;
    laravelVersion?: string;
    phpVersion?: string;
}

export default function Welcome({ canLogin = true }: WelcomeProps) {
    const { auth, systemSettings } = usePage<PageProps>().props;

    const schoolName = systemSettings?.school_name || 'Sekolah Terpadu Bangsa';
    const schoolNpsn = systemSettings?.school_npsn || '10203040';
    const schoolAddress =
        systemSettings?.school_address || 'Jl. Pendidikan No. 123, Nusantara';
    const schoolPhone = systemSettings?.school_phone || '(021) 7890123';
    const schoolEmail = systemSettings?.school_email || 'info@sekolah.sch.id';
    const startTime = systemSettings?.school_start_time || '07:00';
    const lateTolerance = systemSettings?.attendance_late_tolerance ?? 15;

    const featureLms = systemSettings?.feature_lms ?? true;
    const featureHomeschooling = systemSettings?.feature_homeschooling ?? true;
    const featureCbt = systemSettings?.feature_cbt ?? false;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
            <Head title={`Selamat Datang - ${schoolName}`} />

            {/* Navigation Header */}
            <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    {/* Logo & School Name */}
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-500/20">
                            <svg
                                className="h-6 w-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"
                                />
                            </svg>
                        </div>
                        <div>
                            <span className="block text-lg font-bold leading-none text-slate-900 sm:text-xl">
                                {schoolName}
                            </span>
                            <div className="mt-1 flex items-center gap-2">
                                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                                    NPSN: {schoolNpsn}
                                </span>
                                <span className="hidden text-xs text-slate-400 sm:inline">
                                    • Portal Sistem Manajemen Terpadu
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Nav Actions */}
                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <Link
                            href={route('public.links')}
                            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-indigo-600"
                        >
                            <span>🔗 Linktree Sekolah</span>
                        </Link>

                        <Link
                            href={route('ppdb.index')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-2 text-sm font-semibold text-indigo-700 shadow-xs transition hover:bg-indigo-100 hover:border-indigo-300"
                        >
                            <svg className="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            <span>Daftar PPDB</span>
                        </Link>

                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            >
                                <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                                    />
                                </svg>
                                <span>Buka Dashboard</span>
                            </Link>
                        ) : (
                            canLogin && (
                                <Link
                                    href={route('login')}
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                >
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                                        />
                                    </svg>
                                    <span>Masuk ke Akun</span>
                                </Link>
                            )
                        )}
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-white py-16 sm:py-24">
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.indigo.100),white)] opacity-60" />
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                        {/* Hero Text */}
                        <div className="text-center lg:col-span-7 lg:text-left">
                            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-4 py-1.5 text-xs font-medium text-indigo-800 shadow-sm">
                                <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
                                <span>Platform Manajemen Sekolah Generasi Baru</span>
                            </div>

                            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                                {systemSettings?.cms_headline || (
                                    <>
                                        Ekosistem Pendidikan{' '}
                                        <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                                            Cerdas & Terintegrasi
                                        </span>
                                    </>
                                )}
                            </h1>

                            <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
                                {systemSettings?.cms_subheadline ||
                                    'Menghubungkan manajemen akademik sekolah reguler, e-learning interaktif, hingga kurikulum mandiri homeschooling dalam satu platform terpusat.'}
                            </p>

                            {/* Quick Metrics Cards */}
                            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-left">
                                    <span className="text-xs font-medium text-slate-500">Jam Masuk</span>
                                    <p className="mt-1 text-lg font-bold text-slate-900">{startTime} WIB</p>
                                    <span className="text-[11px] text-slate-400">Jadwal KBM</span>
                                </div>
                                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-left">
                                    <span className="text-xs font-medium text-slate-500">Toleransi Presensi</span>
                                    <p className="mt-1 text-lg font-bold text-slate-900">{lateTolerance} Menit</p>
                                    <span className="text-[11px] text-slate-400">Batas Keterlambatan</span>
                                </div>
                                <div className="col-span-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-left sm:col-span-1">
                                    <span className="text-xs font-medium text-slate-500">Arsitektur</span>
                                    <p className="mt-1 text-lg font-bold text-indigo-600">On-Premise</p>
                                    <span className="text-[11px] text-slate-400">Data Mandiri Aman</span>
                                </div>
                            </div>

                            {/* Hero Actions */}
                            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
                                <Link
                                    href={route('ppdb.index')}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:from-emerald-700 hover:to-teal-700 sm:w-auto"
                                >
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                    <span>Pendaftaran PPDB Online</span>
                                </Link>

                                {auth.user ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
                                    >
                                        Akses Dashboard Utama
                                    </Link>
                                ) : (
                                    <Link
                                        href={route('login')}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
                                    >
                                        <span>Masuk ke Akun Pengguna</span>
                                        <svg
                                            className="h-4 w-4"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M14 5l7 7m0 0l-7 7m7-7H3"
                                            />
                                        </svg>
                                    </Link>
                                )}
                                <a
                                    href="#modul-fitur"
                                    className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:w-auto"
                                >
                                    Pelajari Modul Sistem
                                </a>
                            </div>
                        </div>

                        {/* Hero Graphic Card */}
                        <div className="lg:col-span-5">
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                    <div className="flex items-center gap-2.5">
                                        <span className="h-3 w-3 rounded-full bg-rose-500" />
                                        <span className="h-3 w-3 rounded-full bg-amber-500" />
                                        <span className="h-3 w-3 rounded-full bg-emerald-500" />
                                    </div>
                                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                        Status Modul Aktif
                                    </span>
                                </div>

                                <div className="mt-6 space-y-4">
                                    {/* Item 1 */}
                                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold text-slate-800">Sistem Informasi Sekolah (SIS)</h4>
                                                <p className="text-xs text-slate-500">Data Siswa & Presensi Harian</p>
                                            </div>
                                        </div>
                                        <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                            Aktif
                                        </span>
                                    </div>

                                    {/* Item 2 */}
                                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold text-slate-800">E-Learning & LMS Reguler</h4>
                                                <p className="text-xs text-slate-500">Materi Topik, Bab & Tugas</p>
                                            </div>
                                        </div>
                                        <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${featureLms ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                            {featureLms ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>

                                    {/* Item 3 */}
                                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold text-slate-800">Homeschooling & IEP</h4>
                                                <p className="text-xs text-slate-500">Kurikulum Mandiri & Portofolio</p>
                                            </div>
                                        </div>
                                        <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${featureHomeschooling ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                            {featureHomeschooling ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>

                                    {/* Item 4 */}
                                    <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold text-slate-800">CBT & Bank Soal Ujian</h4>
                                                <p className="text-xs text-slate-500">Ujian Online & Penilaian Instan</p>
                                            </div>
                                        </div>
                                        <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${featureCbt ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                            {featureCbt ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Visi & Misi Sekolah */}
            {(systemSettings?.cms_vision || systemSettings?.cms_mission) && (
                <section className="py-16 bg-white border-t border-slate-100">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                            {systemSettings?.cms_vision && (
                                <div className="p-8 rounded-2xl bg-indigo-50/70 border border-indigo-100 shadow-sm">
                                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">Visi Institusi</span>
                                    <h3 className="mt-2 text-xl font-extrabold text-slate-900 leading-snug">
                                        {systemSettings.cms_vision}
                                    </h3>
                                </div>
                            )}
                            {systemSettings?.cms_mission && (
                                <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Misi Pendidikan</span>
                                    <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                                        {systemSettings.cms_mission}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Features & Modules Section */}
            <section id="modul-fitur" className="py-20 bg-slate-50 border-t border-slate-200">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                            Fitur & Modul Terpadu
                        </span>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                            Dirancang untuk Seluruh Spektrum Pendidikan
                        </h2>
                        <p className="mt-4 text-base text-slate-600">
                            Mulai dari kelas konvensional berjenjang hingga model homeschooling dengan kurikulum
                            yang dipersonalisasi.
                        </p>
                    </div>

                    <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {/* Card 1 */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <h3 className="mt-5 text-lg font-bold text-slate-900">
                                Master Akademik & SIS
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Pengelolaan tahun ajaran, kelas, mata pelajaran, buku induk siswa digital,
                                dan alokasi rombongan belajar secara terstruktur.
                            </p>
                        </div>

                        {/* Card 2 */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="mt-5 text-lg font-bold text-slate-900">
                                Presensi Cerdas & Fleksibel
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Presensi harian dan per sesi mata pelajaran dengan parameter toleransi keterlambatan
                                otomatis dari pengaturan CMS.
                            </p>
                        </div>

                        {/* Card 3 */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                            </div>
                            <h3 className="mt-5 text-lg font-bold text-slate-900">
                                LMS & Penugasan Interaktif
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Repositori materi ajar Topik &rarr; Bab &rarr; Sub-bab, pengumpulan tugas siswa
                                terenkripsi, dan rubrik penilaian guru.
                            </p>
                        </div>

                        {/* Card 4 */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <h3 className="mt-5 text-lg font-bold text-slate-900">
                                Kurikulum IEP Homeschooling
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Target capaian belajar mandiri yang dipersonalisasi per siswa, persetujuan mentor,
                                serta sistem unlockable milestone.
                            </p>
                        </div>

                        {/* Card 5 */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                            </div>
                            <h3 className="mt-5 text-lg font-bold text-slate-900">
                                Jurnal Portofolio Mandiri
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Dokumentasi karya, video, dan kegiatan belajar di rumah yang dapat dikurasi oleh mentor
                                menjadi bagian nilai rapor akhir.
                            </p>
                        </div>

                        {/* Card 6 */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="mt-5 text-lg font-bold text-slate-900">
                                Rapor Digital & Penilaian
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                Mesin hitung nilai formatif, sumatif, pembobotan otomatis, hingga pencetakan rapor PDF
                                resmi dengan kop surat sekolah.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Portal Role Access Section */}
            <section className="py-20 bg-white">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                            Akses Multi-Peran
                        </span>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                            Satu Pintu Masuk untuk Seluruh Civitas
                        </h2>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 font-bold text-lg">
                                AD
                            </div>
                            <h4 className="mt-4 font-bold text-slate-900">Admin & Staf</h4>
                            <p className="mt-1 text-xs text-slate-500">Tata usaha, HRIS pegawai, & konfigurasi sistem</p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 font-bold text-lg">
                                GR
                            </div>
                            <h4 className="mt-4 font-bold text-slate-900">Guru & Mentor</h4>
                            <p className="mt-1 text-xs text-slate-500">Materi ajar, presensi, penilaian, & bimbingan</p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 font-bold text-lg">
                                SW
                            </div>
                            <h4 className="mt-4 font-bold text-slate-900">Siswa</h4>
                            <p className="mt-1 text-xs text-slate-500">Belajar mandiri, pengumpulan tugas, & rapor</p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 font-bold text-lg">
                                OR
                            </div>
                            <h4 className="mt-4 font-bold text-slate-900">Orang Tua</h4>
                            <p className="mt-1 text-xs text-slate-500">Pantau kehadiran, tagihan SPP, & evaluasi IEP</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* School Contact & Footer */}
            <footer className="border-t border-slate-200 bg-slate-900 text-slate-400 py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        {/* School Info */}
                        <div>
                            <h3 className="text-base font-bold text-white">{schoolName}</h3>
                            <p className="mt-2 text-xs leading-relaxed text-slate-400">
                                NPSN: {schoolNpsn}
                            </p>
                            <p className="mt-3 text-xs leading-relaxed text-slate-400">
                                {schoolAddress}
                            </p>
                        </div>

                        {/* Contact */}
                        <div>
                            <h4 className="text-sm font-semibold text-white">Hubungi Kami</h4>
                            <ul className="mt-3 space-y-2 text-xs">
                                <li>Telepon: {schoolPhone}</li>
                                <li>Email: {schoolEmail}</li>
                                <li>Jam Layanan: Senin - Jumat (07.00 - 16.00 WIB)</li>
                            </ul>
                        </div>

                        {/* System Info */}
                        <div>
                            <h4 className="text-sm font-semibold text-white">Sistem Manajemen Sekolah</h4>
                            <p className="mt-3 text-xs leading-relaxed text-slate-400">
                                Modular Monolith Architecture dengan distribusi On-Premise berstandar data mandiri.
                            </p>
                        </div>
                    </div>

                    <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
                        &copy; {new Date().getFullYear()} {schoolName}. Hak cipta dilindungi.
                    </div>
                </div>
            </footer>
        </div>
    );
}

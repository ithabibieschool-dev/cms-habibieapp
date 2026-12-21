import { User } from '@/types';
import { hasRole } from '@/Utils/authorization';
import { Link } from '@inertiajs/react';
import React from 'react';

interface MobileBottomNavProps {
    user: User;
    setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function MobileBottomNav({ user, setMobileOpen }: MobileBottomNavProps) {
    const isStudent = hasRole(user, 'Siswa');
    const isParent = hasRole(user, 'Orang Tua');
    const isTeacher = hasRole(user, 'Guru');
    const isAdmin = hasRole(user, 'Admin') || hasRole(user, 'Superadmin');
    const isKepalaTu = hasRole(user, 'Kepala TU') && !isAdmin && !isTeacher;

    const isCurrent = (name: string) => route().current(name);

    return (
        <nav
            aria-label="Navigasi Bawah Seluler"
            className="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-line-subtle z-40 h-16 px-1 flex items-center justify-around shadow-[0_-2px_10px_rgba(0,0,0,0.04)]"
        >
            {/* 1. Beranda / Dasbor (Universal) */}
            <Link
                href={route('dashboard')}
                className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                    isCurrent('dashboard')
                        ? 'text-brand-primary font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                }`}
            >
                <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="text-[11px] leading-tight">Beranda</span>
            </Link>

            {/* Role-Specific Links */}
            {isAdmin && (
                <>
                    <Link
                        href={route('students.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('students.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Siswa</span>
                    </Link>

                    <Link
                        href={route('employees.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('employees.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Pegawai</span>
                    </Link>

                    <Link
                        href={route('billing.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('billing.*') || isCurrent('cash-book.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Keuangan</span>
                    </Link>
                </>
            )}

            {isKepalaTu && (
                <>
                    <Link
                        href={route('billing.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('billing.*') || isCurrent('cash-book.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Keuangan</span>
                    </Link>

                    <Link
                        href={route('students.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('students.*') || isCurrent('trial-classes.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Siswa</span>
                    </Link>

                    <Link
                        href={route('employees.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('employees.*') || isCurrent('employee-leaves.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-[11px] leading-tight">SDM</span>
                    </Link>
                </>
            )}

            {isTeacher && !isAdmin && (
                <>
                    <Link
                        href={route('student-attendances.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('student-attendances.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        <span className="text-[11px] leading-tight">Presensi</span>
                    </Link>

                    <Link
                        href={route('teaching-journals.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('teaching-journals.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Jurnal</span>
                    </Link>

                    <Link
                        href={route('gradebook.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('gradebook.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Nilai</span>
                    </Link>
                </>
            )}

            {isStudent && !isAdmin && !isTeacher && (
                <>
                    <Link
                        href={route('assignments.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('assignments.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        <span className="text-[11px] leading-tight">Tugas</span>
                    </Link>

                    <Link
                        href={route('learning-materials.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('learning-materials.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        <span className="text-[11px] leading-tight">Materi</span>
                    </Link>

                    <Link
                        href={route('portfolios.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('portfolios.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Karya</span>
                    </Link>
                </>
            )}

            {isParent && !isAdmin && !isTeacher && !isStudent && (
                <>
                    <Link
                        href={route('parent-portal.index')}
                        className={`flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl transition ${
                            isCurrent('parent-portal.*')
                                ? 'text-brand-primary font-bold'
                                : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="text-[11px] leading-tight">Portal Anak</span>
                    </Link>

                    <Link
                        href={route('parent-portal.index')}
                        className="flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl text-slate-500 hover:text-slate-800 transition"
                    >
                        <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-[11px] leading-tight">SPP Anak</span>
                    </Link>
                </>
            )}

            {/* Tombol Menu Lengkap (Membuka Mobile Drawer) */}
            <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex flex-col items-center justify-center min-h-[44px] min-w-[56px] py-1 px-1 rounded-xl text-slate-500 hover:text-brand-primary transition"
                title="Buka Menu Lengkap"
            >
                <svg className="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <span className="text-[11px] leading-tight font-medium">Menu</span>
            </button>
        </nav>
    );
}


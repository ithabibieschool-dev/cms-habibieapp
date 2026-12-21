import ApplicationLogo from '@/Components/ApplicationLogo';
import CommandPalette from '@/Components/CommandPalette';
import Dropdown from '@/Components/Dropdown';
import MobileBottomNav from '@/Components/MobileBottomNav';
import { Link, usePage } from '@inertiajs/react';
import React, { PropsWithChildren, ReactNode, Suspense, useEffect, useState } from 'react';
import { can, canAny, hasRole } from '@/Utils/authorization';
import { PageProps, User } from '@/types';

const LazyFm27Layout = React.lazy(() => import('@/Layouts/Fm27Layout'));
const LazyCustomHtmlShellLayout = React.lazy(() => import('@/Layouts/CustomHtmlShellLayout'));

interface SidebarContentProps {
    user: User;
    schoolName: string;
    headerTitle: string;
    headerSubtitle: string;
    schoolLogoUrl?: string | null;
    setMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setIsPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
    academicOpen: boolean;
    setAcademicOpen: React.Dispatch<React.SetStateAction<boolean>>;
    employeeOpen: boolean;
    setEmployeeOpen: React.Dispatch<React.SetStateAction<boolean>>;
    admissionOpen: boolean;
    setAdmissionOpen: React.Dispatch<React.SetStateAction<boolean>>;
    studentOpen: boolean;
    setStudentOpen: React.Dispatch<React.SetStateAction<boolean>>;
    lmsOpen: boolean;
    setLmsOpen: React.Dispatch<React.SetStateAction<boolean>>;
    financeOpen: boolean;
    setFinanceOpen: React.Dispatch<React.SetStateAction<boolean>>;
    systemOpen: boolean;
    setSystemOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

// Sidebar Content Component dengan SEMUA 8 Grup Menu & 40+ Sub-Halaman
const SidebarContent = React.memo(function SidebarContent({
    user,
    schoolName,
    headerTitle,
    headerSubtitle,
    schoolLogoUrl,
    setMobileOpen,
    setIsPaletteOpen,
    academicOpen,
    setAcademicOpen,
    employeeOpen,
    setEmployeeOpen,
    admissionOpen,
    setAdmissionOpen,
    studentOpen,
    setStudentOpen,
    lmsOpen,
    setLmsOpen,
    financeOpen,
    setFinanceOpen,
    systemOpen,
    setSystemOpen,
}: SidebarContentProps) {
    const isStudent = hasRole(user, 'Siswa');
    const isParent = hasRole(user, 'Orang Tua');
    const isTeacher = hasRole(user, 'Guru');
    const isLeaderOnly = hasRole(user, 'Leader') && !hasRole(user, 'Superadmin') && !hasRole(user, 'Admin');
    const isKepalaTuOnly = hasRole(user, 'Kepala TU') && !hasRole(user, 'Superadmin') && !hasRole(user, 'Admin') && !isLeaderOnly;

    const canSeeAcademic = canAny(user, ['academic.manage', 'rooms.view', 'rooms.manage']);
    const canSeeStaff = canAny(user, ['staff.view', 'staff.manage', 'staff.attendance', 'schedules.view', 'schedules.manage']);
    const canSeeAdmissions = canAny(user, ['admissions.view', 'admissions.manage']);
    const canSeeStudents = canAny(user, [
        'students.view',
        'students.manage',
        'attendance.manage',
        'grades.manage',
        'report_cards.generate',
        'counseling.manage',
    ]) || isTeacher;
    const canSeeLms = canAny(user, [
        'lms.materials.view',
        'lms.materials.manage',
        'lms.assignments.manage',
        'lms.assignments.grade',
        'lms.self_paced.manage',
        'lms.iep.manage',
        'lms.portfolio.manage',
        'lms.mentoring.manage',
        'cbt.exams.manage',
    ]) || isStudent || isTeacher;
    const canSeeFinance = canAny(user, ['fees.manage', 'payments.view', 'payments.record', 'finance.manage', 'payroll.manage']);
    const canSeeLetters = canAny(user, ['letters.view', 'letters.manage']);
    const canSeeParentPortal = can(user, 'parent_portal.access') || isParent;
    const canSeeSystem = canAny(user, [
        'settings.manage',
        'users.manage',
        'roles.manage',
        'audit_logs.view',
        'backups.manage',
        'branches.manage',
        'whatsapp.manage',
        'surveys.manage',
    ]);

    // Sub-link Helper
    const SubLink = ({ href, active, label }: { href: string; active: boolean; label: string }) => (
        <Link
            href={href}
            className={`block px-2.5 py-1.5 rounded-lg transition text-xs ${
                active
                    ? 'bg-brand-light text-brand-primary font-semibold'
                    : 'text-slate-600 hover:text-brand-primary hover:bg-slate-50'
            }`}
        >
            {label}
        </Link>
    );

    return (
        <div className="flex flex-col h-full bg-white text-slate-700">
            {/* Header Sidebar: Brand / Logo */}
            <div className="flex items-center justify-between h-16 px-4 border-b border-line-subtle shrink-0">
                <Link href={route('dashboard')} className="flex items-center gap-2.5 group min-w-0">
                    {schoolLogoUrl ? (
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 p-0.5 shadow-2xs flex items-center justify-center overflow-hidden shrink-0">
                            <img
                                src={schoolLogoUrl}
                                alt={schoolName}
                                className="w-full h-full object-contain rounded-lg"
                            />
                        </div>
                    ) : (
                        <div className="p-1.5 rounded-xl bg-brand-light text-brand-primary border border-brand-sky group-hover:bg-brand-primary group-hover:text-white transition duration-200 shrink-0">
                            <ApplicationLogo className="w-6 h-6 fill-current" />
                        </div>
                    )}
                    <div className="flex flex-col min-w-0">
                        <span className="font-extrabold text-sm tracking-tight text-ink-main group-hover:text-brand-primary transition truncate max-w-[150px]">
                            {headerTitle}
                        </span>
                        <div className="flex items-center gap-1.5">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase truncate">
                                {headerSubtitle}
                            </span>
                        </div>
                    </div>
                </Link>

                {/* Tombol Close Mobile Drawer */}
                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 lg:hidden"
                    title="Tutup Menu"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Menu Navigasi Scrollable */}
            <nav className="flex-1 px-3 py-3 space-y-1.5 overflow-y-auto overflow-x-hidden text-xs">
                {/* 1. Beranda / Dashboard */}
                <Link
                    href={route('dashboard')}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition min-h-[40px] ${
                        route().current('dashboard')
                            ? 'bg-brand-light text-brand-primary font-semibold shadow-2xs'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-brand-primary'
                    }`}
                >
                    <svg className={`w-5 h-5 shrink-0 ${route().current('dashboard') ? 'text-brand-primary' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span>Dashboard Utama</span>
                </Link>

                {/* Quick Search Shortcut */}
                <button
                    type="button"
                    onClick={() => setIsPaletteOpen(true)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium text-slate-500 hover:bg-brand-light hover:text-brand-primary transition min-h-[36px]"
                >
                    <div className="flex items-center gap-2.5">
                        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <span>Pencarian Cepat</span>
                    </div>
                    <kbd className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] font-semibold text-slate-400 border border-slate-200">
                        Ctrl K
                    </kbd>
                </button>

                {/* MENU KHUSUS KETUA YAYASAN (RINGKAS: REPORT, MONITORING & APPROVAL) */}
                {isLeaderOnly ? (
                    <>
                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Laporan &amp; Monitoring
                            </span>
                        </div>
                        <SubLink href={route('financial-reports.index')} active={route().current('financial-reports.*')} label="Laporan Keuangan Sekolah" />
                        <SubLink href={route('trial-classes.index')} active={route().current('trial-classes.*')} label="Pipeline Penerimaan (Trial)" />
                        <SubLink href={route('students.index')} active={route().current('students.*')} label="Buku Induk Siswa" />
                        <SubLink href={route('employees.index')} active={route().current('employees.*')} label="Data Pendidik & Pegawai" />

                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Pusat Persetujuan
                            </span>
                        </div>
                        <SubLink href={route('employee-leaves.index')} active={route().current('employee-leaves.*')} label="Persetujuan Cuti Pegawai" />
                        <SubLink href={route('student-re-registrations.index')} active={route().current('student-re-registrations.*')} label="Dispensasi Daftar Ulang" />
                        <SubLink href={route('student-branch-transfers.index')} active={route().current('student-branch-transfers.*')} label="Mutasi Cabang Siswa" />

                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Tata Kelola
                            </span>
                        </div>
                        <SubLink href={route('audit-logs.index')} active={route().current('audit-logs.*')} label="Log Aktivitas Sistem" />
                    </>
                ) : isKepalaTuOnly ? (
                    <>
                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Finance &amp; Kas
                            </span>
                        </div>
                        <SubLink href={route('billing.index')} active={route().current('billing.*')} label="Tagihan & Pembayaran" />
                        <SubLink href={route('cash-book.index')} active={route().current('cash-book.*')} label="Buku Kas Umum" />
                        <SubLink href={route('budget-reconciliation.index')} active={route().current('budget-reconciliation.*')} label="Anggaran & Rekonsiliasi" />
                        <SubLink href={route('financial-reports.index')} active={route().current('financial-reports.*')} label="Laporan Keuangan" />

                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Siswa &amp; PPDB
                            </span>
                        </div>
                        <SubLink href={route('students.index')} active={route().current('students.*')} label="Buku Induk Siswa" />
                        <SubLink href={route('trial-classes.index')} active={route().current('trial-classes.*')} label="Trial Class & Minat Ortu" />
                        <SubLink href={route('student-re-registrations.index')} active={route().current('student-re-registrations.*')} label="Daftar Ulang & Kenaikan" />
                        <SubLink href={route('student-branch-transfers.index')} active={route().current('student-branch-transfers.*')} label="Mutasi Cabang Siswa" />

                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                SDM (Kepegawaian)
                            </span>
                        </div>
                        <SubLink href={route('employees.index')} active={route().current('employees.*')} label="Data Pendidik & Pegawai" />
                        <SubLink href={route('employee-attendances.index')} active={route().current('employee-attendances.*')} label="Presensi Pegawai" />
                        <SubLink href={route('employee-leaves.index')} active={route().current('employee-leaves.*')} label="Cuti & Izin Pegawai" />
                        <SubLink href={route('payroll.index')} active={route().current('payroll.*')} label="Penggajian & Slip Gaji" />
                        <SubLink href={route('users.index')} active={route().current('users.*')} label="Manajemen Akun & Role" />

                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Akademik &amp; Sarpras
                            </span>
                        </div>
                        <SubLink href={route('learning-preparation.index')} active={route().current('learning-preparation.*')} label="Persiapan Pembelajaran" />
                        <SubLink href={route('academic.index')} active={route().current('academic.*')} label="Struktur Akademik & Rombel" />
                        <SubLink href={route('schedules.index')} active={route().current('schedules.*')} label="Jadwal Pelajaran" />
                        <SubLink href={route('exam-schedules.index')} active={route().current('exam-schedules.*')} label="Jadwal Ujian" />
                        <SubLink href={route('curriculum.index')} active={route().current('curriculum.*') || route().current('subjects.*')} label="Kurikulum & Mapel" />
                        <SubLink href={route('learning-materials.index')} active={route().current('learning-materials.*')} label="Materi Ajar & LKPD" />
                        <SubLink href={route('extracurriculars.index')} active={route().current('extracurriculars.*')} label="Ekstrakurikuler & Lifeskill" />
                        <SubLink href={route('rooms.index')} active={route().current('rooms.*')} label="Ruang Kelas" />

                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Persuratan &amp; Orang Tua
                            </span>
                        </div>
                        <SubLink href={route('letters.index')} active={route().current('letters.*')} label="Persuratan (Masuk & Keluar)" />
                        <SubLink href={route('student-leaves.index')} active={route().current('student-leaves.*')} label="Perizinan Siswa (Ortu)" />
                        <SubLink href={route('surveys.index')} active={route().current('surveys.*')} label="Survei & Kotak Aspirasi" />
                        <SubLink href={route('audit-logs.index')} active={route().current('audit-logs.*')} label="Audit Trail & Kepatuhan" />
                    </>
                ) : (
                <>
                {/* Separator & Modul: AKADEMIK & SDM */}
                {(canSeeAcademic || canSeeStaff) && (
                    <>
                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Akademik & SDM
                            </span>
                        </div>

                        {/* 2. Modul Akademik Group */}
                        {canSeeAcademic && (
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setAcademicOpen(!academicOpen)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition ${
                                        route().current('academic.*') || route().current('curriculum.*') || route().current('subjects.*') || route().current('rooms.*') || route().current('inventories.*') || route().current('student-re-registrations.*')
                                            ? 'bg-brand-light text-brand-primary font-semibold'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                        <span>Master Akademik</span>
                                    </div>
                                    <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${academicOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                                {academicOpen && (
                                    <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1">
                                        <SubLink href={route('academic.index')} active={route().current('academic.*')} label="Struktur Akademik & Rombel" />
                                        {canAny(user, ['re_registration.view', 're_registration.manage']) && (
                                            <SubLink href={route('student-re-registrations.index')} active={route().current('student-re-registrations.*')} label="Daftar Ulang & Kenaikan" />
                                        )}
                                        <SubLink href={route('curriculum.index')} active={route().current('curriculum.*') || route().current('subjects.*')} label="Mata Pelajaran & Kurikulum" />
                                        {canAny(user, ['students.view', 'students.manage', 'attendance.manage', 'grades.manage']) && (
                                            <SubLink href={route('extracurriculars.index')} active={route().current('extracurriculars.*')} label="Ekstrakurikuler & Lifeskill" />
                                        )}
                                        {canAny(user, ['rooms.view', 'rooms.manage']) && (
                                            <>
                                                <SubLink href={route('rooms.index')} active={route().current('rooms.*')} label="Ruang Kelas & Fasilitas" />
                                                <SubLink href={route('inventories.index')} active={route().current('inventories.*')} label="Inventaris & Sarpras" />
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* 3. Modul Kepegawaian Group */}
                        {canSeeStaff && (
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setEmployeeOpen(!employeeOpen)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition ${
                                        route().current('employees.*') || route().current('employee-attendances.*') || route().current('employee-leaves.*') || route().current('schedules.*')
                                            ? 'bg-brand-light text-brand-primary font-semibold'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                        <span>Kepegawaian (SDM)</span>
                                    </div>
                                    <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${employeeOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                                {employeeOpen && (
                                    <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1">
                                        {canAny(user, ['staff.view', 'staff.manage']) && (
                                            <SubLink href={route('employees.index')} active={route().current('employees.*')} label="Data Pendidik & Pegawai" />
                                        )}
                                        {canAny(user, ['staff.attendance', 'staff.manage']) && (
                                            <SubLink href={route('employee-attendances.index')} active={route().current('employee-attendances.*')} label="Presensi Guru & Staf" />
                                        )}
                                        {canAny(user, ['staff.attendance', 'staff.manage']) && (
                                            <SubLink href={route('employee-leaves.index')} active={route().current('employee-leaves.*')} label="Pengajuan Cuti Pegawai" />
                                        )}
                                        {canAny(user, ['schedules.view', 'schedules.manage']) && (
                                            <>
                                                <SubLink href={route('schedules.index')} active={route().current('schedules.*')} label="Jadwal Pelajaran / KBM" />
                                                <SubLink href={route('exam-schedules.index')} active={route().current('exam-schedules.*')} label="Jadwal Ujian" />
                                            </>
                                        )}
                                        <SubLink href={route('operational-hub.index')} active={route().current('operational-hub.*')} label="Kalender, Medis & Operasional" />
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}

                {/* Separator & Modul: KESISWAAN & ADMISI */}
                {(canSeeAdmissions || canSeeStudents) && (
                    <>
                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Kesiswaan & PPDB
                            </span>
                        </div>

                        {/* 4. Modul Pendaftaran & PPDB Group */}
                        {canSeeAdmissions && (
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setAdmissionOpen(!admissionOpen)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition ${
                                        route().current('admissions.*') || route().current('candidates.*') || route().current('trial-classes.*') || route().current('admission-fee-components.*')
                                            ? 'bg-brand-light text-brand-primary font-semibold'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                        </svg>
                                        <span>Pendaftaran (PPDB)</span>
                                    </div>
                                    <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${admissionOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                                {admissionOpen && (
                                    <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1">
                                        <SubLink href={route('admissions.index')} active={route().current('admissions.*')} label="Jalur PPDB Sekolah" />
                                        <SubLink href={route('candidates.index')} active={route().current('candidates.*')} label="Pipeline Calon Siswa" />
                                        <SubLink href={route('trial-classes.index')} active={route().current('trial-classes.*')} label="Trial Class & Observasi" />
                                        {canAny(user, ['fees.manage', 'admissions.manage']) && (
                                            <SubLink href={route('admission-fee-components.index')} active={route().current('admission-fee-components.*')} label="Komponen Biaya Masuk" />
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* 5. Modul Kesiswaan Group */}
                        {canSeeStudents && (
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setStudentOpen(!studentOpen)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition ${
                                        route().current('students.*') || route().current('student-cards.*') || route().current('student-branch-transfers.*') || route().current('student-attendances.*') || route().current('teaching-journals.*') || route().current('student-leaves.*') || route().current('gradebook.*') || route().current('report-cards.*') || route().current('counseling.*')
                                            ? 'bg-brand-light text-brand-primary font-semibold'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                        </svg>
                                        <span>Kesiswaan & Rapor</span>
                                    </div>
                                    <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${studentOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                                {studentOpen && (
                                    <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1">
                                        {canAny(user, ['students.view', 'students.manage']) && (
                                            <>
                                                <SubLink href={route('students.index')} active={route().current('students.index') || route().current('students.show')} label="Buku Induk Siswa" />
                                                <SubLink href={route('student-cards.index')} active={route().current('student-cards.*')} label="Kartu Pelajar Digital" />
                                                <SubLink href={route('student-branch-transfers.index')} active={route().current('student-branch-transfers.*')} label="Mutasi & Pindah Cabang" />
                                            </>
                                        )}
                                        {can(user, 'attendance.manage') && (
                                            <>
                                                <SubLink href={route('student-attendances.index')} active={route().current('student-attendances.*')} label="Presensi Siswa Harian" />
                                                <SubLink href={route('teaching-journals.index')} active={route().current('teaching-journals.*')} label="Jurnal Mengajar Guru" />
                                                <SubLink href={route('student-leaves.index')} active={route().current('student-leaves.*')} label="Izin & Cuti Siswa" />
                                            </>
                                        )}
                                        {can(user, 'grades.manage') && (
                                            <SubLink href={route('gradebook.index')} active={route().current('gradebook.*')} label="Buku Nilai (Gradebook)" />
                                        )}
                                        {can(user, 'report_cards.generate') && (
                                            <SubLink href={route('report-cards.index')} active={route().current('report-cards.*')} label="Cetak Rapor Digital" />
                                        )}
                                        {can(user, 'counseling.manage') && (
                                            <SubLink href={route('counseling.index')} active={route().current('counseling.*')} label="Bimbingan Konseling (BK)" />
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}

                {/* Separator & Modul: E-LEARNING (LMS) */}
                {canSeeLms && (
                    <>
                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                E-Learning & LMS
                            </span>
                        </div>

                        {/* 6. Modul LMS Group */}
                        <div>
                            <button
                                type="button"
                                onClick={() => setLmsOpen(!lmsOpen)}
                                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition ${
                                    route().current('learning-materials.*') || route().current('assignments.*') || route().current('cbt.*') || route().current('courses.*') || route().current('ieps.*') || route().current('portfolios.*') || route().current('mentoring.*')
                                        ? 'bg-brand-light text-brand-primary font-semibold'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                    </svg>
                                    <span>Ruang Belajar LMS</span>
                                </div>
                                <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${lmsOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                            {lmsOpen && (
                                <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1">
                                    {(canAny(user, ['lms.materials.view', 'lms.materials.manage']) || isStudent) && (
                                        <SubLink href={route('learning-materials.index')} active={route().current('learning-materials.*')} label="Materi Pembelajaran" />
                                    )}
                                    {(canAny(user, ['lms.assignments.manage', 'lms.assignments.grade']) || isStudent) && (
                                        <SubLink href={route('assignments.index')} active={route().current('assignments.*')} label="Tugas & PR Siswa" />
                                    )}
                                    {(canAny(user, ['lms.assignments.manage', 'lms.assignments.grade', 'grades.manage']) || isStudent) && (
                                        <SubLink href={route('cbt.index')} active={route().current('cbt.*')} label="Ujian Digital CBT" />
                                    )}
                                    {(can(user, 'lms.self_paced.manage') || isStudent) && (
                                        <SubLink href={route('courses.index')} active={route().current('courses.*')} label="Kursus Mandiri (Self-Paced)" />
                                    )}
                                    {(can(user, 'lms.iep.manage') || isStudent) && (
                                        <SubLink href={route('ieps.index')} active={route().current('ieps.*')} label="Target Belajar IEP" />
                                    )}
                                    <SubLink href={route('one-unit-data.index')} active={route().current('one-unit-data.*')} label="Satu Unit Data (HS)" />
                                    {(can(user, 'lms.portfolio.manage') || isStudent) && (
                                        <SubLink href={route('portfolios.index')} active={route().current('portfolios.*')} label="Portofolio Karya Siswa" />
                                    )}
                                    {(can(user, 'lms.mentoring.manage') || isStudent || isTeacher) && (
                                        <SubLink href={route('mentoring.index')} active={route().current('mentoring.*')} label="Sesi Mentoring / Bimbingan" />
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Separator & Modul: KEUANGAN, TATA USAHA & PORTAL */}
                {(canSeeFinance || canSeeLetters || canSeeParentPortal) && (
                    <>
                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Keuangan & Layanan
                            </span>
                        </div>

                        {/* 7. Modul Keuangan & Billing Group */}
                        {canSeeFinance && (
                            <div>
                                <button
                                    type="button"
                                    onClick={() => setFinanceOpen(!financeOpen)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition ${
                                        route().current('billing.*') || route().current('cash-book.*') || route().current('budget-reconciliation.*') || route().current('financial-reports.*') || route().current('payroll.*') || route().current('finance.settings.*')
                                            ? 'bg-brand-light text-brand-primary font-semibold'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>Keuangan & SPP</span>
                                    </div>
                                    <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${financeOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                                {financeOpen && (
                                    <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1">
                                        <SubLink href={route('billing.index')} active={route().current('billing.*')} label="Pembayaran dan Penagihan" />
                                        <SubLink href={route('cash-book.index')} active={route().current('cash-book.*')} label="Buku Kas dan Jurnal Transaksi" />
                                        <SubLink href={route('financial-reports.index')} active={route().current('financial-reports.*')} label="Laporan Keuangan" />
                                        <SubLink href={route('budget-reconciliation.index')} active={route().current('budget-reconciliation.*')} label="Pagu Anggaran & Rekonsiliasi" />
                                        <SubLink href={route('finance.settings.index')} active={route().current('finance.settings.*')} label="Pengaturan Keuangan" />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* 8. Persuratan & Tata Usaha */}
                        {canSeeLetters && (
                            <Link
                                href={route('letters.index')}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                                    route().current('letters.*')
                                        ? 'bg-brand-light text-brand-primary font-semibold shadow-2xs'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-brand-primary'
                                }`}
                            >
                                <svg className={`w-5 h-5 shrink-0 ${route().current('letters.*') ? 'text-brand-primary' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <span>Persuratan & E-Surat</span>
                            </Link>
                        )}

                        {/* 9. Portal Orang Tua */}
                        {canSeeParentPortal && (
                            <Link
                                href={route('parent-portal.index')}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition ${
                                    route().current('parent-portal.*')
                                        ? 'bg-brand-light text-brand-primary font-semibold shadow-2xs'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-brand-primary'
                                }`}
                            >
                                <svg className={`w-5 h-5 shrink-0 ${route().current('parent-portal.*') ? 'text-brand-primary' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                                <span>Portal Orang Tua / Wali</span>
                            </Link>
                        )}
                    </>
                )}

                {/* Separator & Modul: SISTEM & PENGATURAN */}
                {canSeeSystem && (
                    <>
                        <div className="pt-3 pb-1 px-3">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Sistem & Pengaturan
                            </span>
                        </div>

                        {/* 10. Modul Pengaturan Group */}
                        <div>
                            <button
                                type="button"
                                onClick={() => setSystemOpen(!systemOpen)}
                                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition ${
                                    route().current('settings.*') || route().current('users.*') || route().current('roles.*') || route().current('audit-logs.*') || route().current('backups.*') || route().current('surveys.*') || route().current('whatsapp-gateway.*')
                                        ? 'bg-brand-light text-brand-primary font-semibold'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    </svg>
                                    <span>Pengaturan Sistem</span>
                                </div>
                                <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${systemOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                            {systemOpen && (
                                <div className="mt-1 ml-4 pl-3 border-l-2 border-slate-100 space-y-1">
                                    {can(user, 'settings.manage') && (
                                        <>
                                            <SubLink href={route('settings.index')} active={route().current('settings.index')} label="Konfigurasi Profil Sekolah" />
                                            <SubLink href={route('settings.index', { tab: 'templates' })} active={false} label="Template Desain (CMS)" />
                                            <SubLink href={route('settings.branches.index')} active={route().current('settings.branches.*')} label="Manajemen Cabang Sekolah" />
                                            <SubLink href={route('cms.sliders.index')} active={route().current('cms.sliders.*')} label="Slider Beranda CMS" />
                                        </>
                                    )}
                                    {can(user, 'users.manage') && (
                                        <SubLink href={route('users.index')} active={route().current('users.*')} label="Manajemen Pengguna" />
                                    )}
                                    {can(user, 'roles.manage') && (
                                        <SubLink href={route('roles.index')} active={route().current('roles.*')} label="Peran & Hak Akses (RBAC)" />
                                    )}
                                    <SubLink href={route('surveys.index')} active={route().current('surveys.*')} label="Survei & Kotak Aspirasi" />
                        <SubLink href={route('audit-logs.index')} active={route().current('audit-logs.*')} label="Audit Trail & Kepatuhan" />
                                    <SubLink href={route('whatsapp-gateway.index')} active={route().current('whatsapp-gateway.*')} label="WhatsApp Gateway Notifikasi" />
                                    {can(user, 'audit_logs.view') && (
                                        <SubLink href={route('audit-logs.index')} active={route().current('audit-logs.*')} label="Log Aktivitas Sistem" />
                                    )}
                                    {can(user, 'backups.manage') && (
                                        <SubLink href={route('backups.index')} active={route().current('backups.*')} label="Cadangan Database (SQL)" />
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                )}
                </>
                )}
            </nav>

            {/* Footer Sidebar: User Profile & Versi */}
            <div className="p-3 border-t border-line-subtle shrink-0 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-medium">Sistem Sekolah Terpadu</span>
                <span className="text-[10px] font-bold text-brand-primary">v2.0 Modern</span>
            </div>
        </div>
    );
});

export default function AuthenticatedLayout({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { auth, systemSettings, activeTemplate } = usePage<PageProps>().props;
    const user = auth.user;
    const schoolName = systemSettings?.school_name || 'Sekolah Terpadu';
    const headerTitle = systemSettings?.app_header_title?.trim() || schoolName;
    const headerSubtitle = systemSettings?.app_header_subtitle?.trim() || 'SIS & LMS Terpadu';
    const schoolLogoUrl = systemSettings?.school_logo_url;

    // Dynamic Stylesheet Injector & Body Class Scoping: Hanya memuat file CSS milik 1 template tambahan yang sedang aktif
    useEffect(() => {
        const linkId = 'cms-active-template-css';
        const existingLink = document.getElementById(linkId) as HTMLLinkElement | null;

        if (activeTemplate?.css_url) {
            if (existingLink) {
                if (existingLink.getAttribute('href') !== activeTemplate.css_url) {
                    existingLink.setAttribute('href', activeTemplate.css_url);
                }
            } else {
                const link = document.createElement('link');
                link.id = linkId;
                link.rel = 'stylesheet';
                link.href = activeTemplate.css_url;
                document.head.appendChild(link);
            }
        } else if (existingLink) {
            existingLink.remove();
        }

        const slug = activeTemplate?.slug || 'modern';
        document.body.classList.forEach((cls) => {
            if (cls.startsWith('theme-')) {
                document.body.classList.remove(cls);
            }
        });
        document.body.classList.add(`theme-${slug}`);
    }, [activeTemplate?.css_url, activeTemplate?.slug]);

    // State Sidebar Drawer di Mobile
    const [mobileOpen, setMobileOpen] = useState(false);

    // State Command Palette
    const [isPaletteOpen, setIsPaletteOpen] = useState(false);

    // State Accordion Menu Groups dengan Auto-Active
    const isAcademicActive =
        route().current('academic.*') ||
        route().current('curriculum.*') ||
        route().current('subjects.*') ||
        route().current('rooms.*') ||
        route().current('inventories.*') ||
        route().current('student-re-registrations.*');

    const isEmployeeActive =
        route().current('employees.*') ||
        route().current('employee-attendances.*') ||
        route().current('employee-leaves.*') ||
        route().current('schedules.*');

    const isAdmissionActive =
        route().current('admissions.*') ||
        route().current('candidates.*') ||
        route().current('trial-classes.*') ||
        route().current('admission-fee-components.*');

    const isStudentActive =
        route().current('students.*') ||
        route().current('student-cards.*') ||
        route().current('student-branch-transfers.*') ||
        route().current('student-attendances.*') ||
        route().current('teaching-journals.*') ||
        route().current('student-leaves.*') ||
        route().current('gradebook.*') ||
        route().current('report-cards.*') ||
        route().current('counseling.*');

    const isLmsActive =
        route().current('learning-materials.*') ||
        route().current('assignments.*') ||
        route().current('cbt.*') ||
        route().current('courses.*') ||
        route().current('ieps.*') ||
        route().current('portfolios.*') ||
        route().current('mentoring.*');

    const isFinanceActive =
        route().current('billing.*') ||
        route().current('cash-book.*') ||
        route().current('budget-reconciliation.*') ||
        route().current('financial-reports.*') ||
        route().current('payroll.*') ||
        route().current('finance.settings.*');

    const isSystemActive =
        route().current('settings.*') ||
        route().current('users.*') ||
        route().current('roles.*') ||
        route().current('audit-logs.*') ||
        route().current('backups.*') ||
        route().current('surveys.*') ||
        route().current('whatsapp-gateway.*');

    const [academicOpen, setAcademicOpen] = useState(isAcademicActive);
    const [employeeOpen, setEmployeeOpen] = useState(isEmployeeActive);
    const [admissionOpen, setAdmissionOpen] = useState(isAdmissionActive);
    const [studentOpen, setStudentOpen] = useState(isStudentActive);
    const [lmsOpen, setLmsOpen] = useState(isLmsActive);
    const [financeOpen, setFinanceOpen] = useState(isFinanceActive);
    const [systemOpen, setSystemOpen] = useState(isSystemActive);

    // Auto expand accordion jika navigasi berpindah
    useEffect(() => {
        if (isAcademicActive) setAcademicOpen(true);
        if (isEmployeeActive) setEmployeeOpen(true);
        if (isAdmissionActive) setAdmissionOpen(true);
        if (isStudentActive) setStudentOpen(true);
        if (isLmsActive) setLmsOpen(true);
        if (isFinanceActive) setFinanceOpen(true);
        if (isSystemActive) setSystemOpen(true);
    }, [
        isAcademicActive,
        isEmployeeActive,
        isAdmissionActive,
        isStudentActive,
        isLmsActive,
        isFinanceActive,
        isSystemActive,
    ]);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024) {
                setMobileOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Breadcrumb Title Helper
    const getPageTitle = () => {
        if (route().current('dashboard')) return 'Dasbor Utama';
        if (route().current('students.*')) return 'Buku Induk Siswa';
        if (route().current('student-attendances.*')) return 'Presensi Siswa';
        if (route().current('gradebook.*')) return 'Buku Nilai (Gradebook)';
        if (route().current('learning-materials.*')) return 'Materi Belajar LMS';
        if (route().current('assignments.*')) return 'Tugas & PR';
        if (route().current('cbt.*')) return 'Ujian CBT';
        if (route().current('academic.*')) return 'Master Akademik';
        if (route().current('curriculum.*')) return 'Kurikulum & Mapel';
        if (route().current('admissions.*')) return 'PPDB Sekolah';
        if (route().current('trial-classes.*')) return 'Trial Class';
        if (route().current('candidates.*')) return 'Calon Siswa';
        if (route().current('billing.*')) return 'Keuangan & SPP';
        if (route().current('cash-book.*')) return 'Buku Kas';
        if (route().current('payroll.*')) return 'Penggajian Pegawai';
        if (route().current('employees.*')) return 'Direktori Pegawai';
        if (route().current('employee-attendances.*')) return 'Presensi Pegawai';
        if (route().current('letters.*')) return 'Persuratan Sekolah';
        if (route().current('settings.*')) return 'Pengaturan CMS';
        if (route().current('users.*')) return 'Manajemen Pengguna';
        if (route().current('roles.*')) return 'Peran & Hak Akses';
        if (route().current('profile.edit')) return 'Profil Pengguna';
        return 'Ruang Kerja';
    };

    const sidebarProps: SidebarContentProps = {
        user,
        schoolName,
        headerTitle,
        headerSubtitle,
        schoolLogoUrl,
        setMobileOpen,
        setIsPaletteOpen,
        academicOpen,
        setAcademicOpen,
        employeeOpen,
        setEmployeeOpen,
        admissionOpen,
        setAdmissionOpen,
        studentOpen,
        setStudentOpen,
        lmsOpen,
        setLmsOpen,
        financeOpen,
        setFinanceOpen,
        systemOpen,
        setSystemOpen,
    };

    const layoutShell = activeTemplate?.layout_shell || 'sidebar-left';

    if (layoutShell === 'dual-topbar-widescreen') {
        return (
            <Suspense fallback={<div className="min-h-screen bg-[#C7CDD4]" />}>
                <LazyFm27Layout header={header}>{children}</LazyFm27Layout>
            </Suspense>
        );
    }

    if (layoutShell === 'custom-html-shell') {
        return (
            <Suspense fallback={<div className="min-h-screen bg-slate-100" />}>
                <LazyCustomHtmlShellLayout header={header}>{children}</LazyCustomHtmlShellLayout>
            </Suspense>
        );
    }

    return (
        <div className="min-h-screen bg-canvas-bg flex font-sans">
            {/* 1. Desktop Fixed Sidebar */}
            <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-40 border-r border-line-subtle bg-white">
                <SidebarContent {...sidebarProps} />
            </aside>

            {/* 2. Mobile Off-Canvas Drawer (Slide-Over) */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out">
                        <SidebarContent {...sidebarProps} />
                    </div>
                </div>
            )}

            {/* 3. Main Content Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                {/* Topbar Header */}
                <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-line-subtle bg-white/95 px-4 sm:px-6 lg:px-8 backdrop-blur-md shadow-2xs">
                    {/* Sisi Kiri Topbar */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="p-2.5 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-slate-600 rounded-xl hover:bg-brand-light hover:text-brand-primary lg:hidden focus:outline-hidden"
                            title="Buka Navigasi"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>

                        {/* Breadcrumbs Pintar */}
                        <nav className="flex items-center gap-1.5 text-xs text-ink-muted">
                            <Link href={route('dashboard')} className="hover:text-brand-primary transition">
                                Beranda
                            </Link>
                            {!route().current('dashboard') && (
                                <>
                                    <span className="text-slate-300">/</span>
                                    <span className="font-semibold text-ink-main truncate max-w-[180px] sm:max-w-xs">
                                        {getPageTitle()}
                                    </span>
                                </>
                            )}
                        </nav>
                    </div>

                    {/* Sisi Kanan Topbar */}
                    <div className="flex items-center gap-2.5">
                        {/* Command Palette Trigger Button */}
                        <button
                            type="button"
                            onClick={() => setIsPaletteOpen(true)}
                            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 text-xs text-slate-500 bg-slate-100/80 hover:bg-brand-light hover:text-brand-primary rounded-xl border border-line-subtle transition min-h-[38px]"
                            title="Pencarian Cepat (Ctrl + K)"
                        >
                            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <span className="hidden md:inline">Cari menu atau fitur...</span>
                            <span className="md:hidden">Cari...</span>
                            <kbd className="ml-1 rounded bg-white px-1.5 py-0.2 text-[10px] font-semibold text-slate-400 border border-slate-200 shadow-2xs">
                                Ctrl K
                            </kbd>
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsPaletteOpen(true)}
                            className="sm:hidden p-2 text-slate-500 hover:text-brand-primary rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center"
                            title="Cari Cepat"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </button>

                        {/* User Account Dropdown */}
                        <Dropdown>
                            <Dropdown.Trigger>
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-2 p-1.5 min-h-[44px] text-xs font-medium text-slate-700 hover:text-brand-primary focus:outline-hidden rounded-xl hover:bg-slate-50 transition"
                                >
                                    <div className="w-8 h-8 rounded-xl bg-brand-light text-brand-primary border border-brand-sky flex items-center justify-center font-bold text-xs">
                                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <span className="hidden md:inline-block font-semibold text-slate-800">
                                        {user?.name}
                                    </span>
                                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                            </Dropdown.Trigger>

                            <Dropdown.Content width="48">
                                <div className="px-4 py-2 border-b border-line-subtle">
                                    <div className="font-semibold text-xs text-ink-main truncate">
                                        {user?.name}
                                    </div>
                                    <div className="text-[11px] text-ink-muted truncate">
                                        {user?.email}
                                    </div>
                                </div>
                                <Dropdown.Link href={route('profile.edit')}>
                                    Profil Pengguna
                                </Dropdown.Link>
                                {can(user, 'settings.manage') && (
                                    <Dropdown.Link href={route('settings.index')}>
                                        Pengaturan Aplikasi
                                    </Dropdown.Link>
                                )}
                                {can(user, 'audit_logs.view') && (
                                    <Dropdown.Link href={route('audit-logs.index')}>
                                        Log Aktivitas
                                    </Dropdown.Link>
                                )}
                                <div className="border-t border-line-subtle" />
                                <Dropdown.Link
                                    method="post"
                                    href={route('logout')}
                                    as="button"
                                    className="text-rose-600 hover:bg-rose-50"
                                >
                                    Keluar (Log Out)
                                </Dropdown.Link>
                            </Dropdown.Content>
                        </Dropdown>
                    </div>
                </header>

                {/* Sub-header jika halaman menyediakan prop header */}
                {header && (
                    <div className="bg-white border-b border-line-subtle shadow-2xs">
                        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </div>
                )}

                {/* Main Body Pages */}
                <main className="flex-1 w-full pb-20 lg:pb-8">
                    {children}
                </main>
            </div>

            {/* 4. Mobile Bottom Navigation Bar (Fixed on mobile) */}
            <MobileBottomNav user={user} setMobileOpen={setMobileOpen} />

            {/* 5. Global Command Palette Modal (Ctrl + K) */}
            <CommandPalette
                isOpen={isPaletteOpen}
                setIsOpen={setIsPaletteOpen}
                user={user}
            />
        </div>
    );
}

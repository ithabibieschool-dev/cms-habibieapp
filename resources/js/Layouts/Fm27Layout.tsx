import CommandPalette from '@/Components/CommandPalette';
import Dropdown from '@/Components/Dropdown';
import { PageProps } from '@/types';
import { can, canAny, hasRole } from '@/Utils/authorization';
import { Link, router, usePage } from '@inertiajs/react';
import React, { PropsWithChildren, ReactNode, useEffect, useMemo, useState } from 'react';

interface Fm27LayoutProps {
    header?: ReactNode;
}

interface SubNavItem {
    label: string;
    href: string;
    activeMatch: string[];
    queryTab?: string;
    show: boolean;
}

interface MainCategory {
    key: 'portal' | 'crm' | 'academic' | 'students' | 'lms' | 'finance' | 'system';
    label: string;
    badge: string;
    show: boolean;
    items: SubNavItem[];
}

export default function Fm27Layout({
    header,
    children,
}: PropsWithChildren<Fm27LayoutProps>) {
    const { auth, systemSettings } = usePage<PageProps>().props;
    const user = auth?.user;

    const schoolName = systemSettings?.school_name || 'Habibie School';
    const headerTitle = systemSettings?.app_header_title?.trim() || schoolName;
    const schoolLogoUrl = systemSettings?.school_logo_url || null;

    const [isPaletteOpen, setIsPaletteOpen] = useState(false);
    const [currentTime, setCurrentTime] = useState<string>('14:00');

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            const hh = String(now.getHours()).padStart(2, '0');
            const mm = String(now.getMinutes()).padStart(2, '0');
            setCurrentTime(`${hh}:${mm}`);
        };
        updateClock();
        const timer = setInterval(updateClock, 30000);
        return () => clearInterval(timer);
    }, []);

    const formattedFmDate = useMemo(() => {
        const now = new Date();
        const days = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
        const d = String(now.getDate()).padStart(2, '0');
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const y = now.getFullYear();
        return `${days[now.getDay()]} ${d}/${m}/${y}`;
    }, []);

    const isStudent = hasRole(user, 'Siswa');
    const isParent = hasRole(user, 'Orang Tua');
    const isTeacher = hasRole(user, 'Guru');
    const isLeaderOnly = hasRole(user, 'Leader') && !hasRole(user, 'Superadmin') && !hasRole(user, 'Admin');
    const isKepalaTuOnly = hasRole(user, 'Kepala TU') && !hasRole(user, 'Superadmin') && !hasRole(user, 'Admin') && !isLeaderOnly;

    const categories: MainCategory[] = useMemo(() => {
        if (isLeaderOnly) {
            return [
                {
                    key: 'portal',
                    label: 'DASBOR',
                    badge: 'Eksekutif',
                    show: true,
                    items: [
                        {
                            label: 'Overview Dasbor',
                            href: route('dashboard'),
                            activeMatch: ['dashboard'],
                            show: true,
                        },
                        {
                            label: 'Profil Pengguna',
                            href: route('profile.edit'),
                            activeMatch: ['profile.*'],
                            show: true,
                        },
                    ],
                },
                {
                    key: 'finance',
                    label: 'LAPORAN',
                    badge: 'Monitoring',
                    show: true,
                    items: [
                        {
                            label: 'Laporan Keuangan Sekolah',
                            href: route('financial-reports.index'),
                            activeMatch: ['financial-reports.*'],
                            show: true,
                        },
                        {
                            label: 'Pipeline Penerimaan (Trial)',
                            href: route('trial-classes.index'),
                            activeMatch: ['trial-classes.*'],
                            show: true,
                        },
                        {
                            label: 'Buku Induk Siswa',
                            href: route('students.index'),
                            activeMatch: ['students.*'],
                            show: true,
                        },
                        {
                            label: 'Data Pendidik & Pegawai',
                            href: route('employees.index'),
                            activeMatch: ['employees.*'],
                            show: true,
                        },
                    ],
                },
                {
                    key: 'academic',
                    label: 'APPROVAL',
                    badge: 'Persetujuan',
                    show: true,
                    items: [
                        {
                            label: 'Persetujuan Cuti Pegawai',
                            href: route('employee-leaves.index'),
                            activeMatch: ['employee-leaves.*'],
                            show: true,
                        },
                        {
                            label: 'Dispensasi Daftar Ulang',
                            href: route('student-re-registrations.index'),
                            activeMatch: ['student-re-registrations.*'],
                            show: true,
                        },
                        {
                            label: 'Mutasi Cabang Siswa',
                            href: route('student-branch-transfers.index'),
                            activeMatch: ['student-branch-transfers.*'],
                            show: true,
                        },
                    ],
                },
                {
                    key: 'system',
                    label: 'AUDIT',
                    badge: 'Tata Kelola',
                    show: true,
                    items: [
                        {
                            label: 'Log Aktivitas Sistem',
                            href: route('audit-logs.index'),
                            activeMatch: ['audit-logs.*'],
                            show: true,
                        },
                    ],
                },
            ];
        }

        if (isKepalaTuOnly) {
            return [
                {
                    key: 'portal',
                    label: 'DASBOR',
                    badge: 'Kepala TU',
                    show: true,
                    items: [
                        { label: 'Overview Dasbor', href: route('dashboard'), activeMatch: ['dashboard'], show: true },
                        { label: 'Profil Pengguna', href: route('profile.edit'), activeMatch: ['profile.*'], show: true },
                    ],
                },
                {
                    key: 'finance',
                    label: 'FINANCE',
                    badge: 'Keuangan',
                    show: true,
                    items: [
                        { label: 'Pembayaran dan Penagihan', href: route('billing.index'), activeMatch: ['billing.*'], show: true },
                        { label: 'Buku Kas dan Jurnal Transaksi', href: route('cash-book.index'), activeMatch: ['cash-book.*'], show: true },
                        { label: 'Laporan Keuangan', href: route('financial-reports.index'), activeMatch: ['financial-reports.*'], show: true },
                        { label: 'Pagu Anggaran & Rekonsiliasi', href: route('budget-reconciliation.index'), activeMatch: ['budget-reconciliation.*'], show: true },
                        { label: 'Pengaturan Keuangan', href: route('finance.settings.index'), activeMatch: ['finance.settings.*'], show: true },
                    ],
                },
                {
                    key: 'students',
                    label: 'SISWA & PPDB',
                    badge: 'Kesiswaan',
                    show: true,
                    items: [
                        { label: 'Buku Induk Siswa', href: route('students.index'), activeMatch: ['students.*'], show: true },
                        { label: 'Trial Class & Minat Ortu', href: route('trial-classes.index'), activeMatch: ['trial-classes.*'], show: true },
                        { label: 'Daftar Ulang & Kenaikan', href: route('student-re-registrations.index'), activeMatch: ['student-re-registrations.*'], show: true },
                        { label: 'Mutasi Cabang Siswa', href: route('student-branch-transfers.index'), activeMatch: ['student-branch-transfers.*'], show: true },
                        { label: 'Perizinan Siswa (Ortu)', href: route('student-leaves.index'), activeMatch: ['student-leaves.*'], show: true },
                    ],
                },
                {
                    key: 'academic',
                    label: 'SDM & AKADEMIK',
                    badge: 'Operasional',
                    show: true,
                    items: [
                        { label: 'Data Pendidik & Pegawai', href: route('employees.index'), activeMatch: ['employees.*'], show: true },
                        { label: 'Presensi Pegawai', href: route('employee-attendances.index'), activeMatch: ['employee-attendances.*'], show: true },
                        { label: 'Cuti & Izin Pegawai', href: route('employee-leaves.index'), activeMatch: ['employee-leaves.*'], show: true },
                        { label: 'Penggajian & Slip Gaji', href: route('payroll.index'), activeMatch: ['payroll.*'], show: true },
                        { label: 'Persiapan Pembelajaran', href: route('learning-preparation.index'), activeMatch: ['learning-preparation.*'], show: true },
                        { label: 'Struktur Akademik & Rombel', href: route('academic.index'), activeMatch: ['academic.*'], show: true },
                        { label: 'Jadwal Pelajaran', href: route('schedules.index'), activeMatch: ['schedules.*'], show: true },
                        { label: 'Kurikulum & Mapel', href: route('curriculum.index'), activeMatch: ['curriculum.*', 'subjects.*'], show: true },
                        { label: 'Materi Ajar & LKPD', href: route('learning-materials.index'), activeMatch: ['learning-materials.*'], show: true },
                        { label: 'Ekstrakurikuler & Lifeskill', href: route('extracurriculars.index'), activeMatch: ['extracurriculars.*'], show: true },
                        { label: 'Ruang Kelas', href: route('rooms.index'), activeMatch: ['rooms.*'], show: true },
                    ],
                },
                {
                    key: 'system',
                    label: 'SURAT & ORTU',
                    badge: 'Tata Usaha',
                    show: true,
                    items: [
                        { label: 'Manajemen Akun & Role', href: route('users.index'), activeMatch: ['users.*'], show: true },
                        { label: 'Persuratan (Masuk & Keluar)', href: route('letters.index'), activeMatch: ['letters.*'], show: true },
                        { label: 'Survei & Kotak Aspirasi', href: route('surveys.index'), activeMatch: ['surveys.*'], show: true },
                        { label: 'Manajemen Cabang / Unit', href: route('settings.branches.index'), activeMatch: ['settings.branches.*'], show: true },
                        { label: 'Audit Trail & Kepatuhan', href: route('audit-logs.index'), activeMatch: ['audit-logs.*'], show: true },
                    ],
                },
            ];
        }

        return [
            {
                key: 'portal',
                label: 'PORTAL',
                badge: 'Portal',
                show: true,
                items: [
                    {
                        label: 'Overview Dasbor',
                        href: route('dashboard'),
                        activeMatch: ['dashboard'],
                        show: true,
                    },
                    {
                        label: 'Portal Wali Murid',
                        href: route('parent-portal.index'),
                        activeMatch: ['parent-portal.*'],
                        show: can(user, 'parent_portal.access') || isParent,
                    },
                    {
                        label: 'Jurnal Mengajar & Suara',
                        href: route('teaching-journals.index'),
                        activeMatch: ['teaching-journals.*'],
                        show: canAny(user, ['attendance.manage', 'grades.manage']),
                    },
                    {
                        label: 'Kalender & Jadwal KBM',
                        href: route('schedules.index'),
                        activeMatch: ['schedules.*'],
                        show: canAny(user, ['schedules.view', 'schedules.manage', 'staff.manage']),
                    },
                    {
                        label: 'Kalender, Medis & Ops',
                        href: route('operational-hub.index'),
                        activeMatch: ['operational-hub.*'],
                        show: canAny(user, ['schedules.view', 'schedules.manage', 'students.view', 'rooms.view']),
                    },
                    {
                        label: 'Survei & Aspirasi',
                        href: route('surveys.index'),
                        activeMatch: ['surveys.*'],
                        show: true,
                    },
                    {
                        label: 'Profil Pengguna',
                        href: route('profile.edit'),
                        activeMatch: ['profile.*'],
                        show: true,
                    },
                ],
            },
            {
                key: 'crm',
                label: 'CRM & PPDB',
                badge: 'CRM & PPDB',
                show: canAny(user, ['admissions.view', 'admissions.manage', 'fees.manage']),
                items: [
                    {
                        label: 'Pipeline Calon Siswa',
                        href: route('candidates.index'),
                        activeMatch: ['candidates.*'],
                        show: canAny(user, ['admissions.view', 'admissions.manage']),
                    },
                    {
                        label: 'Trial Class & Observasi',
                        href: route('trial-classes.index'),
                        activeMatch: ['trial-classes.*'],
                        show: canAny(user, ['admissions.view', 'admissions.manage']),
                    },
                    {
                        label: 'Jalur PPDB Sekolah',
                        href: route('admissions.index'),
                        activeMatch: ['admissions.*'],
                        show: canAny(user, ['admissions.view', 'admissions.manage']),
                    },
                    {
                        label: 'Cabang & Lokasi Kampus',
                        href: route('settings.branches.index'),
                        activeMatch: ['settings.branches.*'],
                        show: can(user, 'settings.manage'),
                    },
                ],
            },
            {
                key: 'academic',
                label: 'AKADEMIK & SDM',
                badge: 'Akademik & SDM',
                show: canAny(user, [
                    'academic.manage',
                    're_registration.view',
                    'rooms.view',
                    'rooms.manage',
                    'staff.view',
                    'staff.manage',
                    'staff.attendance',
                    'schedules.view',
                    'schedules.manage',
                    'letters.view',
                    'letters.manage',
                ]),
                items: [
                    {
                        label: 'Struktur Akademik & Rombel',
                        href: route('academic.index'),
                        activeMatch: ['academic.*'],
                        show: can(user, 'academic.manage'),
                    },
                    {
                        label: 'Mata Pelajaran & Kurikulum',
                        href: route('curriculum.index'),
                        activeMatch: ['curriculum.*', 'subjects.*'],
                        show: can(user, 'academic.manage'),
                    },
                    {
                        label: 'Jadwal Pelajaran / KBM',
                        href: route('schedules.index'),
                        activeMatch: ['schedules.*'],
                        show: canAny(user, ['schedules.view', 'schedules.manage']),
                    },
                    {
                        label: 'Daftar Ulang & Kenaikan',
                        href: route('student-re-registrations.index'),
                        activeMatch: ['student-re-registrations.*'],
                        show: can(user, 're_registration.view'),
                    },
                    {
                        label: 'Data Pendidik & Pegawai',
                        href: route('employees.index'),
                        activeMatch: ['employees.*'],
                        show: canAny(user, ['staff.view', 'staff.manage']),
                    },
                    {
                        label: 'Presensi Guru & Staf',
                        href: route('employee-attendances.index'),
                        activeMatch: ['employee-attendances.*'],
                        show: canAny(user, ['staff.attendance', 'staff.manage']),
                    },
                    {
                        label: 'Pengajuan Cuti Pegawai',
                        href: route('employee-leaves.index'),
                        activeMatch: ['employee-leaves.*'],
                        show: canAny(user, ['staff.view', 'staff.attendance', 'staff.manage']),
                    },
                    {
                        label: 'Ruang Kelas & Fasilitas',
                        href: route('rooms.index'),
                        activeMatch: ['rooms.*'],
                        show: canAny(user, ['rooms.view', 'rooms.manage']),
                    },
                    {
                        label: 'Inventaris & Sarpras',
                        href: route('inventories.index'),
                        activeMatch: ['inventories.*'],
                        show: canAny(user, ['rooms.view', 'rooms.manage']),
                    },
                    {
                        label: 'Persuratan & E-Surat',
                        href: route('letters.index'),
                        activeMatch: ['letters.*'],
                        show: canAny(user, ['letters.view', 'letters.manage']),
                    },
                ],
            },
            {
                key: 'students',
                label: 'KESISWAAN',
                badge: 'Kesiswaan & Rapor',
                show:
                    canAny(user, [
                        'students.view',
                        'students.manage',
                        'attendance.manage',
                        'grades.manage',
                        'report_cards.generate',
                        'counseling.manage',
                    ]) || isTeacher,
                items: [
                    {
                        label: 'Buku Induk Siswa',
                        href: route('students.index'),
                        activeMatch: ['students.index', 'students.show'],
                        show: canAny(user, ['students.view', 'students.manage']),
                    },
                    {
                        label: 'Kartu Pelajar Digital',
                        href: route('student-cards.index'),
                        activeMatch: ['student-cards.*'],
                        show: canAny(user, ['students.view', 'students.manage']),
                    },
                    {
                        label: 'Mutasi & Pindah Cabang',
                        href: route('student-branch-transfers.index'),
                        activeMatch: ['student-branch-transfers.*'],
                        show: canAny(user, ['students.view', 'students.manage']),
                    },
                    {
                        label: 'Presensi Siswa Harian',
                        href: route('student-attendances.index'),
                        activeMatch: ['student-attendances.*'],
                        show: can(user, 'attendance.manage'),
                    },
                    {
                        label: 'Jurnal Mengajar Guru',
                        href: route('teaching-journals.index'),
                        activeMatch: ['teaching-journals.*'],
                        show: canAny(user, ['attendance.manage', 'grades.manage']),
                    },
                    {
                        label: 'Izin & Sakit Siswa',
                        href: route('student-leaves.index'),
                        activeMatch: ['student-leaves.*'],
                        show: canAny(user, ['students.view', 'students.manage', 'attendance.manage']),
                    },
                    {
                        label: 'Buku Nilai (Gradebook)',
                        href: route('gradebook.index'),
                        activeMatch: ['gradebook.*'],
                        show: can(user, 'grades.manage'),
                    },
                    {
                        label: 'Cetak Rapor Digital',
                        href: route('report-cards.index'),
                        activeMatch: ['report-cards.*'],
                        show: can(user, 'report_cards.generate'),
                    },
                    {
                        label: 'Bimbingan Konseling (BK)',
                        href: route('counseling.index'),
                        activeMatch: ['counseling.*'],
                        show: can(user, 'counseling.manage'),
                    },
                    {
                        label: 'Ekstrakurikuler & Klub',
                        href: route('extracurriculars.index'),
                        activeMatch: ['extracurriculars.*'],
                        show: canAny(user, ['students.view', 'students.manage', 'attendance.manage', 'grades.manage']),
                    },
                    {
                        label: 'Perpustakaan (E-Library)',
                        href: route('library.index'),
                        activeMatch: ['library.*'],
                        show: canAny(user, ['lms.materials.view', 'rooms.view', 'students.view']),
                    },
                ],
            },
            {
                key: 'lms',
                label: 'LMS & HS',
                badge: 'LMS & HS',
                show:
                    canAny(user, [
                        'lms.materials.view',
                        'lms.materials.manage',
                        'lms.assignments.manage',
                        'lms.assignments.grade',
                        'lms.self_paced.manage',
                        'lms.iep.manage',
                        'lms.portfolio.manage',
                        'lms.mentoring.manage',
                        'grades.manage',
                    ]) ||
                    isStudent ||
                    isTeacher,
                items: [
                    {
                        label: 'Materi Pembelajaran',
                        href: route('learning-materials.index'),
                        activeMatch: ['learning-materials.*'],
                        show: canAny(user, ['lms.materials.view', 'lms.materials.manage']) || isStudent || isTeacher,
                    },
                    {
                        label: 'Tugas & PR Siswa',
                        href: route('assignments.index'),
                        activeMatch: ['assignments.*'],
                        show: canAny(user, ['lms.assignments.manage', 'lms.assignments.grade']) || isStudent || isTeacher,
                    },
                    {
                        label: 'Ujian Digital CBT',
                        href: route('cbt.index'),
                        activeMatch: ['cbt.*'],
                        show: canAny(user, ['lms.assignments.manage', 'lms.assignments.grade', 'grades.manage']) || isStudent || isTeacher,
                    },
                    {
                        label: 'Kursus Mandiri (Self-Paced)',
                        href: route('courses.index'),
                        activeMatch: ['courses.*'],
                        show: can(user, 'lms.self_paced.manage') || isStudent,
                    },
                    {
                        label: 'Target Belajar IEP',
                        href: route('ieps.index'),
                        activeMatch: ['ieps.*'],
                        show: can(user, 'lms.iep.manage') || isStudent,
                    },
                    {
                        label: 'Satu Unit Data (HS)',
                        href: route('one-unit-data.index'),
                        activeMatch: ['one-unit-data.*'],
                        show: true,
                    },
                    {
                        label: 'Portofolio Karya Siswa',
                        href: route('portfolios.index'),
                        activeMatch: ['portfolios.*'],
                        show: can(user, 'lms.portfolio.manage') || isStudent,
                    },
                    {
                        label: 'Sesi Mentoring / Bimbingan',
                        href: route('mentoring.index'),
                        activeMatch: ['mentoring.*'],
                        show: can(user, 'lms.mentoring.manage') || isStudent || isTeacher,
                    },
                ],
            },
            {
                key: 'finance',
                label: 'FINANCE',
                badge: 'Finance',
                show: canAny(user, ['fees.manage', 'payments.view', 'payments.record', 'staff.view', 'staff.manage']),
                items: [
                    {
                        label: 'Pembayaran dan Penagihan',
                        href: route('billing.index'),
                        activeMatch: ['billing.*'],
                        show: canAny(user, ['payments.view', 'payments.record']),
                    },
                    {
                        label: 'Buku Kas dan Jurnal Transaksi',
                        href: route('cash-book.index'),
                        activeMatch: ['cash-book.*'],
                        show: canAny(user, ['payments.view', 'payments.record']),
                    },
                    {
                        label: 'Laporan Keuangan',
                        href: route('financial-reports.index'),
                        activeMatch: ['financial-reports.*'],
                        show: canAny(user, ['payments.view', 'payments.record']),
                    },
                    {
                        label: 'Pagu Anggaran & Rekonsiliasi',
                        href: route('budget-reconciliation.index'),
                        activeMatch: ['budget-reconciliation.*'],
                        show: canAny(user, ['payments.view', 'payments.record']),
                    },
                    {
                        label: 'Pengaturan Keuangan',
                        href: route('finance.settings.index'),
                        activeMatch: ['finance.settings.*'],
                        show: canAny(user, ['payments.view', 'payments.record', 'fees.manage']),
                    },
                ],
            },
            {
                key: 'system',
                label: 'SISTEM & CMS',
                badge: 'Sistem & CMS',
                show: canAny(user, [
                    'settings.manage',
                    'users.manage',
                    'roles.manage',
                    'audit_logs.view',
                    'backups.manage',
                ]),
                items: [
                    {
                        label: '🎨 Template Desain (CMS)',
                        href: route('settings.index', { tab: 'templates' }),
                        activeMatch: ['settings.index'],
                        queryTab: 'templates',
                        show: can(user, 'settings.manage'),
                    },
                    {
                        label: 'Konfigurasi Profil Sekolah',
                        href: route('settings.index'),
                        activeMatch: ['settings.index'],
                        queryTab: 'general',
                        show: can(user, 'settings.manage'),
                    },
                    {
                        label: 'Manajemen Cabang Sekolah',
                        href: route('settings.branches.index'),
                        activeMatch: ['settings.branches.*'],
                        show: can(user, 'settings.manage'),
                    },
                    {
                        label: 'Slider Beranda CMS',
                        href: route('cms.sliders.index'),
                        activeMatch: ['cms.sliders.*'],
                        show: can(user, 'settings.manage'),
                    },
                    {
                        label: 'Peran & Hak Akses (RBAC)',
                        href: route('roles.index'),
                        activeMatch: ['roles.*'],
                        show: can(user, 'roles.manage'),
                    },
                    {
                        label: 'Manajemen Pengguna',
                        href: route('users.index'),
                        activeMatch: ['users.*'],
                        show: can(user, 'users.manage'),
                    },
                    {
                        label: 'WhatsApp Gateway Notifikasi',
                        href: route('whatsapp-gateway.index'),
                        activeMatch: ['whatsapp-gateway.*'],
                        show: can(user, 'settings.manage'),
                    },
                    {
                        label: 'Survei & Kotak Aspirasi',
                        href: route('surveys.index'),
                        activeMatch: ['surveys.*'],
                        show: true,
                    },
                    {
                        label: 'Log Aktivitas Sistem',
                        href: route('audit-logs.index'),
                        activeMatch: ['audit-logs.*'],
                        show: can(user, 'audit_logs.view'),
                    },
                    {
                        label: 'Cadangan Database (SQL)',
                        href: route('backups.index'),
                        activeMatch: ['backups.*'],
                        show: can(user, 'backups.manage'),
                    },
                ],
            },
        ];
    }, [user, isStudent, isParent, isTeacher, isLeaderOnly, isKepalaTuOnly]);

    const visibleCategories = useMemo(
        () =>
            categories
                .filter((cat) => cat.show)
                .map((cat) => ({
                    ...cat,
                    items: cat.items.filter((item) => item.show),
                }))
                .filter((cat) => cat.items.length > 0),
        [categories]
    );

    const isItemActive = (item: SubNavItem) => {
        const routeMatches = item.activeMatch.some((pattern) => {
            try {
                return route().current(pattern);
            } catch {
                return false;
            }
        });

        if (!routeMatches) return false;

        if (item.queryTab && typeof window !== 'undefined') {
            const urlTab = new URLSearchParams(window.location.search).get('tab');
            if (item.queryTab === 'templates') {
                return urlTab === 'templates';
            }
            if (item.queryTab === 'general') {
                return urlTab !== 'templates';
            }
        }

        return true;
    };

    const detectedCategoryKey = useMemo(() => {
        for (const cat of visibleCategories) {
            for (const item of cat.items) {
                if (isItemActive(item)) {
                    return cat.key;
                }
            }
        }
        return 'portal';
    }, [visibleCategories]);

    const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>(detectedCategoryKey);
    const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
    const [mobileSubNavOpen, setMobileSubNavOpen] = useState<boolean>(false);

    useEffect(() => {
        setSelectedCategoryKey(detectedCategoryKey);
        setMobileMenuOpen(false);
        setMobileSubNavOpen(false);
    }, [detectedCategoryKey]);

    const activeCategory = useMemo(
        () => visibleCategories.find((c) => c.key === selectedCategoryKey) || visibleCategories[0],
        [visibleCategories, selectedCategoryKey]
    );

    const activeSubItem = useMemo(() => {
        return activeCategory?.items.find((item) => isItemActive(item)) || activeCategory?.items[0];
    }, [activeCategory]);

    return (
        <div className="h-screen flex flex-col overflow-hidden font-sans theme-fm27 bg-fm-bg text-fm-textDark">
            {/* ============================================================== */}
            {/* 1. TOP NAVIGATION BAR (FM27 Dark Header #14171D)               */}
            {/* ============================================================== */}
            <header className="bg-fm-topbar text-white min-h-[44px] px-2.5 py-1 flex items-center justify-between shrink-0 border-b border-black z-30">
                {/* Left Navigation Arrows, Emblem & Main ERP Menus */}
                <div className="flex items-center space-x-2 min-w-0">
                    {/* Back / Forward History Buttons (Desktop) */}
                    <div className="hidden sm:flex items-center space-x-0.5 text-gray-400">
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="p-1 rounded hover:bg-fm-topbarHover hover:text-white transition"
                            title="Halaman Sebelumnya"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <button
                            type="button"
                            onClick={() => window.history.forward()}
                            className="p-1 rounded hover:bg-fm-topbarHover hover:text-white transition"
                            title="Halaman Berikutnya"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>

                    {/* School Crest Emblem */}
                    <Link
                        href={route('dashboard')}
                        onClick={() => {
                            setSelectedCategoryKey('portal');
                            setMobileMenuOpen(false);
                        }}
                        className="flex items-center pl-0.5 pr-1 shrink-0"
                        title={headerTitle}
                    >
                        {schoolLogoUrl ? (
                            <img
                                src={schoolLogoUrl}
                                alt={headerTitle}
                                className="w-7 h-7 rounded object-contain bg-white p-0.5 border border-gray-600"
                            />
                        ) : (
                            <svg className="w-7 h-7" viewBox="0 0 36 36" fill="none">
                                <path d="M6 4H30V18C30 26.5 18 32 18 32C18 32 6 26.5 6 18V4Z" fill="#14171D" stroke="#FFFFFF" strokeWidth="1.5" />
                                <path d="M12 6H15V26L12 23V6Z" fill="#FFFFFF" />
                                <path d="M21 6H24V23L21 26V6Z" fill="#FFFFFF" />
                            </svg>
                        )}
                    </Link>

                    {/* MOBILE & TABLET (< lg): Tactical Grid Menu Trigger Button (Tanpa Menu Geser) */}
                    <button
                        type="button"
                        onClick={() => {
                            setMobileMenuOpen(!mobileMenuOpen);
                            if (!mobileMenuOpen) setMobileSubNavOpen(false);
                        }}
                        className="lg:hidden flex items-center space-x-1.5 px-2.5 py-1.5 rounded bg-white/15 hover:bg-white/25 border border-white/20 text-white text-[11px] font-extrabold tracking-wide transition"
                    >
                        <svg className="w-3.5 h-3.5 text-sky-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                        <span>{activeCategory?.label || 'MENU'}</span>
                        <svg
                            className={`w-3 h-3 transition-transform ${mobileMenuOpen ? 'rotate-180' : ''}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2.5}
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {/* DESKTOP (>= lg): MAIN MENU ITEMS (Wrapped cleanly, no horizontal scroll) */}
                    <nav className="hidden lg:flex flex-wrap items-center gap-1">
                        {visibleCategories.map((cat) => {
                            const isSelected = activeCategory?.key === cat.key;
                            return (
                                <button
                                    key={cat.key}
                                    type="button"
                                    onClick={() => {
                                        setSelectedCategoryKey(cat.key);
                                        if (cat.key === 'portal' && !route().current('dashboard')) {
                                            router.visit(route('dashboard'));
                                        }
                                    }}
                                    className={`flex items-center space-x-1 px-2.5 py-1 rounded text-[11px] tracking-wide transition whitespace-nowrap ${
                                        isSelected
                                            ? 'font-extrabold bg-white/15 text-white shadow-2xs'
                                            : 'font-bold text-gray-300 hover:bg-fm-topbarHover hover:text-white'
                                    }`}
                                >
                                    <span>{cat.label}</span>
                                    <svg className="w-2.5 h-2.5 opacity-75" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Right Controls: Search, Date/Time Box, Continue Button, User */}
                <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
                    {/* Compact Search (Triggers Command Palette on both Mobile & Desktop) */}
                    <button
                        type="button"
                        onClick={() => setIsPaletteOpen(true)}
                        className="flex items-center bg-[#232832] hover:bg-gray-700/80 border border-gray-700 rounded px-2 py-1 text-[11px] text-gray-300 transition"
                        title="Pencarian Cepat (Ctrl + K)"
                    >
                        <svg className="w-3.5 h-3.5 text-gray-400 md:mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <span className="hidden md:inline">Search...</span>
                        <kbd className="hidden md:inline ml-2 text-[9px] text-gray-400">Ctrl+K</kbd>
                    </button>

                    {/* Date & Time Block (Exact FM27 Style) */}
                    <div className="hidden sm:flex items-center space-x-1.5 pl-1 border-l border-gray-800">
                        <div className="text-right leading-none">
                            <div className="font-extrabold text-[10.5px] text-white tracking-tight">
                                {formattedFmDate}
                            </div>
                            <div className="text-[9.5px] text-gray-400 mt-0.5 truncate max-w-[90px]">
                                {headerTitle}
                            </div>
                        </div>
                        <div className="bg-[#232832] border border-gray-700 px-1.5 py-1 rounded text-[11px] font-bold text-white">
                            {currentTime}
                        </div>
                    </div>

                    {/* Blue Action Button (FM Continue / Portal Style) */}
                    <Link
                        href={route('dashboard')}
                        className="bg-[#1C64D1] hover:bg-[#1553B3] text-white px-2.5 sm:px-3 py-1.5 rounded text-[11px] font-extrabold flex items-center space-x-1 shadow transition"
                    >
                        <span>Portal</span>
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                        </svg>
                    </Link>

                    {/* User Account Dropdown */}
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className="flex items-center space-x-1.5 bg-[#232832] hover:bg-gray-700 border border-gray-700 px-2 py-1 rounded text-[11px] font-bold text-white transition"
                            >
                                <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-extrabold">
                                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                                </span>
                                <span className="hidden xl:inline max-w-[90px] truncate">{user?.name}</span>
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content width="48">
                            <div className="px-4 py-2 border-b border-gray-200">
                                <div className="font-bold text-xs text-gray-900 truncate">{user?.name}</div>
                                <div className="text-[10.5px] text-gray-500 truncate">{user?.email}</div>
                            </div>
                            <Dropdown.Link href={route('profile.edit')}>Profil Pengguna</Dropdown.Link>
                            {can(user, 'settings.manage') && (
                                <Dropdown.Link href={route('settings.index')}>Pengaturan Sekolah</Dropdown.Link>
                            )}
                            {can(user, 'settings.manage') && (
                                <Dropdown.Link href={route('settings.index', { tab: 'templates' })}>
                                    🎨 Template Desain (CMS)
                                </Dropdown.Link>
                            )}
                            <div className="border-t border-gray-200" />
                            <Dropdown.Link method="post" href={route('logout')} as="button" className="text-rose-600">
                                Keluar (Log Out)
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </div>
            </header>

            {/* ============================================================== */}
            {/* 1B. MOBILE & TABLET TACTICAL COMMAND PANEL (Grid, Tanpa Geser) */}
            {/* ============================================================== */}
            {mobileMenuOpen && (
                <div className="lg:hidden bg-[#1A1E26] text-white border-b-2 border-[#1565D8] px-2.5 py-2.5 shrink-0 z-30 shadow-lg space-y-2.5">
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
                                1. Pilih Kategori Modul Utama
                            </span>
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(false)}
                                className="text-[10.5px] font-bold text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-white/5"
                            >
                                Tutup ✕
                            </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {visibleCategories.map((cat) => {
                                const isSelected = activeCategory?.key === cat.key;
                                return (
                                    <button
                                        key={cat.key}
                                        type="button"
                                        onClick={() => {
                                            setSelectedCategoryKey(cat.key);
                                        }}
                                        className={`px-2.5 py-2 rounded text-left text-[11px] font-extrabold tracking-wide transition flex items-center justify-between border ${
                                            isSelected
                                                ? 'bg-[#1565D8] text-white border-blue-400 shadow-2xs'
                                                : 'bg-[#232832] text-gray-300 border-gray-700 hover:bg-gray-700 hover:text-white'
                                        }`}
                                    >
                                        <span className="truncate">{cat.label}</span>
                                        <span className="text-[9.5px] opacity-75 ml-1">({cat.items.length})</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Sub-Menus of Selected Category in a 2-Column Grid */}
                    <div className="pt-2 border-t border-gray-800">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-400 mb-1.5">
                            2. Halaman di Modul {activeCategory?.badge}:
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {activeCategory?.items.map((item, idx) => {
                                const active = isItemActive(item);
                                return (
                                    <Link
                                        key={idx}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`px-2.5 py-1.5 rounded text-[11px] font-bold transition truncate border ${
                                            active
                                                ? 'bg-white text-[#14171D] border-white font-extrabold'
                                                : 'bg-[#14171D] text-gray-300 border-gray-700 hover:border-gray-500 hover:text-white'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================================== */}
            {/* 2. SUB-NAVIGATION BAR (#D8DDE3 - Responsive Grid / Wrap)       */}
            {/* ============================================================== */}
            <section className="bg-fm-subnav border-b border-fm-border px-2.5 py-1 shrink-0 z-20">
                <div className="flex items-center justify-between min-h-[26px]">
                    {/* DESKTOP & TABLET (>= md): Wrapped Sub-Navigation Links (Tanpa Scroll Horizontal) */}
                    <div className="hidden md:flex flex-wrap items-center gap-x-3.5 gap-y-1">
                        <span className="font-extrabold text-[11px] text-gray-800 pr-2.5 border-r border-gray-400 shrink-0">
                            {activeCategory?.badge || 'Portal'}
                        </span>
                        {activeCategory?.items.map((item, idx) => {
                            const active = isItemActive(item);
                            return (
                                <Link
                                    key={idx}
                                    href={item.href}
                                    className={`text-[11px] py-0.5 whitespace-nowrap transition ${
                                        active
                                            ? 'font-extrabold text-blue-700 border-b-2 border-blue-700'
                                            : 'font-semibold text-gray-600 hover:text-gray-900'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* MOBILE (< md): Compact Tactical Sub-Menu Dropdown Toggle (Tanpa Menu Geser) */}
                    <div className="flex md:hidden items-center justify-between w-full">
                        <div className="flex items-center space-x-2 min-w-0">
                            <span className="font-extrabold text-[11px] text-gray-900 bg-[#C7CDD4] px-2 py-0.5 rounded border border-gray-400 shrink-0">
                                {activeCategory?.badge || 'Portal'}
                            </span>
                            <span className="text-[11px] font-extrabold text-blue-700 truncate">
                                {activeSubItem?.label || 'Overview'}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setMobileSubNavOpen(!mobileSubNavOpen);
                                if (!mobileSubNavOpen) setMobileMenuOpen(false);
                            }}
                            className="inline-flex items-center space-x-1 bg-[#E2E6EC] hover:bg-[#CBD2D9] border border-[#B5BDC6] text-gray-800 px-2 py-0.5 rounded text-[10.5px] font-extrabold shrink-0 transition"
                        >
                            <span>Sub-Menu ({activeCategory?.items.length || 0})</span>
                            <span>{mobileSubNavOpen ? '▴' : '▾'}</span>
                        </button>
                    </div>

                    {/* Right Mini Toolbar Icons (Desktop/Tablet) */}
                    <div className="hidden sm:flex items-center space-x-1.5 shrink-0 pl-2">
                        {can(user, 'settings.manage') && (
                            <Link
                                href={route('settings.index', { tab: 'templates' })}
                                className="bg-[#1565D8] hover:bg-[#104FB0] text-white text-[10px] font-bold px-2 py-0.5 rounded flex items-center space-x-1 transition shadow-2xs"
                                title="Galeri & Manajemen Template Desain (CMS)"
                            >
                                <span>🎨</span>
                                <span>Template</span>
                            </Link>
                        )}
                        {can(user, 'audit_logs.view') && (
                            <Link
                                href={route('audit-logs.index')}
                                className="bg-[#4B5563] hover:bg-gray-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center space-x-1 transition"
                                title="Log Aktivitas & Insights"
                            >
                                <span>⚡</span>
                                <span>Log</span>
                            </Link>
                        )}
                        {can(user, 'settings.manage') && (
                            <Link
                                href={route('settings.index')}
                                className="bg-[#CBD2D9] hover:bg-gray-300 text-gray-700 px-1.5 py-0.5 rounded text-[10px] font-bold transition"
                                title="Profil & Pengaturan Sekolah"
                            >
                                🏫
                            </Link>
                        )}
                        {canAny(user, ['schedules.view', 'schedules.manage']) && (
                            <Link
                                href={route('schedules.index')}
                                className="bg-[#CBD2D9] hover:bg-gray-300 text-gray-700 px-1.5 py-0.5 rounded text-[10px] font-bold transition"
                                title="Jadwal & Kalender Akademik"
                            >
                                📅
                            </Link>
                        )}
                        {can(user, 'report_cards.generate') && (
                            <Link
                                href={route('report-cards.index')}
                                className="bg-[#CBD2D9] hover:bg-gray-300 text-gray-700 px-1.5 py-0.5 rounded text-[10px] font-bold transition"
                                title="Prestasi & E-Rapor Siswa"
                            >
                                🏆
                            </Link>
                        )}
                    </div>
                </div>

                {/* MOBILE (< md) EXPANDED 2-COLUMN SUB-MENU GRID */}
                {mobileSubNavOpen && (
                    <div className="md:hidden mt-1.5 pt-1.5 border-t border-[#B8C0C9] grid grid-cols-2 gap-1.5 pb-1">
                        {activeCategory?.items.map((item, idx) => {
                            const active = isItemActive(item);
                            return (
                                <Link
                                    key={idx}
                                    href={item.href}
                                    onClick={() => setMobileSubNavOpen(false)}
                                    className={`px-2.5 py-1.5 rounded text-[11px] transition truncate border ${
                                        active
                                            ? 'bg-[#1565D8] text-white border-[#104FB0] font-extrabold shadow-2xs'
                                            : 'bg-[#F2F4F7] text-gray-800 border-[#B8C0C9] font-semibold hover:bg-white'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* ============================================================== */}
            {/* 3. MAIN WORKSPACE AREA                                         */}
            {/* ============================================================== */}
            <main className="flex-1 px-2.5 py-2 overflow-y-auto min-h-0 flex flex-col gap-2">
                {header && !route().current('dashboard') && (
                    <div className="fm-panel fm-page-header px-3 py-2 shrink-0">
                        {header}
                    </div>
                )}
                {children}
            </main>

            {/* 5. Global Command Palette Modal (Ctrl + K) */}
            <CommandPalette
                isOpen={isPaletteOpen}
                setIsOpen={setIsPaletteOpen}
                user={user}
            />
        </div>
    );
}

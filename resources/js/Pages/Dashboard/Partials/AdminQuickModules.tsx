import { can } from '@/Utils/authorization';
import { Link } from '@inertiajs/react';
import React from 'react';
import { AdminStats } from './AdminDashboardView';

interface AdminQuickModulesProps {
    user: any;
    adminData: AdminStats;
}

export default function AdminQuickModules({ user, adminData }: AdminQuickModulesProps) {
    const modules = [
        {
            title: 'Kesiswaan & Siswa',
            description: 'Buku induk siswa, biodata lengkap, mutasi & NISN aktif',
            icon: (
                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
            ),
            iconBg: 'bg-blue-50 border-blue-100',
            badge: `${adminData.total_students} Siswa Aktif`,
            badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200',
            href: route('students.index'),
            permission: 'students.view',
        },
        {
            title: 'Struktur Rombel & Kelas',
            description: 'Tahun ajaran, semester, tingkatan & pembagian rombel belajar',
            icon: (
                <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
            ),
            iconBg: 'bg-purple-50 border-purple-100',
            badge: `${adminData.total_classes} Rombel`,
            badgeStyle: 'bg-purple-50 text-purple-700 border-purple-200',
            href: route('academic.index'),
            permission: 'academic.manage',
        },
        {
            title: 'GTK & Kepegawaian',
            description: 'Direktori guru & staf, data kompetensi mengajar & NIP',
            icon: (
                <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
            iconBg: 'bg-emerald-50 border-emerald-100',
            badge: `${adminData.total_teachers + adminData.total_staff} Pegawai`,
            badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            href: route('employees.index'),
            permission: 'staff.view',
        },
        {
            title: 'Presensi Kehadiran GTK',
            description: 'Monitoring check-in/out harian & rekap presensi guru/karyawan',
            icon: (
                <svg className="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            iconBg: 'bg-teal-50 border-teal-100',
            badge: `${adminData.employee_attendance_today} Hadir Hari Ini`,
            badgeStyle: 'bg-teal-50 text-teal-700 border-teal-200',
            href: route('employee-attendances.index'),
            permission: 'staff.attendance',
        },
        {
            title: 'Jadwal & Matriks KBM',
            description: 'Penjadwalan pelajaran mingguan, alokasi ruang & kalender',
            icon: (
                <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            ),
            iconBg: 'bg-indigo-50 border-indigo-100',
            badge: 'Jadwal Pelajaran',
            badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            href: route('schedules.index'),
            permission: 'schedules.view',
        },
        {
            title: 'Penilaian & E-Rapor',
            description: 'Buku nilai, asesmen formatif-sumatif & rapor Kurikulum Merdeka',
            icon: (
                <svg className="w-5 h-5 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
            ),
            iconBg: 'bg-cyan-50 border-cyan-100',
            badge: 'Buku Nilai & Rapor',
            badgeStyle: 'bg-cyan-50 text-cyan-700 border-cyan-200',
            href: route('gradebook.index'),
            permission: 'grades.manage',
        },
        {
            title: 'Tagihan SPP & Billing',
            description: 'Penerbitan invoice tagihan, status pembayaran & kuitansi sah',
            icon: (
                <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            iconBg: 'bg-rose-50 border-rose-100',
            badge: adminData.overdue_invoices_count > 0 ? `${adminData.overdue_invoices_count} Lewat Tempo` : 'Terkendali',
            badgeStyle: adminData.overdue_invoices_count > 0 ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200',
            href: route('billing.index'),
            permission: 'payments.view',
        },
        {
            title: 'Buku Kas & Rekening Bank',
            description: 'Arus kas masuk-keluar operasional & saldo akun rekening sekolah',
            icon: (
                <svg className="w-5 h-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
            ),
            iconBg: 'bg-sky-50 border-sky-100',
            badge: 'Buku Kas Umum',
            badgeStyle: 'bg-sky-50 text-sky-700 border-sky-200',
            href: route('cash-book.index'),
            permission: 'payments.view',
        },
        {
            title: 'PPDB & Trial Class',
            description: 'Pendaftaran calon murid baru & pipeline observasi kelas trial',
            icon: (
                <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
            ),
            iconBg: 'bg-amber-50 border-amber-100',
            badge: adminData.candidate_students > 0 ? `+${adminData.candidate_students} Calon Baru` : 'Admisi Siswa',
            badgeStyle: adminData.candidate_students > 0 ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-slate-100 text-slate-700 border-slate-200',
            href: route('trial-classes.index'),
            permission: 'admissions.view',
        },
        {
            title: 'Penggajian Pegawai (Payroll)',
            description: 'Engine kalkulasi gaji otomatis, potongan kasbon & slip digital',
            icon: (
                <svg className="w-5 h-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
            iconBg: 'bg-violet-50 border-violet-100',
            badge: 'Payroll Engine',
            badgeStyle: 'bg-violet-50 text-violet-700 border-violet-200',
            href: route('payroll.index'),
            permission: 'payments.record',
        },
        {
            title: 'Pengaturan Sekolah & Logo',
            description: 'Identitas lembaga, upload logo resmi sekolah & preset kurikulum',
            icon: (
                <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                </svg>
            ),
            iconBg: 'bg-slate-100 border-slate-200',
            badge: 'Identitas & Logo',
            badgeStyle: 'bg-slate-100 text-slate-700 border-slate-300',
            href: route('settings.index'),
            permission: 'settings.manage',
        },
        {
            title: 'Hak Akses & Pengguna',
            description: 'Matriks hak akses role perizinan & data akun pengguna sistem',
            icon: (
                <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
            ),
            iconBg: 'bg-indigo-50 border-indigo-100',
            badge: 'RBAC Security',
            badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            href: route('roles.index'),
            permission: 'roles.manage',
        },
    ];

    const accessibleModules = modules.filter((m) => can(user, m.permission));

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-light text-brand-primary border border-brand-sky">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-ink-main leading-tight">
                            Pusat Modul & Aplikasi Sekolah
                        </h2>
                        <p className="text-xs text-ink-muted">
                            Akses cepat 1-klik ke seluruh fungsi operasional sekolah
                        </p>
                    </div>
                </div>
                <span className="text-xs font-medium text-ink-muted hidden sm:inline">
                    {accessibleModules.length} Modul Tersedia
                </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {accessibleModules.map((item, index) => (
                    <Link
                        key={index}
                        href={item.href}
                        className="group relative flex flex-col justify-between rounded-2xl border border-line-subtle bg-white p-4 shadow-2xs transition-all duration-200 hover:border-brand-primary/40 hover:shadow-md hover:-translate-y-0.5"
                    >
                        <div>
                            <div className="flex items-start justify-between gap-2">
                                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.iconBg} shadow-2xs group-hover:scale-105 transition-transform duration-200`}>
                                    {item.icon}
                                </div>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${item.badgeStyle}`}>
                                    {item.badge}
                                </span>
                            </div>

                            <div className="mt-3">
                                <h3 className="text-sm font-bold text-ink-main group-hover:text-brand-primary transition-colors">
                                    {item.title}
                                </h3>
                                <p className="mt-1 text-xs text-ink-muted line-clamp-2 leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </div>

                        <div className="mt-3.5 pt-2.5 border-t border-line-subtle/60 flex items-center justify-between text-xs font-semibold text-brand-primary group-hover:text-brand-dark">
                            <span>Buka Modul</span>
                            <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

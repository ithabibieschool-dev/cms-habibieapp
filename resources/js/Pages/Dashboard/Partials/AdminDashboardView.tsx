import { AuditLogItem, SystemBackupItem } from '@/types';
import { can } from '@/Utils/authorization';
import { Link } from '@inertiajs/react';
import AdminQuickModules from './AdminQuickModules';

export interface AdminStats {
    total_students: number;
    candidate_students: number;
    total_teachers: number;
    total_staff: number;
    total_classes: number;
    total_unpaid_amount: number;
    overdue_invoices_count: number;
    employee_attendance_today: number;
    student_attendance_today: number;
    recent_audit_logs: AuditLogItem[];
    latest_backup: SystemBackupItem | null;
}

interface AdminDashboardViewProps {
    user: any;
    adminData: AdminStats;
    schoolNpsn: string;
    featureLms: boolean;
    featureHomeschooling: boolean;
    featureCbt: boolean;
    formatCurrency: (amount: number) => string;
}

export default function AdminDashboardView({
    user,
    adminData,
    schoolNpsn,
    featureLms,
    featureHomeschooling,
    featureCbt,
    formatCurrency,
}: AdminDashboardViewProps) {
    return (
        <div className="space-y-8 animate-fadeIn">
            {/* 1. Welcome Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-dark via-[#004B82] to-brand-primary p-6 sm:p-8 text-white shadow-md">
                <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-md">
                            <span>NPSN: {schoolNpsn}</span>
                            <span>•</span>
                            <span className="text-emerald-300">Sistem Aktif & Terlindungi</span>
                        </div>
                        <h1 className="text-2xl font-extrabold sm:text-3xl tracking-tight">
                            Selamat Datang, {user.name}!
                        </h1>
                        <p className="max-w-2xl text-xs sm:text-sm text-sky-100 leading-relaxed">
                            Pusat manajemen sekolah terpadu siap digunakan. Akses modul operasional, pantau presensi hari ini, serta tinjau performa finansial sekolah secara real-time.
                        </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                        {can(user, 'settings.manage') && (
                            <Link
                                href={route('settings.index')}
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-brand-dark shadow-2xs transition hover:bg-brand-light hover:text-brand-primary"
                            >
                                <svg className="h-4 w-4 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                </svg>
                                <span>Pengaturan CMS</span>
                            </Link>
                        )}
                        {can(user, 'backups.manage') && (
                            <Link
                                href={route('backups.index')}
                                className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition"
                            >
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                                </svg>
                                <span>Database Backup</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* 2. SECTION PALING ATAS: Quick View Modul Aplikasi Sekolah (App Launcher Cards) */}
            <AdminQuickModules user={user} adminData={adminData} />

            {/* 3. SECTION DI BAWAHNYA: Informasi & Analitik Operasional Sekolah */}
            <div className="space-y-6 pt-2">
                <div className="flex items-center justify-between border-b border-line-subtle pb-3">
                    <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-state-success border border-emerald-200">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-ink-main leading-tight">
                                Ringkasan Informasi & Indikator Kinerja
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Metrik kesiswaan, kepegawaian, dan stabilitas finansial sekolah
                            </p>
                        </div>
                    </div>
                </div>

                {/* Admin KPI Cards */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs hover:shadow-xs hover:border-brand-sky transition duration-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-ink-muted">Siswa Aktif & Calon</span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand-primary border border-brand-sky">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-ink-main">{adminData.total_students}</span>
                            <span className="text-xs text-ink-muted">Aktif</span>
                            {adminData.candidate_students > 0 && (
                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                                    +{adminData.candidate_students} PPDB
                                </span>
                            )}
                        </div>
                        <div className="mt-3">
                            <Link href={route('students.index')} className="text-xs font-semibold text-brand-primary hover:text-brand-dark transition">
                                Lihat Buku Induk Siswa &rarr;
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs hover:shadow-xs hover:border-brand-sky transition duration-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-ink-muted">Pendidik & Karyawan</span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-state-success border border-emerald-100">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-ink-main">{adminData.total_teachers + adminData.total_staff}</span>
                            <span className="text-xs text-ink-muted">
                                ({adminData.total_teachers} Guru, {adminData.total_staff} Staf)
                            </span>
                        </div>
                        <div className="mt-3">
                            <Link href={route('employees.index')} className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 transition">
                                Kelola Data Kepegawaian &rarr;
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs hover:shadow-xs hover:border-brand-sky transition duration-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-ink-muted">Rombel & Kelas Aktif</span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-purple/10 text-accent-purple border border-purple-100">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-ink-main">{adminData.total_classes}</span>
                            <span className="text-xs text-ink-muted">Rombongan Belajar</span>
                        </div>
                        <div className="mt-3">
                            <Link href={route('academic.index')} className="text-xs font-semibold text-accent-purple hover:text-purple-800 transition">
                                Kelola Struktur Kelas &rarr;
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs hover:shadow-xs hover:border-brand-sky transition duration-200">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-ink-muted">Piutang SPP / Tagihan</span>
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-state-danger border border-rose-100">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                        <div className="mt-3 flex items-baseline gap-1">
                            <span className="text-lg font-extrabold text-state-danger">
                                {formatCurrency(adminData.total_unpaid_amount)}
                            </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="text-rose-600 font-medium">
                                {adminData.overdue_invoices_count} Tagihan Lewat Tempo
                            </span>
                            <Link href={route('billing.index')} className="font-semibold text-brand-primary hover:text-brand-dark transition">
                                Billing &rarr;
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Two Columns: Detail Presensi & Audit + Status Sistem */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left Col (8 cols) */}
                    <div className="space-y-6 lg:col-span-8">
                        {/* Presensi Hari Ini */}
                        <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs">
                            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
                                <div>
                                    <h3 className="text-sm font-bold text-ink-main">Pemantauan Presensi Hari Ini</h3>
                                    <p className="text-xs text-ink-muted">Kehadiran real-time pendidik, tenaga kependidikan, dan murid</p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted bg-slate-50 px-2.5 py-1 rounded-lg border border-line-subtle">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                    Hari Ini
                                </span>
                            </div>
                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="flex items-center justify-between rounded-xl bg-brand-light p-4 border border-brand-sky">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-800">Presensi Pendidik & Staf</p>
                                        <p className="text-[11px] text-ink-muted mt-0.5">Sudah check-in masuk</p>
                                        <div className="mt-2">
                                            <Link href={route('employee-attendances.index')} className="text-xs font-bold text-brand-primary hover:underline">
                                                Buka Absensi GTK &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                    <span className="text-2xl font-extrabold text-brand-primary">
                                        {adminData.employee_attendance_today} <span className="text-xs font-normal text-ink-muted">Orang</span>
                                    </span>
                                </div>
                                <div className="flex items-center justify-between rounded-xl bg-emerald-50/70 p-4 border border-emerald-100">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-800">Presensi Siswa Masuk</p>
                                        <p className="text-[11px] text-ink-muted mt-0.5">Tercatat di rombel aktif</p>
                                        <div className="mt-2">
                                            <Link href={route('student-attendances.index')} className="text-xs font-bold text-state-success hover:underline">
                                                Buka Absensi Siswa &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                    <span className="text-2xl font-extrabold text-state-success">
                                        {adminData.student_attendance_today} <span className="text-xs font-normal text-ink-muted">Siswa</span>
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Recent Audit Logs */}
                        <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs">
                            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
                                <div>
                                    <h3 className="text-sm font-bold text-ink-main">Aktivitas Sistem & Audit Keamanan Terkini</h3>
                                    <p className="text-xs text-ink-muted">Log operasional pengguna dan riwayat perubahan data penting</p>
                                </div>
                                {can(user, 'audit_logs.view') && (
                                    <Link href={route('audit-logs.index')} className="text-xs font-semibold text-brand-primary hover:text-brand-dark transition">
                                        Lihat Semua Log &rarr;
                                    </Link>
                                )}
                            </div>
                            <div className="mt-4 divide-y divide-slate-100">
                                {adminData.recent_audit_logs.length > 0 ? (
                                    adminData.recent_audit_logs.map((log) => (
                                        <div key={log.id} className="py-2.5 flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-3">
                                                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700">
                                                    {log.module}
                                                </span>
                                                <div>
                                                    <p className="font-semibold text-ink-main">{log.description}</p>
                                                    <p className="text-[11px] text-ink-muted">
                                                        Oleh: <span className="text-slate-700 font-medium">{log.user?.name || 'Sistem'}</span> • IP: {log.ip_address || '-'}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="text-[11px] text-ink-muted">
                                                {new Date(log.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="py-4 text-center text-xs text-ink-muted">Belum ada riwayat audit log terbaru.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Col (4 cols) */}
                    <div className="space-y-6 lg:col-span-4">
                        {/* Status Modul Tambahan */}
                        <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs">
                            <h3 className="text-sm font-bold text-ink-main border-b border-line-subtle pb-3">
                                Status Modul Layanan Digital
                            </h3>
                            <div className="mt-4 space-y-3">
                                <div className="rounded-xl border border-line-subtle bg-slate-50/70 p-3.5 flex items-center justify-between">
                                    <div>
                                        <span className="font-semibold text-xs text-ink-main block">LMS Reguler</span>
                                        <p className="text-[11px] text-ink-muted">Materi bab & tugas digital</p>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${featureLms ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                                        {featureLms ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                                <div className="rounded-xl border border-line-subtle bg-slate-50/70 p-3.5 flex items-center justify-between">
                                    <div>
                                        <span className="font-semibold text-xs text-ink-main block">Homeschooling / IEP</span>
                                        <p className="text-[11px] text-ink-muted">Target mandiri & portofolio</p>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${featureHomeschooling ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                                        {featureHomeschooling ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                                <div className="rounded-xl border border-line-subtle bg-slate-50/70 p-3.5 flex items-center justify-between">
                                    <div>
                                        <span className="font-semibold text-xs text-ink-main block">CBT Ujian Digital</span>
                                        <p className="text-[11px] text-ink-muted">Bank soal & timer ujian</p>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${featureCbt ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                                        {featureCbt ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Backup Status */}
                        <div className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs">
                            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
                                <h3 className="text-sm font-bold text-ink-main">Status Cadangan Database</h3>
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                    Aman
                                </span>
                            </div>
                            <div className="mt-3 text-xs space-y-1.5 text-ink-muted">
                                {adminData.latest_backup ? (
                                    <>
                                        <p className="font-medium text-ink-main truncate">
                                            Berkas: {adminData.latest_backup.file_name}
                                        </p>
                                        <p className="text-[11px] text-ink-muted">
                                            Ukuran: {adminData.latest_backup.formatted_size} • Status: {adminData.latest_backup.status}
                                        </p>
                                        <p className="text-[11px] text-ink-muted">
                                            Waktu: {new Date(adminData.latest_backup.created_at).toLocaleString('id-ID')}
                                        </p>
                                    </>
                                ) : (
                                    <p className="text-ink-muted text-xs">Belum ada file backup database yang dibuat.</p>
                                )}
                            </div>
                            {can(user, 'backups.manage') && (
                                <div className="mt-4 pt-3 border-t border-line-subtle">
                                    <Link href={route('backups.index')} className="block text-center rounded-xl bg-brand-light hover:bg-brand-sky/40 py-2.5 text-xs font-semibold text-brand-primary min-h-[40px] flex items-center justify-center transition">
                                        Kelola File Backup SQL &rarr;
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


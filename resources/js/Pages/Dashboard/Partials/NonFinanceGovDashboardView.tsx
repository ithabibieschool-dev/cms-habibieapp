import React from 'react';
import { Link } from '@inertiajs/react';

type IconProps = { className?: string };

const SvgIcon = ({ className = 'h-4 w-4', children }: IconProps & { children: React.ReactNode }) => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        {children}
    </svg>
);

const BookOpen = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </SvgIcon>
);

const Building2 = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
        <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
        <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
        <path d="M10 6h4" />
        <path d="M10 10h4" />
        <path d="M10 14h4" />
        <path d="M10 18h4" />
    </SvgIcon>
);

const Calendar = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M16 2v4" />
        <path d="M8 2v4" />
        <path d="M3 10h18" />
    </SvgIcon>
);

const CheckCircle2 = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
    </SvgIcon>
);

const ChevronRight = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <path d="m9 18 6-6-6-6" />
    </SvgIcon>
);

const ClipboardList = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <rect width="8" height="4" x="8" y="2" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M12 11h4" />
        <path d="M12 16h4" />
        <path d="M8 11h.01" />
        <path d="M8 16h.01" />
    </SvgIcon>
);

const Clock = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
    </SvgIcon>
);

const GraduationCap = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </SvgIcon>
);

const Sparkles = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    </SvgIcon>
);

const UserCheck = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <polyline points="16 11 18 13 22 9" />
    </SvgIcon>
);

const UserPlus = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <line x1="19" x2="19" y1="8" y2="14" />
        <line x1="22" x2="16" y1="11" y2="11" />
    </SvgIcon>
);

const Users = ({ className }: IconProps) => (
    <SvgIcon className={className}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </SvgIcon>
);

export interface NonFinanceGovStats {
    academic_year: string;
    semester: string;
    trial_class: {
        inquiry_count: number;
        scheduled_count: number;
        completed_count: number;
        awaiting_conversion_count: number;
        recent_items: Array<{
            id: number;
            registration_number: string;
            student_name: string;
            status: string;
            scheduled_date: string | null;
            teacher_name: string | null;
            room_name: string | null;
        }>;
    };
    persiapan_pembelajaran: {
        active_teachers: number;
        total_classes: number;
        classes_with_homeroom: number;
        total_active_students: number;
        unassigned_students: number;
        total_rooms: number;
    };
    pembelajaran: {
        total_schedules: number;
        teachers_with_schedule: number;
        active_clubs: number;
        total_ekskul_members: number;
        students_present_today: number;
        recent_schedules: Array<{
            id: number;
            class_name: string;
            subject_name: string;
            teacher_name: string;
            day_of_week: string;
            time: string;
        }>;
    };
}

interface Props {
    user: { name: string };
    stats: NonFinanceGovStats;
}

const TRIAL_STATUS_STYLES: Record<string, { label: string; className: string }> = {
    inquiry: { label: 'Inquiry', className: 'bg-slate-100 text-slate-700 border-slate-200' },
    scheduled: { label: 'Terjadwal', className: 'bg-sky-50 text-sky-700 border-sky-200' },
    completed: { label: 'Selesai', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    converted: { label: 'Konversi', className: 'bg-violet-50 text-violet-700 border-violet-200' },
    cancelled: { label: 'Batal', className: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const formatDate = (value: string | null): string => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

export default function NonFinanceGovDashboardView({ user, stats }: Props) {
    const { trial_class, persiapan_pembelajaran, pembelajaran } = stats;

    const homeroomCoveragePct =
        persiapan_pembelajaran.total_classes > 0
            ? Math.round((persiapan_pembelajaran.classes_with_homeroom / persiapan_pembelajaran.total_classes) * 100)
            : 0;

    return (
        <div className="space-y-8">
            {/* Header Ringkas */}
            <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-600 p-6 text-white shadow-sm">
                <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Tata Kelola Non-Keuangan</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-bold tracking-tight">
                            Selamat datang, {user.name}
                        </h1>
                        <p className="mt-1 text-sm text-indigo-100">
                            Pantau alur masa persiapan siswa baru hingga pelaksanaan pembelajaran aktif pada tahun ajaran{' '}
                            <span className="font-semibold text-white">{stats.academic_year}</span> (Semester{' '}
                            <span className="font-semibold text-white">{stats.semester}</span>).
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/trial-classes"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                        >
                            <UserPlus className="h-4 w-4" />
                            <span>Trial Class</span>
                        </Link>
                        <Link
                            href="/learning-preparation"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
                        >
                            <ClipboardList className="h-4 w-4" />
                            <span>Persiapan Pembelajaran</span>
                        </Link>
                        <Link
                            href="/schedules"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
                        >
                            <Calendar className="h-4 w-4" />
                            <span>Jadwal Pembelajaran</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* SECTION 1: MASA PERSIAPAN — TRIAL CLASS */}
            <section className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                            Masa Persiapan
                        </span>
                        <h2 className="text-lg font-bold text-slate-900">1. Trial Class &amp; Penerimaan Awal</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/trial-classes"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Kelola Trial Class</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href="/admissions"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>PPDB / Admissions</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href="/student-re-registrations"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Daftar Ulang</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Inquiry Baru</span>
                            <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
                                <UserPlus className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-slate-900">{trial_class.inquiry_count}</div>
                        <p className="mt-1 text-xs text-slate-500">Menunggu penjadwalan trial</p>
                    </div>

                    <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Trial Terjadwal</span>
                            <span className="rounded-lg bg-sky-50 p-2 text-sky-600">
                                <Calendar className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-sky-700">{trial_class.scheduled_count}</div>
                        <p className="mt-1 text-xs text-slate-500">Sesi trial siap dilaksanakan</p>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Trial Selesai</span>
                            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                                <CheckCircle2 className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-emerald-700">{trial_class.completed_count}</div>
                        <p className="mt-1 text-xs text-slate-500">Telah mengikuti kelas percobaan</p>
                    </div>

                    <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Siap Konversi</span>
                            <span className="rounded-lg bg-amber-50 p-2 text-amber-600">
                                <Sparkles className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-amber-700">
                            {trial_class.awaiting_conversion_count}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Perlu tindak lanjut ke pendaftaran</p>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                        <h3 className="text-sm font-semibold text-slate-800">Daftar Trial Class Terbaru</h3>
                        <Link
                            href="/trial-classes"
                            className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            Lihat semua
                        </Link>
                    </div>
                    {trial_class.recent_items.length === 0 ? (
                        <div className="px-5 py-8 text-center text-sm text-slate-500">
                            Belum ada data trial class terbaru.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-sm">
                                <thead className="bg-slate-50/70 text-left text-xs font-semibold text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">No. Registrasi</th>
                                        <th className="px-5 py-3">Calon Siswa</th>
                                        <th className="px-5 py-3">Jadwal</th>
                                        <th className="px-5 py-3">Guru / Ruangan</th>
                                        <th className="px-5 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {trial_class.recent_items.map((item) => {
                                        const badge = TRIAL_STATUS_STYLES[item.status] ?? {
                                            label: item.status,
                                            className: 'bg-slate-100 text-slate-700 border-slate-200',
                                        };
                                        return (
                                            <tr key={item.id} className="hover:bg-slate-50/60">
                                                <td className="px-5 py-3 font-mono text-xs text-slate-600">
                                                    {item.registration_number}
                                                </td>
                                                <td className="px-5 py-3 font-medium text-slate-900">
                                                    {item.student_name}
                                                </td>
                                                <td className="px-5 py-3 text-slate-600">
                                                    {formatDate(item.scheduled_date)}
                                                </td>
                                                <td className="px-5 py-3 text-xs text-slate-600">
                                                    <div>{item.teacher_name ?? 'Belum ditentukan'}</div>
                                                    <div className="text-slate-400">
                                                        {item.room_name ?? 'Ruangan belum dipilih'}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                                                    >
                                                        {badge.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            {/* SECTION 2: MASA PERSIAPAN — PERSIAPAN PEMBELAJARAN */}
            <section className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                            Masa Persiapan
                        </span>
                        <h2 className="text-lg font-bold text-slate-900">2. Persiapan Pembelajaran</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/learning-preparation"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Pusat Persiapan</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href="/classes"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Kelola Kelas</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href="/academic"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Master Akademik</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href="/rooms"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Ruangan</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Guru Aktif</span>
                            <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                                <GraduationCap className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-slate-900">
                            {persiapan_pembelajaran.active_teachers}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Siap ditugaskan mengajar</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Kesiapan Wali Kelas</span>
                            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                                <UserCheck className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-slate-900">
                            {persiapan_pembelajaran.classes_with_homeroom}/{persiapan_pembelajaran.total_classes}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            {homeroomCoveragePct}% kelas sudah memiliki wali kelas
                        </p>
                    </div>

                    <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Siswa Belum Dapat Kelas</span>
                            <span className="rounded-lg bg-amber-50 p-2 text-amber-600">
                                <Users className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-amber-700">
                            {persiapan_pembelajaran.unassigned_students}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Dari {persiapan_pembelajaran.total_active_students} siswa aktif
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Ruangan Tersedia</span>
                            <span className="rounded-lg bg-sky-50 p-2 text-sky-600">
                                <Building2 className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-slate-900">
                            {persiapan_pembelajaran.total_rooms}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Ruang belajar &amp; fasilitas terdaftar</p>
                    </div>
                </div>
            </section>

            {/* SECTION 3: PEMBELAJARAN */}
            <section className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                            Operasional Berjalan
                        </span>
                        <h2 className="text-lg font-bold text-slate-900">3. Pembelajaran &amp; Aktivitas Siswa</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/schedules"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Jadwal Pelajaran</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href="/extracurriculars"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Ekstrakurikuler</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href="/classes"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Data Kelas</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href="/students"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <span>Data Siswa</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Jadwal Pelajaran Aktif</span>
                            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                                <BookOpen className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-slate-900">
                            {pembelajaran.total_schedules}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Slot pembelajaran terjadwal</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Guru Mengajar</span>
                            <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                                <GraduationCap className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-slate-900">
                            {pembelajaran.teachers_with_schedule}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Guru memiliki jadwal aktif</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Ekstrakurikuler Aktif</span>
                            <span className="rounded-lg bg-violet-50 p-2 text-violet-600">
                                <Sparkles className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-slate-900">
                            {pembelajaran.active_clubs}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            {pembelajaran.total_ekskul_members} peserta terdaftar
                        </p>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">Siswa Hadir Hari Ini</span>
                            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                                <UserCheck className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-2xl font-bold text-emerald-700">
                            {pembelajaran.students_present_today}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">Tercatat hadir / terlambat</p>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                        <h3 className="text-sm font-semibold text-slate-800">Jadwal Pembelajaran Terbaru</h3>
                        <Link
                            href="/schedules"
                            className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            Lihat semua
                        </Link>
                    </div>
                    {pembelajaran.recent_schedules.length === 0 ? (
                        <div className="px-5 py-8 text-center text-sm text-slate-500">
                            Belum ada jadwal pembelajaran yang tercatat.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-sm">
                                <thead className="bg-slate-50/70 text-left text-xs font-semibold text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3">Kelas</th>
                                        <th className="px-5 py-3">Mata Pelajaran</th>
                                        <th className="px-5 py-3">Guru Pengampu</th>
                                        <th className="px-5 py-3">Hari &amp; Waktu</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {pembelajaran.recent_schedules.map((sched) => (
                                        <tr key={sched.id} className="hover:bg-slate-50/60">
                                            <td className="px-5 py-3 font-medium text-slate-900">{sched.class_name}</td>
                                            <td className="px-5 py-3 text-slate-700">{sched.subject_name}</td>
                                            <td className="px-5 py-3 text-slate-600">{sched.teacher_name}</td>
                                            <td className="px-5 py-3 text-xs text-slate-600">
                                                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
                                                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                                                    {sched.day_of_week} · {sched.time}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>

            {/* SECTION 4: PENGATURAN AWAL & PERSIAPAN LEMBAGA (FASE PERSIAPAN NON-KEUANGAN) */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-base font-bold text-slate-900">
                                Pengaturan Awal &amp; Persiapan Lembaga
                            </h2>
                            <span className="rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                                Fase Persiapan
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Shortcut konfigurasi non-keuangan untuk cabang sekolah, master akademik, persiapan pembelajaran, ruangan, kelas, dan profil lembaga.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                        {
                            title: 'Manajemen Cabang Sekolah',
                            desc: 'Atur unit cabang/kampus, lokasi operasional, dan struktur cabang lembaga.',
                            href: route('settings.branches.index'),
                            accent: 'border-indigo-200 hover:border-indigo-400 bg-indigo-50/30',
                            icon: <Building2 className="h-4 w-4 text-indigo-600" />,
                        },
                        {
                            title: 'Master Akademik & Kelas',
                            desc: 'Siapkan tahun ajaran, semester aktif, jenjang, dan struktur akademik.',
                            href: route('academic.index'),
                            accent: 'border-violet-200 hover:border-violet-400 bg-violet-50/30',
                            icon: <GraduationCap className="h-4 w-4 text-violet-600" />,
                        },
                        {
                            title: 'Persiapan Pembelajaran',
                            desc: 'Atur jadwal guru, wali kelas, mapel binaan, dan penempatan kelas murid.',
                            href: route('learning-preparation.index'),
                            accent: 'border-emerald-200 hover:border-emerald-400 bg-emerald-50/30',
                            icon: <ClipboardList className="h-4 w-4 text-emerald-600" />,
                        },
                        {
                            title: 'HS Curriculum & Action',
                            desc: 'Petakan kurikulum, kategori, mata pelajaran, hingga topik materi belajar setiap siswa.',
                            href: route('hs-curriculum.index'),
                            accent: 'border-amber-200 hover:border-amber-400 bg-amber-50/30',
                            icon: <GraduationCap className="h-4 w-4 text-amber-600" />,
                        },
                        {
                            title: 'Manajemen Ruangan',
                            desc: 'Atur daftar ruang kelas, kapasitas, dan fasilitas untuk jadwal & trial class.',
                            href: route('rooms.index'),
                            accent: 'border-sky-200 hover:border-sky-400 bg-sky-50/30',
                            icon: <Building2 className="h-4 w-4 text-sky-600" />,
                        },
                        {
                            title: 'Data Kelas & Wali Kelas',
                            desc: 'Kelola rombongan belajar, daftar murid per kelas, dan jadwal kelas.',
                            href: '/classes',
                            accent: 'border-teal-200 hover:border-teal-400 bg-teal-50/30',
                            icon: <Users className="h-4 w-4 text-teal-600" />,
                        },
                        {
                            title: 'Profil Sekolah & Sistem',
                            desc: 'Lengkapi identitas lembaga, logo, CMS, dan pengaturan umum non-keuangan.',
                            href: route('settings.index'),
                            accent: 'border-slate-200 hover:border-slate-400 bg-slate-50/50',
                            icon: <Sparkles className="h-4 w-4 text-slate-600" />,
                        },
                    ].map((shortcut) => (
                        <Link
                            key={shortcut.title}
                            href={shortcut.href}
                            className={`group flex flex-col justify-between space-y-2.5 rounded-xl border p-3.5 transition ${shortcut.accent}`}
                        >
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    {shortcut.icon}
                                    <span className="text-xs font-bold text-slate-900 transition group-hover:text-indigo-700">
                                        {shortcut.title}
                                    </span>
                                </div>
                                <p className="text-[11px] leading-relaxed text-slate-600">{shortcut.desc}</p>
                            </div>
                            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 transition-transform group-hover:translate-x-0.5">
                                <span>Buka Pengaturan</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}

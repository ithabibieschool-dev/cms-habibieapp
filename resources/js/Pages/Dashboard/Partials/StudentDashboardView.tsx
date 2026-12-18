import { Employee, SchoolClass, Student } from '@/types';
import { Link } from '@inertiajs/react';
import { useState } from 'react';

export interface ScheduleItem {
    time: string;
    subject: string;
    code?: string;
    teacher?: string;
    class_name?: string;
    room: string;
    topic?: string;
}

export interface ScheduleData {
    weekly: Record<string, ScheduleItem[]>;
    today: ScheduleItem[];
    day_name: string;
    has_class?: boolean;
}

export interface SiswaStats {
    student: (Student & {
        current_class?: (SchoolClass & {
            grade_level?: { id: number; name: string; level: number };
            homeroom_teacher?: Employee | null;
            academic_year?: { id: number; name: string; semester: string } | null;
        }) | null;
    }) | null;
    today_attendance: { id: number; status: string } | null;
    attendance_rate: number;
    pending_assignments: Array<{
        id: number;
        title: string;
        due_date: string;
        subject?: { id: number; name: string };
    }>;
    recent_grades: Array<{
        id: number;
        score: number;
        assignment?: { id: number; title: string; subject?: { name: string } };
    }>;
    new_materials: Array<{
        id: number;
        title: string;
        type: string;
        subject?: { name: string };
    }>;
    portfolios_count: number;
    iep_progress?: number;
    schedule?: ScheduleData;
}

interface StudentDashboardViewProps {
    user: any;
    siswaData: SiswaStats;
    schoolName: string;
}

export default function StudentDashboardView({
    user,
    siswaData,
    schoolName,
}: StudentDashboardViewProps) {
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const [siswaScheduleTab, setSiswaScheduleTab] = useState<'today' | 'weekly'>('today');
    const [siswaSelectedDay, setSiswaSelectedDay] = useState<string>('Senin');

    const className = siswaData.student?.current_class?.name || 'Reguler';
    const hasAttendanceToday = Boolean(siswaData.today_attendance);

    // 6 App Launcher Cards Siswa
    const studentAppCards = [
        {
            title: 'Ruang Belajar & Materi',
            description: 'Akses modul ajar, dokumen bab materi, dan video pembelajaran',
            icon: '📖',
            badge: `${siswaData.new_materials.length} Materi Baru`,
            badgeColor: 'bg-brand-light text-brand-primary',
            href: route('learning-materials.index'),
            buttonText: 'Buka Materi',
        },
        {
            title: 'Tugas & Pekerjaan Rumah',
            description: 'Periksa tenggat waktu tugas aktif dan kirimkan hasil pekerjaanmu',
            icon: '✍️',
            badge: siswaData.pending_assignments.length > 0 ? `${siswaData.pending_assignments.length} Perlu Dikerjakan` : 'Tugas Tuntas',
            badgeColor: siswaData.pending_assignments.length > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800',
            href: route('assignments.index'),
            buttonText: 'Kerjakan Tugas',
        },
        {
            title: 'Ruang Ujian Digital (CBT)',
            description: 'Ikuti tes daring, ujian asesmen berkala, dan evaluasi mandiri',
            icon: '🖥️',
            badge: 'Ujian Online',
            badgeColor: 'bg-purple-100 text-purple-800',
            href: route('cbt.index'),
            buttonText: 'Masuk Ujian CBT',
        },
        {
            title: 'Rapor & Capaian Belajar',
            description: 'Lihat ringkasan nilai asesmen, umpan balik guru, dan buku rapor',
            icon: '📊',
            badge: siswaData.recent_grades.length > 0 ? `Skor: ${siswaData.recent_grades[0].score}` : 'Evaluasi',
            badgeColor: 'bg-sky-100 text-sky-800',
            href: route('report-cards.index'),
            buttonText: 'Cek Nilai Saya',
        },
        {
            title: 'Portofolio Karya & Prestasi',
            description: 'Kumpulkan dokumentasi projek kreatif, sertifikat, dan karyamu',
            icon: '🏆',
            badge: `${siswaData.portfolios_count} Karya`,
            badgeColor: 'bg-teal-100 text-teal-800',
            href: route('portfolios.index'),
            buttonText: 'Galeri Karya',
        },
        {
            title: 'Bimbingan & Mentoring',
            description: 'Jadwal sesi bimbingan bersama wali kelas dan guru pendamping',
            icon: '🤝',
            badge: 'Konseling & IEP',
            badgeColor: 'bg-indigo-100 text-indigo-800',
            href: route('mentoring.index'),
            buttonText: 'Konsultasi Belajar',
        },
    ];

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* 1. Welcome Hero Banner Siswa (Ceria & Sederhana) */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-dark via-brand-primary to-accent-purple p-6 sm:p-7 text-white shadow-xs">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                            <span>Siswa Aktif</span>
                            <span>•</span>
                            <span>Kelas: {className}</span>
                            <span>•</span>
                            <span>NISN: {siswaData.student?.nisn || '-'}</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                            Halo, {user.name}! 👋 Semangat Belajar!
                        </h1>
                        <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
                            Selamat datang di ruang belajar digital {schoolName}. Pilih aplikasi belajarmu di bawah untuk memulai aktivitas hari ini.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <span className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold backdrop-blur-xs border ${
                            hasAttendanceToday
                                ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
                                : 'bg-white/10 text-white border-white/20'
                        }`}>
                            <span className={`w-2 h-2 rounded-full ${hasAttendanceToday ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                            <span>{hasAttendanceToday ? 'Presensi Masuk Tercatat' : 'Belum Absen Hari Ini'}</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* 2. App Launcher Cards Siswa */}
            <div>
                <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-sm font-bold text-ink-main flex items-center gap-2">
                        <span>🚀</span>
                        <span>Ruang Belajar & Fitur Siswa</span>
                    </h3>
                    <span className="text-xs text-ink-muted">Klik fitur untuk mulai</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {studentAppCards.map((card, idx) => (
                        <Link
                            key={idx}
                            href={card.href}
                            className="group flex flex-col justify-between p-5 rounded-2xl bg-white border border-line-subtle shadow-2xs hover:shadow-md hover:border-brand-sky hover:-translate-y-0.5 transition-all duration-200"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-2xl p-2.5 rounded-xl bg-slate-50 group-hover:bg-brand-light transition">
                                        {card.icon}
                                    </span>
                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${card.badgeColor}`}>
                                        {card.badge}
                                    </span>
                                </div>
                                <h4 className="text-base font-bold text-ink-main group-hover:text-brand-primary transition">
                                    {card.title}
                                </h4>
                                <p className="mt-1 text-xs text-ink-muted leading-relaxed line-clamp-2">
                                    {card.description}
                                </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-line-subtle flex items-center justify-between text-xs font-semibold text-brand-primary group-hover:text-brand-dark">
                                <span>{card.buttonText}</span>
                                <span className="transform group-hover:translate-x-1 transition duration-200">&rarr;</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* 3. Section Tersembunyi / Lipat: Jadwal Pelajaran (Progressive Disclosure) */}
            <div className="rounded-2xl border border-line-subtle bg-white shadow-2xs overflow-hidden">
                <button
                    type="button"
                    onClick={() => setScheduleOpen(!scheduleOpen)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-slate-50/70 transition"
                >
                    <div className="flex items-center gap-3">
                        <span className="text-xl">🗓️</span>
                        <div>
                            <h4 className="text-sm font-bold text-ink-main">
                                Jadwal Pelajaran Kelas {className}
                            </h4>
                            <p className="text-xs text-ink-muted">
                                {siswaData.schedule?.today && siswaData.schedule.today.length > 0
                                    ? `Ada ${siswaData.schedule.today.length} mata pelajaran hari ini`
                                    : 'Klik untuk memeriksa jadwal mata pelajaran mingguan'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-brand-primary font-semibold hidden sm:inline">
                            {scheduleOpen ? 'Tutup Jadwal' : 'Buka Jadwal Pelajaran'}
                        </span>
                        <svg
                            className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
                                scheduleOpen ? 'rotate-180' : ''
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </button>

                {scheduleOpen && (
                    <div className="border-t border-line-subtle p-5 bg-slate-50/50 space-y-4">
                        <div className="flex items-center rounded-xl bg-slate-100 p-1 w-fit">
                            <button
                                type="button"
                                onClick={() => setSiswaScheduleTab('today')}
                                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition min-h-[36px] ${
                                    siswaScheduleTab === 'today'
                                        ? 'bg-brand-primary text-white shadow-2xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Hari Ini ({siswaData.schedule?.day_name || 'Senin'})
                            </button>
                            <button
                                type="button"
                                onClick={() => setSiswaScheduleTab('weekly')}
                                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition min-h-[36px] ${
                                    siswaScheduleTab === 'weekly'
                                        ? 'bg-brand-primary text-white shadow-2xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Mingguan
                            </button>
                        </div>

                        {siswaScheduleTab === 'today' && (
                            <div>
                                {siswaData.schedule?.today && siswaData.schedule.today.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {siswaData.schedule.today.map((item, idx) => (
                                            <div key={idx} className="rounded-xl border border-line-subtle bg-white p-3.5 shadow-2xs">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-bold text-brand-primary bg-brand-light px-2 py-0.5 rounded-lg border border-brand-sky">
                                                        ⏰ {item.time} WIB
                                                    </span>
                                                    <span className="text-slate-500">Ruang: {item.room}</span>
                                                </div>
                                                <h5 className="mt-2 text-sm font-bold text-ink-main">{item.subject}</h5>
                                                {item.teacher && (
                                                    <p className="mt-1 text-xs text-ink-muted">Guru: {item.teacher}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="py-6 text-center text-xs text-ink-muted">
                                        Tidak ada jadwal pelajaran untuk hari ini.
                                    </p>
                                )}
                            </div>
                        )}

                        {siswaScheduleTab === 'weekly' && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                    {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((day) => (
                                        <button
                                            key={day}
                                            type="button"
                                            onClick={() => setSiswaSelectedDay(day)}
                                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition shrink-0 ${
                                                siswaSelectedDay === day
                                                    ? 'bg-brand-primary text-white shadow-2xs'
                                                    : 'bg-white text-slate-600 border border-line-subtle hover:bg-slate-50'
                                            }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>

                                <div className="rounded-xl bg-white p-3 border border-line-subtle">
                                    {siswaData.schedule?.weekly && siswaData.schedule.weekly[siswaSelectedDay]?.length ? (
                                        <div className="divide-y divide-line-subtle text-xs">
                                            {siswaData.schedule.weekly[siswaSelectedDay].map((item, idx) => (
                                                <div key={idx} className="py-2.5 flex items-center justify-between">
                                                    <div>
                                                        <span className="font-bold text-ink-main">{item.subject}</span>
                                                        <span className="text-ink-muted ml-2">({item.teacher || 'Guru'} • Ruang {item.room})</span>
                                                    </div>
                                                    <span className="font-mono text-brand-primary font-semibold">
                                                        {item.time} WIB
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="py-4 text-center text-xs text-ink-muted">
                                            Tidak ada jadwal pada hari {siswaSelectedDay}.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

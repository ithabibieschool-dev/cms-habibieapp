import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { Employee, SchoolClass } from '@/types';
import { Link, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';

export interface WeeklyTopicEntry {
    id: number;
    topic: string;
    subject_topic_id?: number | null;
    notes?: string | null;
}

export interface ScheduleWeekOption {
    week_start_date: string;
    label: string;
    range_label: string;
}

export interface SubjectTopicOption {
    id: number;
    subject_id: number;
    grade_level_id?: number | null;
    name: string;
    code?: string | null;
    description?: string | null;
    order?: number;
}

export interface ScheduleItem {
    id?: number;
    subject_id?: number;
    grade_level_id?: number | null;
    time: string;
    subject: string;
    code?: string;
    teacher?: string;
    class_name?: string;
    room: string;
    default_topic?: string | null;
    topic?: string;
    has_weekly_topic?: boolean;
    weekly_topic_notes?: string | null;
    weekly_topics?: Record<string, WeeklyTopicEntry>;
    attendance_done?: boolean;
    journal_done?: boolean;
}

export interface ScheduleData {
    weekly: Record<string, ScheduleItem[]>;
    today: ScheduleItem[];
    day_name: string;
    has_class?: boolean;
    current_week_start?: string;
    weeks?: ScheduleWeekOption[];
    subject_topics?: SubjectTopicOption[];
}

export interface GuruStats {
    employee: (Employee & { subjects?: Array<{ id: number; name: string; code: string }> }) | null;
    homeroom_class: (SchoolClass & { students_count?: number }) | null;
    subjects_count: number;
    today_attendance: { id: number; status: string; check_in?: string | null } | null;
    total_pending_submissions: number;
    pending_submissions: Array<{
        id: number;
        assignment_id: number;
        student_id: number;
        student?: { id: number; name: string; nisn: string };
        assignment?: { id: number; title: string };
        submitted_at: string;
    }>;
    upcoming_mentoring: Array<{
        id: number;
        title: string;
        session_date: string;
        start_time: string;
        end_time: string;
        student?: { id: number; name: string; learning_type: string };
    }>;
    my_materials_count: number;
    schedule?: ScheduleData;
    trial_classes?: Array<{
        id: number;
        registration_number: string;
        student_name: string;
        parent_name: string;
        learning_type?: string | null;
        session_type?: 'tatap_muka' | 'online' | string | null;
        scheduled_date?: string | null;
        scheduled_time_start?: string | null;
        scheduled_time_end?: string | null;
        location_notes?: string | null;
        status: string;
        observation_score?: number | null;
        observation_sheet_data?: any;
        target_grade_level?: { id: number; name: string } | null;
        room?: { id: number; name: string } | null;
    }>;
}

interface TeacherDashboardViewProps {
    user: any;
    guruData: GuruStats;
}

export default function TeacherDashboardView({
    user,
    guruData,
}: TeacherDashboardViewProps) {
    const [scheduleOpen, setScheduleOpen] = useState(true);
    const [guruScheduleTab, setGuruScheduleTab] = useState<'today' | 'weekly'>('today');
    const [guruSelectedDay, setGuruSelectedDay] = useState<string>('Senin');
    const weekOptions = guruData.schedule?.weeks || [];
    const currentWeekStart = guruData.schedule?.current_week_start || weekOptions[0]?.week_start_date || '';
    const [selectedWeekStart, setSelectedWeekStart] = useState<string>(currentWeekStart);
    const [editingTopicItem, setEditingTopicItem] = useState<{
        item: ScheduleItem;
        weekStart: string;
    } | null>(null);
    const [autoFilling, setAutoFilling] = useState(false);

    const topicForm = useForm({
        teaching_schedule_id: 0,
        week_start_date: '',
        subject_topic_id: '' as number | '',
        topic: '',
        notes: '',
    });

    const openTopicModal = (item: ScheduleItem, weekStart: string) => {
        if (!item.id) return;
        const existingWt = item.weekly_topics?.[weekStart];
        setEditingTopicItem({ item, weekStart });
        topicForm.clearErrors();
        topicForm.setData({
            teaching_schedule_id: item.id,
            week_start_date: weekStart,
            subject_topic_id: existingWt?.subject_topic_id || '',
            topic: existingWt?.topic || item.default_topic || '',
            notes: existingWt?.notes || '',
        });
    };

    const availableCurriculumTopics = useMemo(() => {
        if (!editingTopicItem?.item.subject_id) return [];
        const all = guruData.schedule?.subject_topics || [];
        return all.filter(
            (t) =>
                t.subject_id === editingTopicItem.item.subject_id &&
                (!t.grade_level_id ||
                    !editingTopicItem.item.grade_level_id ||
                    t.grade_level_id === editingTopicItem.item.grade_level_id)
        );
    }, [editingTopicItem, guruData.schedule?.subject_topics]);

    const getSessionDateForDay = (weekStart: string, dayName: string): string => {
        if (!weekStart) return '';
        const offsets: Record<string, number> = {
            Senin: 0,
            Selasa: 1,
            Rabu: 2,
            Kamis: 3,
            Jumat: 4,
            Sabtu: 5,
        };
        const offset = offsets[dayName] ?? 0;
        const [y, m, d] = weekStart.split('-').map(Number);
        const date = new Date(y, (m || 1) - 1, (d || 1) + offset);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    const handleSaveTopic: FormEventHandler = (e) => {
        e.preventDefault();
        topicForm.post(route('schedule-weekly-topics.upsert'), {
            preserveScroll: true,
            onSuccess: () => {
                setEditingTopicItem(null);
            },
        });
    };

    const handleAutoFillTopics = () => {
        if (!editingTopicItem?.item.id) return;
        setAutoFilling(true);
        router.post(
            route('schedule-weekly-topics.auto-fill'),
            {
                teaching_schedule_id: editingTopicItem.item.id,
                week_start_date: editingTopicItem.weekStart,
                weeks_count: 4,
                overwrite: false,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setAutoFilling(false);
                    setEditingTopicItem(null);
                },
            }
        );
    };

    const isCheckInToday = Boolean(guruData.today_attendance?.check_in);
    const trialClasses = guruData.trial_classes || [];
    const activeTrialClasses = trialClasses.filter((tc) => tc.status !== 'selesai');
    const historyTrialClasses = trialClasses.filter((tc) => tc.status === 'selesai');
    const [trialHistoryOpen, setTrialHistoryOpen] = useState(false);

    // 6 App Launcher Cards untuk Guru
    const appCards = [
        {
            title: 'Buku Nilai (Gradebook)',
            description: 'Input & rekap nilai tugas, formatif, sumatif dan cetak rapor',
            icon: '📝',
            badge: guruData.total_pending_submissions > 0 ? `${guruData.total_pending_submissions} Tugas Dinilai` : 'Siap Input',
            badgeColor: guruData.total_pending_submissions > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800',
            href: route('gradebook.index'),
            buttonText: 'Buka Buku Nilai',
        },
        {
            title: 'Presensi Siswa Harian',
            description: 'Catat kehadiran rombongan belajar binaan secara instan',
            icon: '📅',
            badge: guruData.homeroom_class ? `Kelas ${guruData.homeroom_class.name}` : 'Rombel',
            badgeColor: 'bg-brand-light text-brand-primary',
            href: route('student-attendances.index'),
            buttonText: 'Catat Kehadiran',
        },
        {
            title: 'Materi Pembelajaran (LMS)',
            description: 'Unggah modul bab, ringkasan belajar dan dokumen ajar digital',
            icon: '📚',
            badge: `${guruData.my_materials_count} Materi Aktif`,
            badgeColor: 'bg-brand-light text-brand-primary',
            href: route('learning-materials.index'),
            buttonText: 'Kelola Materi',
        },
        {
            title: 'Ujian CBT Online',
            description: 'Susun bank soal, ujian daring terjadwal dan koreksi otomatis',
            icon: '💻',
            badge: 'Asesmen Digital',
            badgeColor: 'bg-purple-100 text-purple-800',
            href: route('cbt.index'),
            buttonText: 'Ruang Ujian CBT',
        },
        {
            title: 'Tugas & PR Siswa',
            description: 'Buat penugasan baru, atur deadline dan periksa kiriman siswa',
            icon: '✍️',
            badge: `${guruData.pending_submissions.length} Pengumpulan`,
            badgeColor: 'bg-sky-100 text-sky-800',
            href: route('assignments.index'),
            buttonText: 'Tinjau Tugas',
        },
        {
            title: 'Bimbingan & Mentoring',
            description: 'Jadwal sesi konseling, IEP siswa mandiri dan catatan pendampingan',
            icon: '🤝',
            badge: `${guruData.upcoming_mentoring.length} Sesi Terjadwal`,
            badgeColor: 'bg-teal-100 text-teal-800',
            href: route('mentoring.index'),
            buttonText: 'Lihat Bimbingan',
        },
    ];

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* 1. Welcome Hero Banner Guru (Ringkas & Hangat) */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-dark via-[#004B82] to-brand-primary p-6 sm:p-7 text-white shadow-xs">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                            <span>NIP: {guruData.employee?.nip || '-'}</span>
                            <span>•</span>
                            <span>{guruData.homeroom_class ? `Wali Kelas ${guruData.homeroom_class.name}` : 'Pendidik'}</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                            Selamat Bertugas, {user.name}! 👋
                        </h1>
                        <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
                            Pusat ruang kerja pendidik. Akses fitur mengajar, penilaian, presensi, dan materi ajar dalam 1 klik di bawah ini.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <Link
                            href={route('employee-attendances.index')}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-2xs transition min-h-[44px] ${
                                isCheckInToday
                                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 hover:bg-emerald-500/30'
                                    : 'bg-white text-brand-dark hover:bg-brand-light hover:text-brand-primary'
                            }`}
                        >
                            <span>{isCheckInToday ? '✓ Sudah Presensi Masuk' : '⏰ Catat Presensi Guru'}</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* 2. App Launcher Cards (Grid 2-3 Kolom Bergaya Aplikasi Modern) */}
            <div>
                <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-sm font-bold text-ink-main flex items-center gap-2">
                        <span>⚡</span>
                        <span>Aplikasi & Layanan Pendidik</span>
                    </h3>
                    <span className="text-xs text-ink-muted">Pilih fitur yang ingin dibuka</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {appCards.map((card, idx) => (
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

            {/* 2A. Fase Persiapan (Wali Kelas) */}
            <section className="rounded-2xl border border-line-subtle bg-white p-5 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-ink-main">
                                ⚙️ Fase Persiapan (Wali Kelas)
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                Fase Persiapan
                            </span>
                        </div>
                        <p className="text-xs text-ink-muted mt-0.5">
                            Pemetaan pembelajaran siswa binaan pada kelas yang Anda ampu sebagai wali kelas.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <Link
                        href={route('hs-curriculum.index')}
                        className="group flex flex-col justify-between p-4 rounded-xl border border-amber-200 hover:border-amber-400 bg-amber-50/30 transition space-y-2"
                    >
                        <div className="space-y-1">
                            <div className="flex items-center justify-between">
                                <span className="text-lg">🗺️</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                    {guruData.homeroom_class ? `Wali Kelas ${guruData.homeroom_class.name}` : 'Wali Kelas'}
                                </span>
                            </div>
                            <h4 className="text-sm font-bold text-slate-900 group-hover:text-brand-primary transition">
                                HS Curriculum &amp; Action
                            </h4>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Atur pemetaan kurikulum, kategori mapel, mata pelajaran, hingga topik materi per siswa binaan.
                            </p>
                        </div>
                        <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between text-xs font-semibold text-amber-800 group-hover:text-brand-primary">
                            <span>Buka Pengaturan HS Curriculum</span>
                            <span className="transform group-hover:translate-x-1 transition duration-200">&rarr;</span>
                        </div>
                    </Link>
                </div>
            </section>

            {/* 2B. Section Tersembunyi / Lipat: Jadwal Mengajar & Rombel (Progressive Disclosure) */}
            <div className="rounded-2xl border border-line-subtle bg-white shadow-2xs overflow-hidden">
                <button
                    type="button"
                    onClick={() => setScheduleOpen(!scheduleOpen)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-slate-50/70 transition"
                >
                    <div className="flex items-center gap-3">
                        <span className="text-xl">📅</span>
                        <div>
                            <h4 className="text-sm font-bold text-ink-main">
                                Jadwal Mengajar Hari Ini & Mingguan
                            </h4>
                            <p className="text-xs text-ink-muted">
                                {guruData.schedule?.today && guruData.schedule.today.length > 0
                                    ? `Ada ${guruData.schedule.today.length} sesi kelas hari ini (${guruData.schedule.day_name || 'Aktif'})`
                                    : 'Klik untuk melihat agenda mengajar mingguan'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-brand-primary font-semibold hidden sm:inline">
                            {scheduleOpen ? 'Tutup Rincian' : 'Lihat Jadwal Lengkap'}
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
                        {/* Tab Switch: Hari Ini vs Mingguan */}
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                            <div className="flex items-center rounded-xl bg-slate-100 p-1">
                                <button
                                    type="button"
                                    onClick={() => setGuruScheduleTab('today')}
                                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition min-h-[36px] ${
                                        guruScheduleTab === 'today'
                                            ? 'bg-brand-primary text-white shadow-2xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    Hari Ini ({guruData.schedule?.day_name || 'Senin'})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setGuruScheduleTab('weekly')}
                                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition min-h-[36px] ${
                                        guruScheduleTab === 'weekly'
                                            ? 'bg-brand-primary text-white shadow-2xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    Jadwal Mingguan
                                </button>
                            </div>

                            <Link
                                href={route('schedules.index')}
                                className="text-xs font-semibold text-brand-primary hover:text-brand-dark"
                            >
                                Kelola Master Jadwal &rarr;
                            </Link>
                        </div>

                        {/* Konten Tab Hari Ini */}
                        {guruScheduleTab === 'today' && (
                            <div>
                                {guruData.schedule?.today && guruData.schedule.today.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {guruData.schedule.today.map((item, idx) => (
                                            <div
                                                key={item.id ?? idx}
                                                className="rounded-xl border border-line-subtle bg-white p-3.5 shadow-2xs flex flex-col justify-between"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="font-bold text-brand-primary bg-brand-light px-2 py-0.5 rounded-lg border border-brand-sky">
                                                            ⏰ {item.time} WIB
                                                        </span>
                                                        <span className="font-semibold text-slate-700">
                                                            Kelas: {item.class_name}
                                                        </span>
                                                    </div>
                                                    <h5 className="mt-2 text-sm font-bold text-ink-main">
                                                        {item.subject}
                                                    </h5>
                                                    <div className="mt-2 rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-2">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                                                                Topik / Materi Minggu Ini
                                                            </span>
                                                            {item.id && currentWeekStart && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openTopicModal(item, currentWeekStart)}
                                                                    className="text-[11px] font-semibold text-indigo-600 hover:underline"
                                                                >
                                                                    {item.has_weekly_topic ? 'Ubah Topik' : '+ Atur Topik'}
                                                                </button>
                                                            )}
                                                        </div>
                                                        <p
                                                            className={`mt-0.5 text-xs font-semibold ${
                                                                item.has_weekly_topic || item.default_topic
                                                                    ? 'text-slate-800'
                                                                    : 'text-amber-700 italic'
                                                            }`}
                                                        >
                                                            {item.topic || 'Topik belum diatur'}
                                                        </p>
                                                        {item.weekly_topic_notes && (
                                                            <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2">
                                                                {item.weekly_topic_notes}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="mt-2.5 pt-2 border-t border-line-subtle flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span>Ruang: {item.room}</span>
                                                        {item.id && (
                                                            <span
                                                                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                                    item.attendance_done
                                                                        ? 'bg-emerald-100 text-emerald-700'
                                                                        : 'bg-amber-100 text-amber-800'
                                                                }`}
                                                            >
                                                                {item.attendance_done ? 'Absen ✓' : 'Belum Absen'}
                                                            </span>
                                                        )}
                                                        {item.id && item.journal_done && (
                                                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                                                                Jurnal ✓
                                                            </span>
                                                        )}
                                                    </div>
                                                    {item.id && (
                                                        <Link
                                                            href={route('teaching-sessions.show', item.id)}
                                                            className="inline-flex items-center gap-1 rounded-lg bg-brand-primary px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-brand-dark transition"
                                                        >
                                                            Buka Kelas &rarr;
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-6 text-center text-xs text-ink-muted">
                                        Tidak ada jadwal mengajar tatap muka hari ini.
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Konten Tab Mingguan */}
                        {guruScheduleTab === 'weekly' && (
                            <div className="space-y-3">
                                {weekOptions.length > 0 && (
                                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                        {weekOptions.map((w) => (
                                            <button
                                                key={w.week_start_date}
                                                type="button"
                                                onClick={() => setSelectedWeekStart(w.week_start_date)}
                                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition shrink-0 border ${
                                                    (selectedWeekStart || currentWeekStart) === w.week_start_date
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                                        : 'bg-white text-slate-600 border-line-subtle hover:bg-slate-50'
                                                }`}
                                            >
                                                <span>{w.label}</span>
                                                <span className="ml-1.5 text-[10px] opacity-80">({w.range_label})</span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                                    {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((day) => (
                                        <button
                                            key={day}
                                            type="button"
                                            onClick={() => setGuruSelectedDay(day)}
                                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition shrink-0 ${
                                                guruSelectedDay === day
                                                    ? 'bg-brand-primary text-white shadow-2xs'
                                                    : 'bg-white text-slate-600 border border-line-subtle hover:bg-slate-50'
                                            }`}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>

                                <div className="rounded-xl bg-white p-3 border border-line-subtle">
                                    {guruData.schedule?.weekly && guruData.schedule.weekly[guruSelectedDay]?.length ? (
                                        <div className="divide-y divide-line-subtle text-xs">
                                            {guruData.schedule.weekly[guruSelectedDay].map((item, idx) => {
                                                const activeWeek = selectedWeekStart || currentWeekStart;
                                                const wt = activeWeek ? item.weekly_topics?.[activeWeek] : undefined;
                                                const displayTopic = wt?.topic || item.default_topic || 'Topik belum diatur';
                                                const isSet = Boolean(wt?.topic || item.default_topic);
                                                return (
                                                    <div key={item.id ?? idx} className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                        <div>
                                                            <div>
                                                                <span className="font-bold text-ink-main">{item.subject}</span>
                                                                <span className="text-ink-muted ml-2">({item.class_name} • Ruang {item.room})</span>
                                                            </div>
                                                            <div className="mt-1 flex items-center gap-2 flex-wrap">
                                                                <span className={`text-[11px] font-medium ${isSet ? 'text-indigo-700' : 'text-amber-700 italic'}`}>
                                                                    Topik: {displayTopic}
                                                                </span>
                                                                {wt?.notes && (
                                                                    <span className="text-[11px] text-slate-500">
                                                                        — {wt.notes}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                            <span className="font-mono text-brand-primary font-semibold mr-1">
                                                                {item.time} WIB
                                                            </span>
                                                            {item.id && activeWeek && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openTopicModal(item, activeWeek)}
                                                                    className="px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50/70 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                                                                >
                                                                    {wt ? 'Ubah Topik' : '+ Atur Topik'}
                                                                </button>
                                                            )}
                                                            {item.id && (
                                                                <Link
                                                                    href={route('teaching-sessions.show', {
                                                                        schedule: item.id,
                                                                        ...(activeWeek
                                                                            ? { date: getSessionDateForDay(activeWeek, guruSelectedDay) }
                                                                            : {}),
                                                                    })}
                                                                    className="px-2.5 py-1 rounded-lg bg-brand-primary text-[11px] font-semibold text-white hover:bg-brand-dark transition"
                                                                >
                                                                    Buka Kelas &rarr;
                                                                </Link>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <p className="py-4 text-center text-xs text-ink-muted">
                                            Tidak ada jadwal mengajar pada hari {guruSelectedDay}.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* 2C. Card Trial Class & Tugas Lembar Observasi Guru (Hanya yang belum selesai observasi) */}
            <div className="rounded-2xl border border-indigo-200/80 bg-white shadow-2xs overflow-hidden">
                <div className="px-5 py-4 bg-gradient-to-r from-indigo-50/80 via-white to-sky-50/70 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl p-2 rounded-xl bg-indigo-100 text-indigo-700">📋</span>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-bold text-ink-main">
                                    Jadwal Trial Class &amp; Tugas Lembar Observasi
                                </h3>
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                    activeTrialClasses.length > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                    {activeTrialClasses.length > 0 ? `${activeTrialClasses.length} Perlu Diobservasi` : 'Semua Selesai'}
                                </span>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">
                                Daftar sesi Trial Class aktif yang ditugaskan kepada Anda. Silakan isi Lembar Observasi setelah pendampingan selesai.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="p-4 sm:p-5">
                    {activeTrialClasses.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            {activeTrialClasses.map((tc) => {
                                const hasDraft = Boolean(tc.observation_sheet_data);
                                const formattedDate = tc.scheduled_date
                                    ? new Date(tc.scheduled_date).toLocaleDateString('id-ID', {
                                          weekday: 'short',
                                          day: '2-digit',
                                          month: 'short',
                                          year: 'numeric',
                                      })
                                    : 'Belum dijadwalkan';
                                const timeLabel = tc.scheduled_time_start
                                    ? `${String(tc.scheduled_time_start).slice(0, 5)}${tc.scheduled_time_end ? ` - ${String(tc.scheduled_time_end).slice(0, 5)}` : ''} WIB`
                                    : '';

                                return (
                                    <div
                                        key={tc.id}
                                        className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/30 hover:border-indigo-300 transition space-y-3"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <span className="text-[10px] font-mono font-semibold text-slate-400">
                                                    {tc.registration_number} &bull; {tc.target_grade_level?.name || '-'}
                                                </span>
                                                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                                    {tc.student_name}
                                                </h4>
                                                <p className="text-[11px] text-slate-500">
                                                    Ortu: {tc.parent_name}
                                                </p>
                                            </div>

                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                                hasDraft ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700'
                                            }`}>
                                                {hasDraft ? '📝 Draf Tersimpan' : '⏳ Menunggu Observasi'}
                                            </span>
                                        </div>

                                        <div className="text-xs text-slate-600 space-y-1 bg-white/80 p-2.5 rounded-lg border border-slate-100">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-semibold text-indigo-700">
                                                    📅 {formattedDate}
                                                </span>
                                                {timeLabel && (
                                                    <span className="font-mono text-[11px] text-slate-700 font-semibold">
                                                        ⏰ {timeLabel}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-[11px] text-slate-500 flex items-center justify-between">
                                                <span>
                                                    {tc.session_type === 'online' ? '💻 Online / Daring' : `🏫 ${tc.room?.name || 'Tatap Muka'}`}
                                                </span>
                                                {tc.location_notes && <span className="truncate max-w-[160px]">{tc.location_notes}</span>}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 pt-1">
                                            <Link
                                                href={route('trial-classes.show', tc.id)}
                                                className="flex-1 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold text-center transition shadow-2xs"
                                            >
                                                {hasDraft ? '✏️ Lanjutkan Lembar Observasi' : '📋 Isi Lembar Observasi'}
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-6 text-center text-xs text-ink-muted">
                            Tidak ada jadwal Trial Class yang sedang menunggu observasi saat ini.
                        </div>
                    )}
                </div>
            </div>

            {/* 2C. Section History Trial Class Guru (Sudah Selesai Observasi) */}
            <div className="rounded-2xl border border-line-subtle bg-white shadow-2xs overflow-hidden">
                <button
                    type="button"
                    onClick={() => setTrialHistoryOpen(!trialHistoryOpen)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-slate-50/70 transition"
                >
                    <div className="flex items-center gap-3">
                        <span className="text-xl">🗂️</span>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold text-ink-main">
                                    History Trial Class Guru
                                </h4>
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
                                    {historyTrialClasses.length} Selesai
                                </span>
                            </div>
                            <p className="text-xs text-ink-muted">
                                Riwayat sesi Trial Class yang lembar observasinya telah selesai Anda isi.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-xs text-brand-primary font-semibold hidden sm:inline">
                            {trialHistoryOpen ? 'Tutup Riwayat' : 'Lihat Riwayat'}
                        </span>
                        <svg
                            className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
                                trialHistoryOpen ? 'rotate-180' : ''
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </button>

                {trialHistoryOpen && (
                    <div className="border-t border-line-subtle p-4 sm:p-5 bg-slate-50/50">
                        {historyTrialClasses.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-slate-600">
                                    <thead className="bg-white border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500">
                                        <tr>
                                            <th className="py-2 px-3">No. Reg</th>
                                            <th className="py-2 px-3">Calon Siswa</th>
                                            <th className="py-2 px-3">Jenjang</th>
                                            <th className="py-2 px-3">Tanggal Trial</th>
                                            <th className="py-2 px-3">Status</th>
                                            <th className="py-2 px-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {historyTrialClasses.map((tc) => (
                                            <tr key={tc.id} className="hover:bg-slate-50/70">
                                                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                                                    {tc.registration_number}
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    <span className="font-bold text-slate-900 block">{tc.student_name}</span>
                                                    <span className="text-[10px] text-slate-400">Ortu: {tc.parent_name}</span>
                                                </td>
                                                <td className="py-2.5 px-3 text-slate-700">
                                                    {tc.target_grade_level?.name || '-'}
                                                </td>
                                                <td className="py-2.5 px-3 whitespace-nowrap text-slate-700">
                                                    {tc.scheduled_date
                                                        ? new Date(tc.scheduled_date).toLocaleDateString('id-ID', {
                                                              day: '2-digit',
                                                              month: 'short',
                                                              year: 'numeric',
                                                          })
                                                        : '-'}
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                                                        ✓ Observasi Selesai
                                                    </span>
                                                </td>
                                                <td className="py-2.5 px-3 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Link
                                                            href={route('trial-classes.show', tc.id)}
                                                            className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold transition"
                                                        >
                                                            👁️ Lihat Observasi
                                                        </Link>
                                                        <a
                                                            href={route('trial-classes.print-observation', tc.id)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition"
                                                        >
                                                            🖨️ Cetak
                                                        </a>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="py-4 text-center text-xs text-ink-muted">
                                Belum ada riwayat Trial Class yang selesai diobservasi.
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Modal Atur Topik Mengajar Mingguan */}
            <Modal
                show={Boolean(editingTopicItem)}
                onClose={() => setEditingTopicItem(null)}
                maxWidth="lg"
            >
                <form onSubmit={handleSaveTopic} className="p-6 space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-base font-bold text-slate-900">
                            Atur Topik Mengajar Mingguan
                        </h3>
                        {editingTopicItem && (
                            <p className="text-xs text-slate-500 mt-0.5">
                                {editingTopicItem.item.subject} • Kelas {editingTopicItem.item.class_name} ({editingTopicItem.item.time} WIB)
                                {(() => {
                                    const w = weekOptions.find((wk) => wk.week_start_date === editingTopicItem.weekStart);
                                    return w ? ` • ${w.label} (${w.range_label})` : '';
                                })()}
                            </p>
                        )}
                    </div>

                    {availableCurriculumTopics.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <InputLabel htmlFor="subject_topic_id" value="Pilih dari Materi Kurikulum (Opsional)" className="text-xs" />
                                <button
                                    type="button"
                                    disabled={autoFilling}
                                    onClick={handleAutoFillTopics}
                                    className="text-[11px] font-semibold text-indigo-600 hover:underline disabled:opacity-50"
                                >
                                    {autoFilling ? 'Mengisi...' : 'Isi Otomatis 4 Minggu dari Kurikulum'}
                                </button>
                            </div>
                            <select
                                id="subject_topic_id"
                                value={topicForm.data.subject_topic_id}
                                onChange={(e) => {
                                    const id = e.target.value ? Number(e.target.value) : '';
                                    const picked = availableCurriculumTopics.find((t) => t.id === id);
                                    topicForm.setData((prev) => ({
                                        ...prev,
                                        subject_topic_id: id,
                                        topic: picked ? picked.name : prev.topic,
                                        notes: picked?.description && !prev.notes ? picked.description : prev.notes,
                                    }));
                                }}
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">-- Ketik topik manual atau pilih dari Kurikulum --</option>
                                {availableCurriculumTopics.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.code ? `[${t.code}] ` : ''}{t.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <InputLabel htmlFor="weekly_topic_title" value="Topik / Materi Pertemuan *" className="text-xs" />
                        <TextInput
                            id="weekly_topic_title"
                            type="text"
                            className="mt-1 block w-full text-xs"
                            placeholder="Contoh: Persamaan Linear Dua Variabel (Pertemuan 2)"
                            value={topicForm.data.topic}
                            onChange={(e) => topicForm.setData('topic', e.target.value)}
                            required
                        />
                        <InputError message={topicForm.errors.topic} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="weekly_topic_notes" value="Catatan / Sub-Materi (Opsional)" className="text-xs" />
                        <textarea
                            id="weekly_topic_notes"
                            rows={2}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                            placeholder="Catatan persiapan, alat peraga, atau halaman buku..."
                            value={topicForm.data.notes}
                            onChange={(e) => topicForm.setData('notes', e.target.value)}
                        />
                        <InputError message={topicForm.errors.notes} className="mt-1" />
                    </div>

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <SecondaryButton
                            type="button"
                            onClick={() => setEditingTopicItem(null)}
                            className="text-xs"
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={topicForm.processing} className="text-xs">
                            {topicForm.processing ? 'Menyimpan...' : 'Simpan Topik'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

        </div>
    );
}

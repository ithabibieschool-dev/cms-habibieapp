import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';

interface SemesterItem {
    id: number;
    name: string;
    is_active: boolean;
    academic_year?: { id: number; name: string };
}

interface ClubItem {
    id: number;
    name: string;
    category: string;
    instructor_id: number | null;
    room_id: number | null;
    day_of_week: string | null;
    start_time: string | null;
    end_time: string | null;
    start_date?: string | null;
    end_date?: string | null;
    quota: number;
    billing_type?: 'gratis' | 'sekali_bayar' | 'bulanan';
    fee_amount?: number;
    billing_day?: number | null;
    due_day?: number | null;
    cash_account_id?: number | null;
    income_category_id?: number | null;
    description: string | null;
    is_active: boolean;
    active_members_count: number;
    instructor?: { id: number; name: string; nip: string | null } | null;
    room?: { id: number; name: string; code: string } | null;
    cash_account?: { id: number; name: string } | null;
    income_category?: { id: number; code: string; name: string } | null;
}

interface MemberItem {
    id: number;
    student_id: number;
    student_name: string;
    student_nis: string;
    class_name: string;
    predicate: 'A' | 'B' | 'C' | 'D' | null;
    achievement_notes: string | null;
    joined_at: string | null;
    start_date?: string | null;
    end_date?: string | null;
    duration_months?: number | null;
    total_sessions: number;
    hadir_count: number;
    attendance_rate: number;
}

interface AttendanceMapItem {
    student_id: number;
    status: 'hadir' | 'izin' | 'sakit' | 'alpa';
    topic: string | null;
    notes: string | null;
}

interface SessionHistoryItem {
    date: string;
    topic: string | null;
    total_recorded: number;
    total_hadir: number;
}

interface Props extends PageProps {
    semesters: SemesterItem[];
    activeSemester: SemesterItem | null;
    clubs: ClubItem[];
    selectedClub: ClubItem | null;
    members: MemberItem[];
    attendances: Record<number, AttendanceMapItem>;
    sessionHistory: SessionHistoryItem[];
    instructors: Array<{ id: number; name: string; nip: string | null; type: string }>;
    rooms: Array<{ id: number; name: string; code: string }>;
    cashAccounts?: Array<{ id: number; name: string; bank_name?: string | null }>;
    incomeCategories?: Array<{ id: number; code: string; name: string }>;
    customCategories?: string[];
    students: Array<{ id: number; name: string; nis: string; nisn: string | null; current_class?: { id: number; name: string } | null }>;
    stats: {
        total_clubs: number;
        active_clubs: number;
        total_members: number;
    };
    filters: {
        semester_id: number | null;
        club_id: number | null;
        date: string;
    };
}

const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
    olahraga: { label: 'Olahraga & Bela Diri', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    seni_budaya: { label: 'Seni, Musik & Budaya', color: 'bg-purple-50 text-purple-700 border-purple-200' },
    sains_teknologi: { label: 'Sains, Robotik & IT', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    bahasa: { label: 'Bahasa Asing & Literasi', color: 'bg-sky-50 text-sky-700 border-sky-200' },
    lifeskill: { label: 'Lifeskill & Kemandirian', color: 'bg-teal-50 text-teal-700 border-teal-200' },
    keagamaan: { label: 'Tahfidz & Keagamaan', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    kewirausahaan: { label: 'Kriya & Kewirausahaan', color: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);

export default function ExtracurricularIndex({
    semesters,
    activeSemester,
    clubs,
    selectedClub,
    members,
    attendances,
    sessionHistory,
    instructors,
    rooms,
    cashAccounts = [],
    incomeCategories = [],
    customCategories = [],
    students,
    stats,
    filters,
}: Props) {
    const [activeTab, setActiveTab] = useState<'catalog' | 'members' | 'attendance'>('catalog');
    const [showClubModal, setShowClubModal] = useState(false);
    const [editingClub, setEditingClub] = useState<ClubItem | null>(null);
    const [evaluatingMember, setEvaluatingMember] = useState<MemberItem | null>(null);

    const [isCustomCategory, setIsCustomCategory] = useState(false);

    // Form Tambah/Edit Klub
    const clubForm = useForm({
        name: '',
        category: 'sains_teknologi',
        instructor_id: '' as string | number,
        room_id: '' as string | number,
        day_of_week: 'Jumat',
        start_time: '15:00',
        end_time: '17:00',
        start_date: '',
        end_date: '',
        quota: 25,
        billing_type: 'gratis' as 'gratis' | 'sekali_bayar' | 'bulanan',
        fee_amount: 0 as number | string,
        billing_day: 1 as number | string,
        due_day: 10 as number | string,
        cash_account_id: '' as string | number,
        income_category_id: '' as string | number,
        description: '',
        is_active: true,
    });

    const allCategoryKeys = Array.from(
        new Set([...Object.keys(CATEGORY_LABELS), ...customCategories])
    );

    // Form Pendaftaran Anggota
    const memberForm = useForm({
        student_id: '' as string | number,
        semester_id: activeSemester?.id || '',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: '',
        duration_months: '' as string | number,
    });

    // Form Evaluasi Nilai Rapor Ekskul
    const evalForm = useForm({
        predicate: 'A' as 'A' | 'B' | 'C' | 'D',
        achievement_notes: '',
    });

    // State Presensi Mingguan
    const [attDate, setAttDate] = useState(filters.date || new Date().toISOString().slice(0, 10));
    const [attTopic, setAttTopic] = useState('');
    const [attRows, setAttRows] = useState<Array<{ student_id: number; status: 'hadir' | 'izin' | 'sakit' | 'alpa'; notes: string }>>([]);
    const [submittingAtt, setSubmittingAtt] = useState(false);

    useEffect(() => {
        const existingTopics = Object.values(attendances || {}).map((a) => a.topic).filter(Boolean);
        setAttTopic(existingTopics[0] || '');

        setAttRows(
            members.map((m) => {
                const ex = attendances?.[m.student_id];
                return {
                    student_id: m.student_id,
                    status: ex?.status || 'hadir',
                    notes: ex?.notes || '',
                };
            })
        );
    }, [members, attendances, selectedClub?.id, attDate]);

    const handleFilterChange = (newSemesterId?: number | null, newClubId?: number | null, newDate?: string) => {
        router.get(
            route('extracurriculars.index'),
            {
                semester_id: newSemesterId ?? filters.semester_id,
                club_id: newClubId ?? selectedClub?.id,
                date: newDate ?? attDate,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openCreateClub = () => {
        setEditingClub(null);
        setIsCustomCategory(false);
        clubForm.setData({
            name: '',
            category: 'sains_teknologi',
            instructor_id: '',
            room_id: '',
            day_of_week: 'Jumat',
            start_time: '15:00',
            end_time: '17:00',
            start_date: '',
            end_date: '',
            quota: 25,
            billing_type: 'gratis',
            fee_amount: 0,
            billing_day: 1,
            due_day: 10,
            cash_account_id: cashAccounts[0]?.id || '',
            income_category_id: incomeCategories[0]?.id || '',
            description: '',
            is_active: true,
        });
        setShowClubModal(true);
    };

    const openEditClub = (club: ClubItem) => {
        setEditingClub(club);
        setIsCustomCategory(!allCategoryKeys.includes(club.category));
        clubForm.setData({
            name: club.name,
            category: club.category,
            instructor_id: club.instructor_id || '',
            room_id: club.room_id || '',
            day_of_week: club.day_of_week || 'Jumat',
            start_time: club.start_time ? club.start_time.slice(0, 5) : '15:00',
            end_time: club.end_time ? club.end_time.slice(0, 5) : '17:00',
            start_date: club.start_date || '',
            end_date: club.end_date || '',
            quota: club.quota,
            billing_type: club.billing_type || 'gratis',
            fee_amount: club.fee_amount ?? 0,
            billing_day: club.billing_day ?? 1,
            due_day: club.due_day ?? 10,
            cash_account_id: club.cash_account_id || '',
            income_category_id: club.income_category_id || '',
            description: club.description || '',
            is_active: club.is_active,
        });
        setShowClubModal(true);
    };

    const submitClub = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingClub) {
            clubForm.put(route('extracurriculars.update', editingClub.id), {
                onSuccess: () => setShowClubModal(false),
            });
        } else {
            clubForm.post(route('extracurriculars.store'), {
                onSuccess: () => setShowClubModal(false),
            });
        }
    };

    const submitEnroll = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClub || !activeSemester) return;
        memberForm.post(route('extracurriculars.members.store', selectedClub.id), {
            preserveScroll: true,
            onSuccess: () => memberForm.setData('student_id', ''),
        });
    };

    const openEvaluateModal = (member: MemberItem) => {
        setEvaluatingMember(member);
        evalForm.setData({
            predicate: (member.predicate as 'A' | 'B' | 'C' | 'D') || 'A',
            achievement_notes:
                member.achievement_notes ||
                `Aktif mengikuti kegiatan ${selectedClub?.name || 'ekstrakurikuler'} dan menunjukkan penguasaan keterampilan yang sangat baik.`,
        });
    };

    const submitEvaluation = (e: React.FormEvent) => {
        e.preventDefault();
        if (!evaluatingMember) return;
        evalForm.patch(route('extracurriculars.members.evaluate', evaluatingMember.id), {
            preserveScroll: true,
            onSuccess: () => setEvaluatingMember(null),
        });
    };

    const submitAttendance = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClub || !activeSemester || attRows.length === 0) return;
        setSubmittingAtt(true);
        router.post(
            route('extracurriculars.attendances.store', selectedClub.id),
            {
                semester_id: activeSemester.id,
                date: attDate,
                topic: attTopic,
                attendances: attRows,
            },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingAtt(false),
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                (usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen') ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Modul Ekstrakurikuler & Klub Minat Bakat</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Manajemen klub pengembangan diri, alokasi pembina, presensi latihan mingguan, & sinkronisasi predikat rapor
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            value={activeSemester?.id || ''}
                            onChange={(e) => handleFilterChange(Number(e.target.value), selectedClub?.id)}
                            className="rounded-xl border-slate-200 text-xs font-medium text-slate-700 py-2 px-3 shadow-xs focus:ring-indigo-500"
                        >
                            {semesters.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.name} {s.is_active ? '(Aktif)' : ''}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={openCreateClub}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-xs"
                        >
                            <span>+ Buat Klub Ekskul</span>
                        </button>
                    </div>
                </div>
                )
            }
        >
            <Head title="Ekstrakurikuler & Klub" />

            <div className={(usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen')
                ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none'
                : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'
            }>
                {(usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen') && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            ⚽ EKSTRAKURIKULER &amp; KLUB MINAT BAKAT
                        </span>
                        <div className="flex items-center gap-1.5">
                            <select
                                value={activeSemester?.id || ''}
                                onChange={(e) => handleFilterChange(Number(e.target.value), selectedClub?.id)}
                                className="rounded-sm border-slate-300 text-[11px] font-semibold py-1 px-2 bg-white"
                            >
                                {semesters.map((s) => (
                                    <option key={s.id} value={s.id}>{s.name} {s.is_active ? '(Aktif)' : ''}</option>
                                ))}
                            </select>
                            <button type="button" onClick={openCreateClub} className="px-2.5 py-1 text-[11px] font-bold rounded-sm bg-blue-600 text-white hover:bg-blue-700">
                                + Buat Klub
                            </button>
                        </div>
                    </div>
                )}
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                        <span className="text-xs font-medium text-slate-500">Total Klub Ekstrakurikuler</span>
                        <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total_clubs} Klub</div>
                        <span className="text-[11px] text-emerald-600 font-medium">{stats.active_clubs} klub berstatus aktif</span>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                        <span className="text-xs font-medium text-slate-500">Total Peserta Terdaftar</span>
                        <div className="text-2xl font-extrabold text-indigo-600 mt-1">{stats.total_members} Siswa</div>
                        <span className="text-[11px] text-slate-400">Semester: {activeSemester?.name || '-'}</span>
                    </div>
                    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
                        <span className="text-xs font-medium text-slate-500">Klub Sedang Dipilih</span>
                        <div className="text-base font-bold text-slate-900 mt-1 truncate">
                            {selectedClub ? selectedClub.name : 'Belum ada klub'}
                        </div>
                        <span className="text-[11px] text-slate-500">
                            Pembina: {selectedClub?.instructor?.name || 'Belum dialokasikan'}
                        </span>
                    </div>
                </div>

                {/* Tab Navigation & Club Selector */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2 overflow-x-auto">
                        <button
                            type="button"
                            onClick={() => setActiveTab('catalog')}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                activeTab === 'catalog'
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            1. Katalog Klub ({clubs.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('members')}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                activeTab === 'members'
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            2. Anggota & Nilai Rapor ({members.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('attendance')}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                activeTab === 'attendance'
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            3. Presensi Latihan Mingguan
                        </button>
                    </div>

                    {clubs.length > 0 && (
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500">Pilih Klub:</span>
                            <select
                                value={selectedClub?.id || ''}
                                onChange={(e) => handleFilterChange(activeSemester?.id, Number(e.target.value))}
                                className="rounded-xl border-slate-200 text-xs font-semibold text-slate-800 py-1.5 px-3"
                            >
                                {clubs.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({c.active_members_count}/{c.quota})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {/* TAB 1: KATALOG KLUB */}
                {activeTab === 'catalog' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {clubs.map((club) => {
                            const catInfo = CATEGORY_LABELS[club.category] || {
                                label: club.category,
                                color: 'bg-slate-50 text-slate-700 border-slate-200',
                            };
                            const isFull = club.quota > 0 && club.active_members_count >= club.quota;

                            return (
                                <div
                                    key={club.id}
                                    className={`bg-white rounded-2xl border p-5 shadow-xs transition flex flex-col justify-between ${
                                        selectedClub?.id === club.id ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-slate-100'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${catInfo.color}`}>
                                                    {catInfo.label}
                                                </span>
                                                <span
                                                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                                                        club.billing_type === 'bulanan'
                                                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                                                            : club.billing_type === 'sekali_bayar'
                                                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                            : 'bg-slate-50 text-slate-600 border-slate-200'
                                                    }`}
                                                >
                                                    {club.billing_type === 'bulanan'
                                                        ? `${formatRupiah(club.fee_amount || 0)}/bln`
                                                        : club.billing_type === 'sekali_bayar'
                                                        ? `${formatRupiah(club.fee_amount || 0)} (Sekali)`
                                                        : 'Gratis'}
                                                </span>
                                            </div>
                                            <span
                                                className={`px-2 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${
                                                    club.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                                                }`}
                                            >
                                                {club.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>

                                        <h3 className="text-base font-bold text-slate-900 mt-3">{club.name}</h3>
                                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                            {club.description || 'Kegiatan pengembangan bakat dan minat terstruktur.'}
                                        </p>

                                        <div className="mt-4 space-y-1.5 text-xs text-slate-600 border-t border-slate-100 pt-3">
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Pembina / Pelatih:</span>
                                                <span className="font-semibold text-slate-800">
                                                    {club.instructor?.name || 'Belum ditentukan'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Jadwal Latihan:</span>
                                                <span className="font-semibold text-slate-800">
                                                    {club.day_of_week || '-'}, {club.start_time?.slice(0, 5) || '--:--'} -{' '}
                                                    {club.end_time?.slice(0, 5) || '--:--'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-slate-400">Ruang / Lokasi:</span>
                                                <span className="font-semibold text-slate-800">{club.room?.name || 'Lapangan Utama'}</span>
                                            </div>
                                            <div className="flex justify-between items-center pt-1">
                                                <span className="text-slate-400">Kuota Peserta:</span>
                                                <span className={`font-bold ${isFull ? 'text-rose-600' : 'text-indigo-600'}`}>
                                                    {club.active_members_count} / {club.quota} Siswa {isFull ? '(Penuh)' : ''}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                handleFilterChange(activeSemester?.id, club.id);
                                                setActiveTab('members');
                                            }}
                                            className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition"
                                        >
                                            Kelola Anggota & Nilai
                                        </button>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => openEditClub(club)}
                                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm(`Hapus klub ${club.name}?`)) {
                                                        router.delete(route('extracurriculars.destroy', club.id));
                                                    }
                                                }}
                                                className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs text-rose-600 hover:bg-rose-50"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {clubs.length === 0 && (
                            <div className="col-span-full bg-white rounded-2xl border border-slate-100 p-10 text-center">
                                <p className="text-sm font-semibold text-slate-700">Belum ada katalog klub ekstrakurikuler.</p>
                                <p className="text-xs text-slate-400 mt-1">Klik tombol "+ Buat Klub Ekskul" di kanan atas untuk memulai.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: ANGGOTA & PENILAIAN RAPOR */}
                {activeTab === 'members' && selectedClub && (
                    <div className="space-y-4">
                        {/* Form Pendaftaran Siswa ke Klub */}
                        <form
                            onSubmit={submitEnroll}
                            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs space-y-3"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                                <div className="md:col-span-5">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Daftarkan Siswa ke {selectedClub.name} (Kuota: {selectedClub.active_members_count}/{selectedClub.quota})
                                    </label>
                                    <select
                                        value={memberForm.data.student_id}
                                        onChange={(e) => {
                                            memberForm.setData((prev) => ({
                                                ...prev,
                                                student_id: e.target.value,
                                                semester_id: activeSemester?.id || '',
                                            }));
                                        }}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    >
                                        <option value="">-- Pilih Siswa Aktif --</option>
                                        {students.map((st) => (
                                            <option key={st.id} value={st.id}>
                                                {st.nis} - {st.name} ({st.current_class?.name || 'Tanpa Kelas'})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Durasi Ikut</label>
                                    <select
                                        value={memberForm.data.duration_months}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            memberForm.setData((prev) => ({
                                                ...prev,
                                                duration_months: val ? Number(val) : '',
                                                end_date: val ? '' : prev.end_date,
                                            }));
                                        }}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        <option value="">Ikuti Program / TA</option>
                                        <option value="1">1 Bulan</option>
                                        <option value="2">2 Bulan</option>
                                        <option value="3">3 Bulan</option>
                                        <option value="6">6 Bulan</option>
                                        <option value="12">12 Bulan</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Mulai Ikut</label>
                                    <input
                                        type="date"
                                        value={memberForm.data.start_date}
                                        onChange={(e) => memberForm.setData('start_date', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Selesai (Opsional)</label>
                                    <input
                                        type="date"
                                        value={memberForm.data.end_date}
                                        disabled={Boolean(memberForm.data.duration_months)}
                                        onChange={(e) => memberForm.setData('end_date', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3 disabled:bg-slate-50"
                                    />
                                </div>

                                <div className="md:col-span-1">
                                    <button
                                        type="submit"
                                        disabled={memberForm.processing}
                                        className="w-full px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
                                    >
                                        + Daftar
                                    </button>
                                </div>
                            </div>
                            {memberForm.errors.student_id && (
                                <p className="text-xs text-rose-600">{memberForm.errors.student_id}</p>
                            )}
                            {selectedClub.billing_type === 'bulanan' && (
                                <p className="text-[11px] text-sky-700">
                                    Ekskul bertipe <strong>Bulanan</strong>: jumlah tagihan bulanan di /billing akan mengikuti durasi atau tanggal selesai di atas.
                                </p>
                            )}
                        </form>

                        {/* Tabel Anggota & Predikat Rapor */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Daftar Anggota & Nilai Predikat Rapor — {selectedClub.name}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Nilai predikat dan catatan capaian di bawah ini otomatis terintegrasi ke Bagian C Rapor Digital Siswa.
                                    </p>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                                        <tr>
                                            <th className="p-3">Siswa</th>
                                            <th className="p-3">Kelas</th>
                                            <th className="p-3 text-center">Kehadiran Latihan</th>
                                            <th className="p-3 text-center">Predikat Rapor</th>
                                            <th className="p-3">Deskripsi Capaian Rapor</th>
                                            <th className="p-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {members.map((m) => (
                                            <tr key={m.id} className="hover:bg-slate-50/60">
                                                <td className="p-3 font-semibold text-slate-900">
                                                    {m.student_name}
                                                    <span className="block text-[10px] font-mono text-slate-400">NIS: {m.student_nis}</span>
                                                    {(m.start_date || m.end_date || m.duration_months) && (
                                                        <span className="block text-[10px] text-indigo-600 font-medium mt-0.5">
                                                            {m.duration_months ? `${m.duration_months} Bulan • ` : ''}
                                                            {m.start_date || m.joined_at || '-'} s/d {m.end_date || 'Selesai'}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-slate-600">{m.class_name}</td>
                                                <td className="p-3 text-center">
                                                    <span className="font-bold text-slate-800">{m.attendance_rate}%</span>
                                                    <span className="block text-[10px] text-slate-400">
                                                        ({m.hadir_count}/{m.total_sessions} sesi)
                                                    </span>
                                                </td>
                                                <td className="p-3 text-center">
                                                    {m.predicate ? (
                                                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-extrabold">
                                                            {m.predicate}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400">-</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-slate-600 max-w-md">
                                                    {m.achievement_notes || (
                                                        <span className="italic text-slate-400">Belum diisi</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right space-x-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEvaluateModal(m)}
                                                        className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100"
                                                    >
                                                        Nilai Rapor
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (confirm(`Keluarkan ${m.student_name} dari klub ini?`)) {
                                                                router.delete(route('extracurriculars.members.destroy', m.id), {
                                                                    preserveScroll: true,
                                                                });
                                                            }
                                                        }}
                                                        className="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50"
                                                    >
                                                        Hapus
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {members.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="p-8 text-center text-slate-400">
                                                    Belum ada anggota siswa yang terdaftar di klub ini pada semester ini.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 3: PRESENSI LATIHAN MINGGUAN */}
                {activeTab === 'attendance' && selectedClub && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <form onSubmit={submitAttendance} className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-xs p-5 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Input Presensi Latihan Mingguan — {selectedClub.name}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Pilih tanggal sesi latihan dan tandai kehadiran anggota klub
                                    </p>
                                </div>
                                <input
                                    type="date"
                                    value={attDate}
                                    onChange={(e) => {
                                        setAttDate(e.target.value);
                                        handleFilterChange(activeSemester?.id, selectedClub.id, e.target.value);
                                    }}
                                    className="rounded-xl border-slate-200 text-xs font-semibold py-1.5 px-3"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Topik / Materi Latihan Sesi Ini</label>
                                <input
                                    type="text"
                                    value={attTopic}
                                    onChange={(e) => setAttTopic(e.target.value)}
                                    placeholder="Contoh: Teknik Dasar Dribbling / Perakitan Sensor Ultrasonik..."
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                />
                            </div>

                            <div className="overflow-x-auto border border-slate-100 rounded-xl">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                                        <tr>
                                            <th className="p-2.5">Nama Siswa</th>
                                            <th className="p-2.5 text-center">Status Kehadiran</th>
                                            <th className="p-2.5">Catatan Pelatih</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {members.map((m, idx) => {
                                            const row = attRows[idx] || { student_id: m.student_id, status: 'hadir', notes: '' };
                                            return (
                                                <tr key={m.student_id}>
                                                    <td className="p-2.5 font-semibold text-slate-800">
                                                        {m.student_name}
                                                        <span className="block text-[10px] text-slate-400">{m.class_name}</span>
                                                    </td>
                                                    <td className="p-2.5 text-center">
                                                        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                                                            {(['hadir', 'izin', 'sakit', 'alpa'] as const).map((st) => (
                                                                <button
                                                                    key={st}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const next = [...attRows];
                                                                        next[idx] = { ...row, status: st };
                                                                        setAttRows(next);
                                                                    }}
                                                                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition ${
                                                                        row.status === st
                                                                            ? st === 'hadir'
                                                                                ? 'bg-emerald-600 text-white'
                                                                                : st === 'alpa'
                                                                                ? 'bg-rose-600 text-white'
                                                                                : 'bg-amber-500 text-white'
                                                                            : 'text-slate-500 hover:text-slate-800'
                                                                    }`}
                                                                >
                                                                    {st}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="p-2.5">
                                                        <input
                                                            type="text"
                                                            value={row.notes}
                                                            onChange={(e) => {
                                                                const next = [...attRows];
                                                                next[idx] = { ...row, notes: e.target.value };
                                                                setAttRows(next);
                                                            }}
                                                            placeholder="Catatan singkat..."
                                                            className="w-full rounded-lg border-slate-200 text-xs py-1 px-2"
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={submittingAtt || members.length === 0}
                                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                                >
                                    {submittingAtt ? 'Menyimpan...' : 'Simpan Presensi Latihan'}
                                </button>
                            </div>
                        </form>

                        {/* Riwayat Sesi Latihan */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5">
                            <h3 className="text-sm font-bold text-slate-900 mb-3">Riwayat Sesi Latihan</h3>
                            <div className="space-y-2.5">
                                {sessionHistory.map((sh) => (
                                    <button
                                        key={sh.date}
                                        type="button"
                                        onClick={() => {
                                            setAttDate(sh.date);
                                            handleFilterChange(activeSemester?.id, selectedClub.id, sh.date);
                                        }}
                                        className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition"
                                    >
                                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                                            <span>{sh.date}</span>
                                            <span className="text-emerald-600">
                                                {sh.total_hadir}/{sh.total_recorded} Hadir
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-1 truncate">
                                            {sh.topic || 'Latihan Rutin Mingguan'}
                                        </p>
                                    </button>
                                ))}
                                {sessionHistory.length === 0 && (
                                    <p className="text-xs text-slate-400 text-center py-6">
                                        Belum ada riwayat presensi latihan pada semester ini.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL TAMBAH / EDIT KLUB */}
            {showClubModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-4 my-8">
                        <h3 className="text-base font-bold text-slate-900">
                            {editingClub ? 'Edit Klub Ekstrakurikuler / Lifeskill' : 'Tambah Klub Ekstrakurikuler / Lifeskill'}
                        </h3>
                        <form onSubmit={submitClub} className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Nama Klub / Kegiatan *</label>
                                <input
                                    type="text"
                                    value={clubForm.data.name}
                                    onChange={(e) => clubForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Robotik, Bahasa Jepang, Public Speaking"
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Kategori *</label>
                                    <select
                                        value={isCustomCategory ? '__custom__' : clubForm.data.category}
                                        onChange={(e) => {
                                            if (e.target.value === '__custom__') {
                                                setIsCustomCategory(true);
                                                clubForm.setData('category', '');
                                            } else {
                                                setIsCustomCategory(false);
                                                clubForm.setData('category', e.target.value);
                                            }
                                        }}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        {allCategoryKeys.map((k) => (
                                            <option key={k} value={k}>
                                                {CATEGORY_LABELS[k]?.label || k}
                                            </option>
                                        ))}
                                        <option value="__custom__">+ Kategori Custom Lainnya...</option>
                                    </select>
                                    {isCustomCategory && (
                                        <input
                                            type="text"
                                            value={clubForm.data.category}
                                            onChange={(e) => clubForm.setData('category', e.target.value)}
                                            placeholder="Ketik nama kategori custom..."
                                            className="mt-2 w-full rounded-xl border-indigo-300 text-xs py-2 px-3"
                                            required
                                        />
                                    )}
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Kuota Maksimal</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={clubForm.data.quota}
                                        onChange={(e) => clubForm.setData('quota', Number(e.target.value))}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Pembina / Instruktur</label>
                                    <select
                                        value={clubForm.data.instructor_id}
                                        onChange={(e) => clubForm.setData('instructor_id', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        <option value="">-- Pilih Pembina --</option>
                                        {instructors.map((ins) => (
                                            <option key={ins.id} value={ins.id}>
                                                {ins.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Ruang / Lokasi</label>
                                    <select
                                        value={clubForm.data.room_id}
                                        onChange={(e) => clubForm.setData('room_id', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        <option value="">-- Pilih Ruangan --</option>
                                        {rooms.map((r) => (
                                            <option key={r.id} value={r.id}>
                                                {r.name} ({r.code})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Hari Latihan</label>
                                    <select
                                        value={clubForm.data.day_of_week}
                                        onChange={(e) => clubForm.setData('day_of_week', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((d) => (
                                            <option key={d} value={d}>
                                                {d}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Jam Mulai</label>
                                    <input
                                        type="time"
                                        value={clubForm.data.start_time}
                                        onChange={(e) => clubForm.setData('start_time', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Jam Selesai</label>
                                    <input
                                        type="time"
                                        value={clubForm.data.end_time}
                                        onChange={(e) => clubForm.setData('end_time', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Tanggal Mulai Program (Opsional)</label>
                                    <input
                                        type="date"
                                        value={clubForm.data.start_date}
                                        onChange={(e) => clubForm.setData('start_date', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Tanggal Selesai Program (Opsional)</label>
                                    <input
                                        type="date"
                                        value={clubForm.data.end_date}
                                        onChange={(e) => clubForm.setData('end_date', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Deskripsi Kegiatan</label>
                                <textarea
                                    rows={2}
                                    value={clubForm.data.description}
                                    onChange={(e) => clubForm.setData('description', e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                />
                            </div>

                            {/* Pengaturan Biaya Ekskul */}
                            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 space-y-3">
                                <div className="font-bold text-indigo-900">
                                    Skema Biaya &amp; Penagihan Otomatis
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-semibold text-slate-700 mb-1">Tipe Pembayaran *</label>
                                        <select
                                            value={clubForm.data.billing_type}
                                            onChange={(e) => {
                                                const val = e.target.value as 'gratis' | 'sekali_bayar' | 'bulanan';
                                                clubForm.setData((prev) => ({
                                                    ...prev,
                                                    billing_type: val,
                                                    fee_amount: val === 'gratis' ? 0 : prev.fee_amount,
                                                }));
                                            }}
                                            className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        >
                                            <option value="gratis">Gratis (Tanpa Biaya)</option>
                                            <option value="sekali_bayar">Sekali Bayar (Per Semester/Pendaftaran)</option>
                                            <option value="bulanan">Bulanan (Otomatis Tiap Bulan)</option>
                                        </select>
                                    </div>
                                    {clubForm.data.billing_type !== 'gratis' && (
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Nominal Biaya (Rp) *</label>
                                            <input
                                                type="number"
                                                min={0}
                                                required
                                                value={clubForm.data.fee_amount}
                                                onChange={(e) => clubForm.setData('fee_amount', e.target.value)}
                                                className="w-full rounded-xl border-slate-200 text-xs py-2 px-3 font-mono"
                                            />
                                        </div>
                                    )}
                                </div>

                                {clubForm.data.billing_type !== 'gratis' && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Rekening Kas Masuk</label>
                                            <select
                                                value={clubForm.data.cash_account_id}
                                                onChange={(e) => clubForm.setData('cash_account_id', e.target.value)}
                                                className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                            >
                                                <option value="">-- Otomatis --</option>
                                                {cashAccounts.map((acc) => (
                                                    <option key={acc.id} value={acc.id}>
                                                        {acc.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Kategori Pemasukan</label>
                                            <select
                                                value={clubForm.data.income_category_id}
                                                onChange={(e) => clubForm.setData('income_category_id', e.target.value)}
                                                className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                            >
                                                <option value="">-- Otomatis --</option>
                                                {incomeCategories.map((ic) => (
                                                    <option key={ic.id} value={ic.id}>
                                                        {ic.code} - {ic.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                )}

                                {clubForm.data.billing_type === 'bulanan' && (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Tanggal Tagih (1–28)</label>
                                            <input
                                                type="number"
                                                min={1}
                                                max={28}
                                                value={clubForm.data.billing_day}
                                                onChange={(e) => clubForm.setData('billing_day', e.target.value)}
                                                className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Deadline / Tempo (Tgl 1–28)</label>
                                            <input
                                                type="number"
                                                min={1}
                                                max={28}
                                                value={clubForm.data.due_day}
                                                onChange={(e) => clubForm.setData('due_day', e.target.value)}
                                                className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                            />
                                        </div>
                                    </div>
                                )}

                                {clubForm.data.billing_type !== 'gratis' && (
                                    <p className="text-[11px] text-indigo-700">
                                        Siswa yang didaftarkan ke ekskul ini akan otomatis dibuatkan tagihannya di menu Tagihan &amp; Pembayaran (/billing).
                                    </p>
                                )}
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowClubModal(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={clubForm.processing}
                                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
                                >
                                    Simpan Klub
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL EVALUASI NILAI PREDIKAT RAPOR */}
            {evaluatingMember && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                        <div>
                            <h3 className="text-base font-bold text-slate-900">
                                Penilaian Rapor Ekstrakurikuler — {evaluatingMember.student_name}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Klub: {selectedClub?.name} • Kehadiran: {evaluatingMember.attendance_rate}%
                            </p>
                        </div>
                        <form onSubmit={submitEvaluation} className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Predikat Capaian</label>
                                <select
                                    value={evalForm.data.predicate}
                                    onChange={(e) => evalForm.setData('predicate', e.target.value as 'A' | 'B' | 'C' | 'D')}
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3 font-semibold"
                                >
                                    <option value="A">A — Sangat Baik (Istimewa)</option>
                                    <option value="B">B — Baik (Tuntas)</option>
                                    <option value="C">C — Cukup</option>
                                    <option value="D">D — Perlu Pembinaan</option>
                                </select>
                            </div>
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Deskripsi Capaian untuk Lembar Rapor</label>
                                <textarea
                                    rows={3}
                                    value={evalForm.data.achievement_notes}
                                    onChange={(e) => evalForm.setData('achievement_notes', e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEvaluatingMember(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={evalForm.processing}
                                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
                                >
                                    Simpan ke Rapor
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}


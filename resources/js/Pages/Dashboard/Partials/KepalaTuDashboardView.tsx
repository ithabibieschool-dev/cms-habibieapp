import CompleteInquiryModal from '@/Pages/TrialClass/Partials/CompleteInquiryModal';
import EditLeadModal from '@/Pages/TrialClass/Partials/EditLeadModal';
import ScheduleModal from '@/Pages/TrialClass/Partials/ScheduleModal';
import { GradeLevel, TrialClassItem, User } from '@/types';
import { can } from '@/Utils/authorization';
import { Link, router } from '@inertiajs/react';
import React, { useState } from 'react';

export interface KepalaTuStats {
    last_updated_at?: string;
    school_pulse?: {
        employees_present_today: number;
        total_employees: number;
        students_present_today: number;
        total_active_students: number;
        total_capacity: number;
        trial_classes_today: number;
    };
    finance: {
        total_cash_balance: number;
        monthly_cash_in: number;
        monthly_cash_out: number;
        total_unpaid_amount: number;
        pending_reimbursements: number;
        cash_pockets?: Array<{
            id: number;
            name: string;
            type: string;
            bank_name?: string | null;
            account_number?: string | null;
            entity_scope: string;
            current_balance: number;
        }>;
    };
    students: {
        total_active: number;
        trial_inquiries: number;
        trial_active: number;
        pending_re_registrations: number;
    };
    hr: {
        total_employees: number;
        present_today: number;
        pending_leaves: number;
    };
    academic: {
        active_year: string;
        active_semester: string;
        total_classes: number;
        total_rooms: number;
    };
    letters: {
        incoming_total: number;
        official_total: number;
        pending_disposition: number;
    };
    parents: {
        total_parent_accounts: number;
        pending_student_leaves: number;
        parent_inquiries: number;
    };
    pending_employee_leaves: Array<{
        id: number;
        leave_type: string;
        start_date: string;
        end_date: string;
        total_days: number;
        reason?: string | null;
        employee?: { id: number; name: string; position?: string | null } | null;
    }>;
    pending_student_leaves: Array<{
        id: number;
        permission_type: string;
        start_date: string;
        end_date: string;
        reason?: string | null;
        student?: { id: number; name: string; nis?: string | null } | null;
    }>;
    recent_incoming_letters: Array<{
        id: number;
        reference_number?: string | null;
        sender: string;
        subject: string;
        received_date: string;
        urgency?: string | null;
        status: string;
    }>;
    pending_admissions?: TrialClassItem[];
    trial_class_options?: {
        grade_levels: GradeLevel[];
        teachers: Array<{ id: number; name: string; nip?: string | null; specialization?: string | null }>;
        rooms: Array<{ id: number; name: string; code?: string | null }>;
    };
}

const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0);

export default function KepalaTuDashboardView({
    user,
    stats,
}: {
    user?: User;
    stats: KepalaTuStats;
}) {
    const [taskTab, setTaskTab] = useState<'admissions' | 'employee_leaves' | 'student_leaves' | 'letters'>('admissions');
    const [processingKey, setProcessingKey] = useState<string | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [setupOpen, setSetupOpen] = useState(false);
    const [completeInquiryTarget, setCompleteInquiryTarget] = useState<TrialClassItem | null>(null);
    const [editLeadTarget, setEditLeadTarget] = useState<TrialClassItem | null>(null);
    const [scheduleTarget, setScheduleTarget] = useState<TrialClassItem | null>(null);

    const formatWa = (phone?: string | null) => {
        let clean = (phone || '').replace(/[^0-9]/g, '');
        if (clean.startsWith('0')) clean = '62' + clean.slice(1);
        return `https://wa.me/${clean}`;
    };

    const handleRefresh = () => {
        setIsRefreshing(true);
        router.reload({
            only: ['dashboardData'],
            onFinish: () => setIsRefreshing(false),
        });
    };

    const handleApproveEmployeeLeave = (id: number) => {
        setProcessingKey(`emp-leave-${id}`);
        router.patch(route('employee-leaves.approve', id), {}, {
            preserveScroll: true,
            onFinish: () => setProcessingKey(null),
        });
    };

    const handleApproveStudentLeave = (id: number) => {
        setProcessingKey(`stu-leave-${id}`);
        router.patch(route('student-leaves.approve', id), {}, {
            preserveScroll: true,
            onFinish: () => setProcessingKey(null),
        });
    };

    const pulse = stats.school_pulse;
    const cashPockets = stats.finance.cash_pockets || [];
    const empLeaves = stats.pending_employee_leaves || [];
    const stuLeaves = stats.pending_student_leaves || [];
    const incomingLetters = stats.recent_incoming_letters || [];
    const admissionsList = stats.pending_admissions || [];
    const totalPendingTasks =
        admissionsList.length + empLeaves.length + stuLeaves.length + incomingLetters.length;

    const getAdmissionTaskMeta = (adm: NonNullable<KepalaTuStats['pending_admissions']>[number]) => {
        if (adm.status === 'inquiry') {
            return { stage: 'Minat Ortu', task: 'Hubungi Ortu & Lengkapi Data', badge: 'bg-amber-100 text-amber-800' };
        }
        return { stage: 'Pendaftaran Baru', task: 'Jadwalkan Trial Class', badge: 'bg-brand-light text-brand-primary' };
    };

    const setupShortcuts = [
        {
            title: 'Akun Rekening Bank & Kas',
            desc: 'Kelola rekening bank sekolah, kas tunai, dan pengaturan kas.',
            href: route('finance.settings.index'),
            visible: true,
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
            ),
        },
        {
            title: 'Manajemen Cabang Sekolah',
            desc: 'Atur unit cabang/kampus dan lokasi operasional.',
            href: route('settings.branches.index'),
            visible: true,
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
            ),
        },
        {
            title: 'Komponen Biaya Masuk',
            desc: 'Konfigurasi uang pangkal, pendaftaran, dan syarat masuk.',
            href: route('admission-fee-components.index'),
            visible: true,
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
                </svg>
            ),
        },
        {
            title: 'Master Akademik & Kelas',
            desc: 'Siapkan tahun ajaran, semester aktif, jenjang, dan kelas.',
            href: route('academic.index'),
            visible: true,
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 14l9-5-9-5-9 5 9 5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
            ),
        },
        {
            title: 'Persiapan Pembelajaran',
            desc: 'Atur jadwal guru, wali kelas, mapel, dan kelas murid.',
            href: route('learning-preparation.index'),
            visible: true,
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            ),
        },
        {
            title: 'HS Curriculum & Action',
            desc: 'Petakan kurikulum, kategori, mapel, hingga topik siswa.',
            href: route('hs-curriculum.index'),
            visible: true,
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
            ),
        },
        {
            title: 'Manajemen Ruangan',
            desc: 'Atur daftar ruang kelas, kapasitas, dan fasilitas.',
            href: route('rooms.index'),
            visible: true,
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            ),
        },
        {
            title: 'Profil Sekolah & Sistem',
            desc: 'Lengkapi identitas lembaga, logo, CMS, dan pengaturan umum.',
            href: route('settings.index'),
            visible: user ? can(user, 'settings.manage') : false,
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                </svg>
            ),
        },
    ].filter((s) => s.visible);

    return (
        <div className="space-y-4 sm:space-y-6 animate-fadeIn">
            {/* 1. Hero Banner + Kondisi Sekolah Real-Time */}
            <div className="rounded-2xl border border-line-subtle bg-white shadow-2xs overflow-hidden">
                <div className="bg-gradient-to-r from-brand-dark via-[#004B82] to-brand-primary p-4 sm:p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                                <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
                                <span>Kepala Tata Usaha</span>
                            </span>
                            <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                                TA {stats.academic.active_year} &bull; {stats.academic.active_semester}
                            </span>
                        </div>
                        <h1 className="text-lg sm:text-2xl font-bold tracking-tight">
                            {user?.name ? `Selamat Bertugas, ${user.name}` : 'Pusat Kendali Tata Usaha'}
                        </h1>
                        <p className="text-xs text-sky-100">
                            Pantau antrean persetujuan, arus kas, dan operasional sekolah secara real-time.
                            {stats.last_updated_at ? ` Diperbarui ${stats.last_updated_at}.` : ''}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="w-full md:w-auto justify-center inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white text-brand-dark hover:bg-brand-light hover:text-brand-primary text-xs font-semibold shadow-2xs transition shrink-0 disabled:opacity-70"
                    >
                        <svg
                            className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>{isRefreshing ? 'Memuat...' : 'Refresh Kondisi'}</span>
                    </button>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-50/80 border border-line-subtle">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted block">
                            Presensi Pegawai
                        </span>
                        <span className="text-lg font-black text-ink-main mt-0.5 block">
                            {pulse?.employees_present_today ?? stats.hr.present_today} / {pulse?.total_employees ?? stats.hr.total_employees}
                        </span>
                        <span className="text-[11px] text-ink-muted block">Hadir hari ini</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50/80 border border-line-subtle">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted block">
                            Siswa &amp; Kapasitas
                        </span>
                        <span className="text-lg font-black text-brand-primary mt-0.5 block">
                            {pulse?.total_active_students ?? stats.students.total_active} / {pulse?.total_capacity ?? 0}
                        </span>
                        <span className="text-[11px] text-ink-muted block">
                            {pulse?.students_present_today ?? 0} hadir hari ini
                        </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                            Trial &amp; Minat Ortu
                        </span>
                        <span className="text-lg font-black text-ink-main mt-0.5 block">
                            {pulse?.trial_classes_today ?? 0} Hari Ini
                        </span>
                        <span className="text-[11px] text-amber-800 block">
                            {stats.students.trial_inquiries} minat ortu menunggu
                        </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                            Antrean Tindak Lanjut
                        </span>
                        <span className="text-lg font-black text-emerald-800 mt-0.5 block">
                            {totalPendingTasks} Item
                        </span>
                        <span className="text-[11px] text-emerald-700 block">
                            {stats.academic.total_classes} rombel aktif
                        </span>
                    </div>
                </div>
            </div>

            {/* 2. Prioritas Utama: Antrean Tindak Lanjut Tata Usaha */}
            <div className="bg-white rounded-2xl border border-line-subtle shadow-2xs overflow-hidden">
                <div className="px-4 sm:px-5 py-4 bg-slate-50/70 border-b border-line-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="p-2.5 rounded-xl bg-brand-light text-brand-primary shrink-0">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                        </span>
                        <div>
                            <h3 className="text-sm font-bold text-ink-main">
                                Antrean Tindak Lanjut Tata Usaha
                            </h3>
                            <p className="text-xs text-ink-muted">
                                Penerimaan siswa, persetujuan cuti pegawai, izin siswa, dan surat masuk terbaru.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 bg-white p-1 rounded-xl border border-line-subtle text-xs">
                        <button
                            type="button"
                            onClick={() => setTaskTab('admissions')}
                            className={`shrink-0 px-3 py-2 min-h-[38px] rounded-lg font-bold transition ${
                                taskTab === 'admissions' ? 'bg-brand-primary text-white shadow-2xs' : 'text-ink-muted hover:bg-slate-50 hover:text-ink-main'
                            }`}
                        >
                            Penerimaan ({admissionsList.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTaskTab('employee_leaves')}
                            className={`shrink-0 px-3 py-2 min-h-[38px] rounded-lg font-bold transition ${
                                taskTab === 'employee_leaves' ? 'bg-brand-primary text-white shadow-2xs' : 'text-ink-muted hover:bg-slate-50 hover:text-ink-main'
                            }`}
                        >
                            Cuti Pegawai ({empLeaves.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTaskTab('student_leaves')}
                            className={`shrink-0 px-3 py-2 min-h-[38px] rounded-lg font-bold transition ${
                                taskTab === 'student_leaves' ? 'bg-brand-primary text-white shadow-2xs' : 'text-ink-muted hover:bg-slate-50 hover:text-ink-main'
                            }`}
                        >
                            Izin Siswa ({stuLeaves.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTaskTab('letters')}
                            className={`shrink-0 px-3 py-2 min-h-[38px] rounded-lg font-bold transition ${
                                taskTab === 'letters' ? 'bg-brand-primary text-white shadow-2xs' : 'text-ink-muted hover:bg-slate-50 hover:text-ink-main'
                            }`}
                        >
                            Surat Masuk ({incomingLetters.length})
                        </button>
                    </div>
                </div>

                <div className="p-4 sm:p-5">
                    {taskTab === 'admissions' && (
                        admissionsList.length > 0 ? (
                            <div className="divide-y divide-line-subtle">
                                {admissionsList.map((adm) => {
                                    const meta = getAdmissionTaskMeta(adm);
                                    return (
                                        <div key={adm.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-mono text-[11px] text-ink-muted">{adm.registration_number}</span>
                                                    <span className="font-bold text-ink-main">
                                                        {adm.student_name || 'Calon Siswa (Minat Ortu)'}
                                                    </span>
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${meta.badge}`}>
                                                        {meta.stage}
                                                    </span>
                                                </div>
                                                <div className="text-slate-600 mt-0.5">
                                                    Ortu: <strong>{adm.parent_name}</strong> ({adm.parent_phone})
                                                    {adm.target_grade_level?.name && ` • Jenjang: ${adm.target_grade_level.name}`}
                                                </div>
                                                <div className="text-[11px] text-brand-primary font-semibold mt-0.5">
                                                    Tindak lanjut: {meta.task}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                                                {adm.status === 'inquiry' ? (
                                                    <>
                                                        <a
                                                            href={formatWa(adm.parent_phone)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex-1 sm:flex-initial justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs sm:text-[11px] font-bold transition"
                                                        >
                                                            Hubungi Ortu
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() => setCompleteInquiryTarget(adm)}
                                                            className="flex-1 sm:flex-initial justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-brand-primary hover:bg-brand-dark text-white text-xs sm:text-[11px] font-bold transition"
                                                        >
                                                            Lengkapi Data
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditLeadTarget(adm)}
                                                            className="flex-1 sm:flex-initial justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-slate-100 hover:bg-slate-200 text-ink-main text-xs sm:text-[11px] font-bold transition"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setScheduleTarget(adm)}
                                                            className="flex-1 sm:flex-initial justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-brand-light hover:bg-brand-sky/50 text-brand-primary border border-brand-sky text-xs sm:text-[11px] font-bold transition"
                                                        >
                                                            Jadwalkan Trial
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="py-6 text-center text-xs text-ink-muted">
                                Tidak ada calon siswa di tahap minat ortu atau pendaftaran baru.
                            </div>
                        )
                    )}

                    {taskTab === 'employee_leaves' && (
                        empLeaves.length > 0 ? (
                            <div className="divide-y divide-line-subtle">
                                {empLeaves.map((lv) => (
                                    <div key={lv.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-ink-main">
                                                {lv.employee?.name || 'Pegawai'}{' '}
                                                <span className="font-normal text-ink-muted">({lv.employee?.position || '-'})</span>
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                <span className="uppercase font-semibold text-brand-primary">{lv.leave_type}</span> &bull; {lv.start_date} s.d. {lv.end_date} ({lv.total_days} hari)
                                            </div>
                                            {lv.reason && <p className="text-[11px] text-ink-muted mt-0.5">Alasan: {lv.reason}</p>}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                                            <button
                                                type="button"
                                                onClick={() => handleApproveEmployeeLeave(lv.id)}
                                                disabled={processingKey === `emp-leave-${lv.id}`}
                                                className="flex-1 sm:flex-initial justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-[11px] transition disabled:opacity-50"
                                            >
                                                Setujui
                                            </button>
                                            <Link
                                                href={route('employee-leaves.index')}
                                                className="flex-1 sm:flex-initial justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-slate-100 hover:bg-slate-200 text-ink-main font-bold text-xs sm:text-[11px] transition"
                                            >
                                                Detail &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-6 text-center text-xs text-ink-muted">
                                Tidak ada pengajuan cuti pegawai yang menunggu tindak lanjut.
                            </div>
                        )
                    )}

                    {taskTab === 'student_leaves' && (
                        stuLeaves.length > 0 ? (
                            <div className="divide-y divide-line-subtle">
                                {stuLeaves.map((sl) => (
                                    <div key={sl.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-ink-main">
                                                {sl.student?.name || 'Siswa'}{' '}
                                                <span className="font-mono text-ink-muted">({sl.student?.nis || '-'})</span>
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                <span className="uppercase font-semibold text-brand-primary">{sl.permission_type}</span> &bull; {sl.start_date} s.d. {sl.end_date}
                                            </div>
                                            {sl.reason && <p className="text-[11px] text-ink-muted mt-0.5">Keterangan: {sl.reason}</p>}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                                            <button
                                                type="button"
                                                onClick={() => handleApproveStudentLeave(sl.id)}
                                                disabled={processingKey === `stu-leave-${sl.id}`}
                                                className="flex-1 sm:flex-initial justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-[11px] transition disabled:opacity-50"
                                            >
                                                Setujui
                                            </button>
                                            <Link
                                                href={route('student-leaves.index')}
                                                className="flex-1 sm:flex-initial justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-slate-100 hover:bg-slate-200 text-ink-main font-bold text-xs sm:text-[11px] transition"
                                            >
                                                Detail &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-6 text-center text-xs text-ink-muted">
                                Tidak ada pengajuan izin siswa yang menunggu tindak lanjut.
                            </div>
                        )
                    )}

                    {taskTab === 'letters' && (
                        incomingLetters.length > 0 ? (
                            <div className="divide-y divide-line-subtle">
                                {incomingLetters.map((lt) => (
                                    <div key={lt.id} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-ink-main">
                                                {lt.subject}{' '}
                                                {lt.reference_number && (
                                                    <span className="font-mono text-ink-muted">({lt.reference_number})</span>
                                                )}
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                Pengirim: <strong>{lt.sender}</strong> &bull; Diterima: {lt.received_date}
                                            </div>
                                        </div>
                                        <Link
                                            href={route('letters.index')}
                                            className="w-full sm:w-auto justify-center inline-flex items-center px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs sm:text-[11px] shrink-0 transition"
                                        >
                                            Tindak Lanjut Surat &rarr;
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-6 text-center text-xs text-ink-muted">
                                Belum ada surat masuk tercatat.
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* 3. PILAR 1: TATA KELOLA KEUANGAN */}
            <div className="bg-white rounded-2xl border border-line-subtle shadow-2xs overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 bg-emerald-50/60 border-b border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                            Pilar 1 &bull; Keberlanjutan &amp; Kepatuhan Finansial
                        </span>
                        <h3 className="text-sm font-bold text-ink-main">
                            Tata Kelola Keuangan (Finance)
                        </h3>
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                        <Link href={route('billing.index')} className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold transition">
                            Tagihan &amp; SPP &rarr;
                        </Link>
                        <Link href={route('cash-book.index')} className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold transition">
                            Buku Kas &rarr;
                        </Link>
                        <Link href={route('budget-reconciliation.index')} className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold transition">
                            Anggaran &rarr;
                        </Link>
                        <Link href={route('financial-reports.index')} className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-[11px] font-bold transition">
                            Laporan Keuangan &rarr;
                        </Link>
                    </div>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-line-subtle">
                            <span className="text-[10px] font-bold uppercase text-ink-muted block">Total Kas Aktif</span>
                            <span className="text-base sm:text-lg font-black text-emerald-700 mt-0.5 block">
                                {formatRupiah(stats.finance.total_cash_balance)}
                            </span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-line-subtle">
                            <span className="text-[10px] font-bold uppercase text-ink-muted block">Arus Kas Bulan Ini</span>
                            <span className="text-xs font-bold text-emerald-700 block mt-0.5">
                                +{formatRupiah(stats.finance.monthly_cash_in)}
                            </span>
                            <span className="text-xs font-bold text-rose-600 block">
                                -{formatRupiah(stats.finance.monthly_cash_out)}
                            </span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-line-subtle">
                            <span className="text-[10px] font-bold uppercase text-ink-muted block">Piutang / Tunggakan</span>
                            <span className="text-base sm:text-lg font-black text-rose-700 mt-0.5 block">
                                {formatRupiah(stats.finance.total_unpaid_amount)}
                            </span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
                            <span className="text-[10px] font-bold uppercase text-amber-800 block">Klaim Reimbursement</span>
                            <span className="text-base sm:text-lg font-black text-amber-900 mt-0.5 block">
                                {stats.finance.pending_reimbursements} Pending
                            </span>
                        </div>
                    </div>

                    {cashPockets.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                            {cashPockets.map((acc) => (
                                <div key={acc.id} className="p-3 rounded-xl bg-slate-50 border border-line-subtle flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <span className="font-bold text-ink-main block truncate">{acc.name}</span>
                                        <span className="text-[10px] text-ink-muted uppercase">
                                            {acc.bank_name || acc.type}
                                        </span>
                                    </div>
                                    <span className="font-black text-emerald-800 shrink-0">{formatRupiah(acc.current_balance)}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between gap-2">
                            <span>Belum ada Akun Kas/Bank aktif.</span>
                            <Link href={route('finance.settings.index')} className="font-bold text-brand-primary hover:underline">
                                Buat Akun Kas &rarr;
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* 4. PILAR 2: TATA KELOLA NON-KEUANGAN */}
            <div className="bg-white rounded-2xl border border-line-subtle shadow-2xs overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 bg-brand-light/50 border-b border-brand-sky flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary block">
                            Pilar 2 &bull; Master Akademik, Operasional &amp; Kepatuhan
                        </span>
                        <h3 className="text-sm font-bold text-ink-main">
                            Tata Kelola Non-Keuangan
                        </h3>
                    </div>
                    <Link
                        href={route('audit-logs.index')}
                        className="px-3 py-1.5 rounded-lg bg-white border border-brand-sky text-brand-primary hover:bg-brand-light text-[11px] font-bold transition"
                    >
                        Audit Trail &rarr;
                    </Link>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Master Akademik & Sarpras */}
                    <div className="p-4 rounded-xl border border-line-subtle bg-slate-50/50 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-ink-main">Master Akademik &amp; Sarpras</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-light text-brand-primary">
                                    {stats.academic.active_semester}
                                </span>
                            </div>
                            <div className="text-lg font-black text-ink-main">{stats.academic.total_classes} Rombel</div>
                            <p className="text-xs text-ink-muted">
                                TA {stats.academic.active_year} &bull; {stats.academic.total_rooms} Ruang Kelas
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line-subtle">
                            <Link href={route('academic.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Master Akademik</Link>
                            <Link href={route('classes.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Kelas</Link>
                            <Link href={route('schedules.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Jadwal</Link>
                            <Link href={route('curriculum.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Kurikulum</Link>
                            <Link href={route('rooms.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Ruang</Link>
                        </div>
                    </div>

                    {/* Kesiswaan */}
                    <div className="p-4 rounded-xl border border-line-subtle bg-slate-50/50 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-ink-main">Kesiswaan</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                    {stats.students.pending_re_registrations} Daftar Ulang
                                </span>
                            </div>
                            <div className="text-lg font-black text-ink-main">{stats.students.total_active} Siswa Aktif</div>
                            <p className="text-xs text-ink-muted">
                                Buku Induk, Daftar Ulang &amp; Mutasi Cabang
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line-subtle">
                            <Link href={route('students.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Buku Induk</Link>
                            <Link href={route('student-re-registrations.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Daftar Ulang</Link>
                            <Link href={route('student-branch-transfers.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Mutasi</Link>
                        </div>
                    </div>

                    {/* PPDB / Pendaftaran & Trial Class */}
                    <div className="p-4 rounded-xl border border-line-subtle bg-slate-50/50 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-ink-main">PPDB &amp; Trial Class</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-light text-brand-primary">
                                    {stats.students.trial_inquiries} Minat Ortu
                                </span>
                            </div>
                            <div className="text-lg font-black text-ink-main">{stats.students.trial_active} Trial Aktif</div>
                            <p className="text-xs text-ink-muted">
                                Antrean minat daftar orang tua, observasi &amp; kontrak siswa baru
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line-subtle">
                            <Link href={route('trial-classes.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Pipeline Trial Class &rarr;</Link>
                        </div>
                    </div>

                    {/* SDM (Kepegawaian) */}
                    <div className="p-4 rounded-xl border border-line-subtle bg-slate-50/50 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-ink-main">SDM (Kepegawaian)</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                    {stats.hr.pending_leaves} Cuti
                                </span>
                            </div>
                            <div className="text-lg font-black text-ink-main">{stats.hr.present_today} / {stats.hr.total_employees} Hadir</div>
                            <p className="text-xs text-ink-muted">
                                Total pegawai aktif: {stats.hr.total_employees}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line-subtle">
                            <Link href={route('employees.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Data Pegawai</Link>
                            <Link href={route('employee-attendances.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Presensi</Link>
                            <Link href={route('employee-leaves.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Cuti</Link>
                            <Link href={route('payroll.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Penggajian</Link>
                            <Link href={route('users.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Akun &amp; Role</Link>
                        </div>
                    </div>

                    {/* Persuratan (TU) */}
                    <div className="p-4 rounded-xl border border-line-subtle bg-slate-50/50 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-ink-main">Persuratan &amp; Arsip</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                    {stats.letters.pending_disposition} Baru
                                </span>
                            </div>
                            <div className="text-lg font-black text-ink-main">{stats.letters.incoming_total + stats.letters.official_total} Surat</div>
                            <p className="text-xs text-ink-muted">
                                Masuk: {stats.letters.incoming_total} &bull; Keluar: {stats.letters.official_total}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line-subtle">
                            <Link href={route('letters.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Buka Persuratan &rarr;</Link>
                        </div>
                    </div>

                    {/* Layanan Orang Tua */}
                    <div className="p-4 rounded-xl border border-line-subtle bg-slate-50/50 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-ink-main">Layanan Orang Tua</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                    {stats.parents.pending_student_leaves} Izin Siswa
                                </span>
                            </div>
                            <div className="text-lg font-black text-ink-main">{stats.parents.total_parent_accounts} Akun Orang Tua</div>
                            <p className="text-xs text-ink-muted">
                                Minat Publik: {stats.parents.parent_inquiries} &bull; Izin Pending: {stats.parents.pending_student_leaves}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line-subtle">
                            <Link href={route('student-leaves.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Perizinan Siswa</Link>
                            <Link href={route('trial-classes.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Minat Ortu</Link>
                            <Link href={route('surveys.index')} className="px-2.5 py-1 rounded-lg bg-white border border-line-subtle text-[11px] font-semibold text-ink-main hover:text-brand-primary hover:border-brand-sky transition">Survei &amp; Aspirasi</Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* 5. Pengaturan Awal & Persiapan Lembaga (Collapsible / Progressive Disclosure) */}
            <div className="bg-white rounded-2xl border border-line-subtle shadow-2xs overflow-hidden">
                <button
                    type="button"
                    onClick={() => setSetupOpen((v) => !v)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left hover:bg-slate-50/70 transition"
                >
                    <div className="flex items-center gap-3">
                        <span className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            </svg>
                        </span>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-bold text-ink-main">
                                    Pengaturan Awal &amp; Persiapan Lembaga
                                </h3>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                    {setupShortcuts.length} Modul Setup
                                </span>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">
                                Shortcut konfigurasi dasar rekening bank, cabang sekolah, komponen biaya masuk, dan master akademik.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-brand-primary font-semibold hidden sm:inline">
                            {setupOpen ? 'Tutup' : 'Buka Pengaturan'}
                        </span>
                        <svg
                            className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
                                setupOpen ? 'rotate-180' : ''
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </button>

                {setupOpen && (
                    <div className="border-t border-line-subtle p-4 sm:p-5 bg-slate-50/40 grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {setupShortcuts.map((shortcut) => (
                            <Link
                                key={shortcut.title}
                                href={shortcut.href}
                                className="group p-3.5 rounded-xl border border-line-subtle bg-white hover:border-brand-sky hover:shadow-sm transition flex flex-col justify-between space-y-2.5"
                            >
                                <div className="space-y-1.5">
                                    <div className="w-fit p-2 rounded-lg bg-slate-50 text-slate-600 group-hover:bg-brand-light group-hover:text-brand-primary transition">
                                        {shortcut.icon}
                                    </div>
                                    <div className="text-xs font-bold text-ink-main group-hover:text-brand-primary transition leading-snug">
                                        {shortcut.title}
                                    </div>
                                    <p className="hidden sm:block text-[11px] text-ink-muted leading-relaxed">
                                        {shortcut.desc}
                                    </p>
                                </div>
                                <div className="text-[11px] font-bold text-brand-primary group-hover:translate-x-0.5 transition-transform">
                                    Buka &rarr;
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            <CompleteInquiryModal
                show={!!completeInquiryTarget}
                onClose={() => setCompleteInquiryTarget(null)}
                inquiry={completeInquiryTarget}
                gradeLevels={stats.trial_class_options?.grade_levels || []}
            />

            <EditLeadModal
                show={!!editLeadTarget}
                onClose={() => setEditLeadTarget(null)}
                trialClass={editLeadTarget}
                gradeLevels={stats.trial_class_options?.grade_levels || []}
            />

            <ScheduleModal
                show={!!scheduleTarget}
                onClose={() => setScheduleTarget(null)}
                trialClass={scheduleTarget}
                teachers={stats.trial_class_options?.teachers || []}
                rooms={stats.trial_class_options?.rooms || []}
            />
        </div>
    );
}

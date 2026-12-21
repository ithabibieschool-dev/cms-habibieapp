import CompleteInquiryModal from '@/Pages/TrialClass/Partials/CompleteInquiryModal';
import EditLeadModal from '@/Pages/TrialClass/Partials/EditLeadModal';
import ScheduleModal from '@/Pages/TrialClass/Partials/ScheduleModal';
import { GradeLevel, TrialClassItem } from '@/types';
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

export default function KepalaTuDashboardView({ stats }: { stats: KepalaTuStats }) {
    const [taskTab, setTaskTab] = useState<'admissions' | 'employee_leaves' | 'student_leaves' | 'letters'>('admissions');
    const [processingKey, setProcessingKey] = useState<string | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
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

    const getAdmissionTaskMeta = (adm: NonNullable<KepalaTuStats['pending_admissions']>[number]) => {
        if (adm.status === 'inquiry') {
            return { stage: 'Minat Ortu', task: 'Hubungi Ortu & Lengkapi Data', badge: 'bg-amber-100 text-amber-800' };
        }
        return { stage: 'Pendaftaran Baru', task: 'Jadwalkan Trial Class', badge: 'bg-slate-100 text-slate-700' };
    };

    return (
        <div className="space-y-6">
            {/* 1. Kondisi Sekolah Saat Ini (Real-Time) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="font-bold text-slate-900">Kondisi Sekolah Saat Ini</span>
                        {stats.last_updated_at && (
                            <span className="text-slate-400">&bull; Diperbarui {stats.last_updated_at}</span>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                    >
                        {isRefreshing ? 'Memuat...' : '🔄 Refresh Kondisi'}
                    </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200">
                        <span className="text-[10px] font-bold uppercase text-sky-700 block">Presensi Pegawai</span>
                        <span className="text-lg font-black text-slate-900">
                            {pulse?.employees_present_today ?? stats.hr.present_today} / {pulse?.total_employees ?? stats.hr.total_employees}
                        </span>
                        <span className="text-[10px] text-slate-500 block">Hadir hari ini</span>
                    </div>
                    <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200">
                        <span className="text-[10px] font-bold uppercase text-indigo-700 block">Siswa &amp; Kapasitas</span>
                        <span className="text-lg font-black text-slate-900">
                            {pulse?.total_active_students ?? stats.students.total_active} / {pulse?.total_capacity ?? 0}
                        </span>
                        <span className="text-[10px] text-slate-500 block">{pulse?.students_present_today ?? 0} hadir hari ini</span>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                        <span className="text-[10px] font-bold uppercase text-amber-700 block">Trial &amp; Minat Ortu</span>
                        <span className="text-lg font-black text-slate-900">
                            {pulse?.trial_classes_today ?? 0} Hari Ini
                        </span>
                        <span className="text-[10px] text-slate-500 block">{stats.students.trial_inquiries} minat ortu menunggu</span>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                        <span className="text-[10px] font-bold uppercase text-emerald-700 block">Akademik Aktif</span>
                        <span className="text-sm font-black text-slate-900 block mt-0.5 truncate">{stats.academic.active_year}</span>
                        <span className="text-[10px] text-slate-500 block">{stats.academic.active_semester} &bull; {stats.academic.total_classes} rombel</span>
                    </div>
                </div>
            </div>

            {/* 2. PILAR 1: TATA KELOLA KEUANGAN */}
            <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-2xs overflow-hidden">
                <div className="px-5 py-3.5 bg-emerald-50/60 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                            Pilar 1 &bull; Keberlanjutan &amp; Kepatuhan Finansial
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">
                            💰 Tata Kelola Keuangan (Finance)
                        </h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        <Link href={route('billing.index')} className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold transition">
                            Tagihan &amp; SPP &rarr;
                        </Link>
                        <Link href={route('cash-book.index')} className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold transition">
                            Buku Kas &rarr;
                        </Link>
                        <Link href={route('budget-reconciliation.index')} className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold transition">
                            Anggaran &amp; Rekonsiliasi &rarr;
                        </Link>
                        <Link href={route('financial-reports.index')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-[11px] font-bold transition">
                            Laporan Keuangan &rarr;
                        </Link>
                    </div>
                </div>

                <div className="p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Total Kas Aktif</span>
                            <span className="text-lg font-black text-emerald-700">{formatRupiah(stats.finance.total_cash_balance)}</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Arus Kas Bulan Ini</span>
                            <span className="text-xs font-bold text-emerald-700 block">Masuk: +{formatRupiah(stats.finance.monthly_cash_in)}</span>
                            <span className="text-xs font-bold text-rose-600 block">Keluar: -{formatRupiah(stats.finance.monthly_cash_out)}</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Piutang / Tunggakan</span>
                            <span className="text-lg font-black text-rose-700">{formatRupiah(stats.finance.total_unpaid_amount)}</span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
                            <span className="text-[10px] font-bold uppercase text-amber-700 block">Klaim Reimbursement</span>
                            <span className="text-lg font-black text-amber-900">{stats.finance.pending_reimbursements} Pending</span>
                        </div>
                    </div>

                    {cashPockets.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                            {cashPockets.map((acc) => (
                                <div key={acc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <span className="font-bold text-slate-800 block truncate">{acc.name}</span>
                                        <span className="text-[10px] text-slate-500 uppercase">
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
                            <Link href={route('finance.settings.index')} className="font-bold text-indigo-700 hover:underline">
                                Buat Akun Kas &rarr;
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. PILAR 2: TATA KELOLA NON-KEUANGAN */}
            <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-2xs overflow-hidden">
                <div className="px-5 py-3.5 bg-indigo-50/60 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                            Pilar 2 &bull; Master Akademik, Operasional &amp; Kepatuhan Regulasi
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">
                            🏛️ Tata Kelola Non-Keuangan (Siswa, SDM, Akademik, Persuratan &amp; Orang Tua)
                        </h3>
                    </div>
                    <Link
                        href={route('audit-logs.index')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-800 hover:bg-indigo-100 text-[11px] font-bold transition"
                    >
                        Audit Trail &amp; Kepatuhan &rarr;
                    </Link>
                </div>

                <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Master Akademik & Sarpras */}
                    <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/30 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-900">🏫 Master Akademik &amp; Sarpras</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                                    {stats.academic.active_semester}
                                </span>
                            </div>
                            <div className="text-lg font-black text-slate-900">{stats.academic.total_classes} Rombel</div>
                            <p className="text-xs text-slate-600">
                                TA {stats.academic.active_year} &bull; {stats.academic.total_rooms} Ruang Kelas
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-purple-200/60">
                            <Link href={route('academic.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Master Akademik &rarr;</Link>
                            <Link href={route('classes.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Kelas &rarr;</Link>
                            <Link href={route('schedules.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Jadwal &rarr;</Link>
                            <Link href={route('curriculum.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Kurikulum &rarr;</Link>
                            <Link href={route('rooms.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Ruang &rarr;</Link>
                        </div>
                    </div>

                    {/* Kesiswaan (Buku Induk, Daftar Ulang & Mutasi) */}
                    <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/30 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-900">🎓 Kesiswaan</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                                    {stats.students.pending_re_registrations} Daftar Ulang
                                </span>
                            </div>
                            <div className="text-lg font-black text-slate-900">{stats.students.total_active} Siswa Aktif</div>
                            <p className="text-xs text-slate-600">
                                Pengelolaan Buku Induk, Daftar Ulang &amp; Mutasi Cabang
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-indigo-200/60">
                            <Link href={route('students.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Buku Induk &rarr;</Link>
                            <Link href={route('student-re-registrations.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Daftar Ulang &rarr;</Link>
                            <Link href={route('student-branch-transfers.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Mutasi &rarr;</Link>
                        </div>
                    </div>

                    {/* PPDB / Pendaftaran & Trial Class */}
                    <div className="p-4 rounded-xl border border-cyan-200 bg-cyan-50/30 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-900">📝 PPDB / Pendaftaran</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800">
                                    {stats.students.trial_inquiries} Minat Ortu
                                </span>
                            </div>
                            <div className="text-lg font-black text-slate-900">{stats.students.trial_active} Trial Aktif</div>
                            <p className="text-xs text-slate-600">
                                Antrean minat daftar orang tua, observasi &amp; kontrak siswa baru
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-cyan-200/60">
                            <Link href={route('trial-classes.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-cyan-700">Pipeline Trial Class &rarr;</Link>
                        </div>
                    </div>

                    {/* SDM (Kepegawaian) */}
                    <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/30 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-900">👥 SDM (Kepegawaian)</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800">
                                    {stats.hr.pending_leaves} Cuti
                                </span>
                            </div>
                            <div className="text-lg font-black text-slate-900">{stats.hr.present_today} / {stats.hr.total_employees} Hadir</div>
                            <p className="text-xs text-slate-600">
                                Total pegawai aktif: {stats.hr.total_employees}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-sky-200/60">
                            <Link href={route('employees.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Data Pegawai &rarr;</Link>
                            <Link href={route('employee-attendances.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Presensi &rarr;</Link>
                            <Link href={route('employee-leaves.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Cuti &rarr;</Link>
                            <Link href={route('payroll.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Penggajian &rarr;</Link>
                            <Link href={route('users.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Akun &amp; Role &rarr;</Link>
                        </div>
                    </div>

                    {/* Persuratan (TU) */}
                    <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/30 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-900">✉️ Persuratan &amp; Arsip</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                    {stats.letters.pending_disposition} Baru
                                </span>
                            </div>
                            <div className="text-lg font-black text-slate-900">{stats.letters.incoming_total + stats.letters.official_total} Surat</div>
                            <p className="text-xs text-slate-600">
                                Masuk: {stats.letters.incoming_total} &bull; Keluar: {stats.letters.official_total}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-amber-200/60">
                            <Link href={route('letters.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Buka Persuratan &rarr;</Link>
                        </div>
                    </div>

                    {/* Layanan Orang Tua */}
                    <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/30 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-900">👨‍👩‍👧 Layanan Orang Tua</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">
                                    {stats.parents.pending_student_leaves} Izin Siswa
                                </span>
                            </div>
                            <div className="text-lg font-black text-slate-900">{stats.parents.total_parent_accounts} Akun Orang Tua</div>
                            <p className="text-xs text-slate-600">
                                Antrean Minat Daftar Publik: {stats.parents.parent_inquiries} &bull; Izin Siswa Pending: {stats.parents.pending_student_leaves}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-teal-200/60">
                            <Link href={route('student-leaves.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Perizinan Siswa &rarr;</Link>
                            <Link href={route('trial-classes.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Minat Daftar Ortu &rarr;</Link>
                            <Link href={route('surveys.index')} className="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:text-indigo-700">Survei &amp; Aspirasi &rarr;</Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Antrean Tindak Lanjut Tata Usaha */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            📋 Antrean Tindak Lanjut Tata Usaha
                        </h3>
                        <p className="text-xs text-slate-500">
                            Persetujuan cuti pegawai, izin siswa dari orang tua, dan surat masuk terbaru.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs">
                        <button
                            type="button"
                            onClick={() => setTaskTab('admissions')}
                            className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                taskTab === 'admissions' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Penerimaan Siswa ({admissionsList.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTaskTab('employee_leaves')}
                            className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                taskTab === 'employee_leaves' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Cuti Pegawai ({empLeaves.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTaskTab('student_leaves')}
                            className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                taskTab === 'student_leaves' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Izin Siswa ({stuLeaves.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTaskTab('letters')}
                            className={`px-3 py-1.5 rounded-lg font-bold transition ${
                                taskTab === 'letters' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            Surat Masuk ({incomingLetters.length})
                        </button>
                    </div>
                </div>

                <div className="p-4">
                    {taskTab === 'admissions' && (
                        admissionsList.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {admissionsList.map((adm) => {
                                    const meta = getAdmissionTaskMeta(adm);
                                    return (
                                        <div key={adm.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-mono text-[11px] text-slate-400">{adm.registration_number}</span>
                                                    <span className="font-bold text-slate-900">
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
                                                <div className="text-[11px] text-indigo-700 font-semibold mt-0.5">
                                                    Task: {meta.task}
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                                {adm.status === 'inquiry' ? (
                                                    <>
                                                        <a
                                                            href={formatWa(adm.parent_phone)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition"
                                                        >
                                                            📞 Hubungi Ortu
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() => setCompleteInquiryTarget(adm)}
                                                            className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition"
                                                        >
                                                            ✏️ Lengkapi Data
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditLeadTarget(adm)}
                                                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition"
                                                            title="Edit data pendaftaran"
                                                        >
                                                            ✏️ Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setScheduleTarget(adm)}
                                                            className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold transition"
                                                        >
                                                            📅 Jadwalkan Trial
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="py-5 text-center text-xs text-slate-400">
                                Tidak ada calon siswa di tahap minat ortu atau pendaftaran baru.
                            </div>
                        )
                    )}

                    {taskTab === 'employee_leaves' && (
                        empLeaves.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {empLeaves.map((lv) => (
                                    <div key={lv.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">
                                                {lv.employee?.name || 'Pegawai'}{' '}
                                                <span className="font-normal text-slate-500">({lv.employee?.position || '-'})</span>
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                <span className="uppercase font-semibold text-indigo-700">{lv.leave_type}</span> &bull; {lv.start_date} s.d. {lv.end_date} ({lv.total_days} hari)
                                            </div>
                                            {lv.reason && <p className="text-[11px] text-slate-500 mt-0.5">Alasan: {lv.reason}</p>}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleApproveEmployeeLeave(lv.id)}
                                                disabled={processingKey === `emp-leave-${lv.id}`}
                                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition disabled:opacity-50"
                                            >
                                                ✓ Setujui
                                            </button>
                                            <Link
                                                href={route('employee-leaves.index')}
                                                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition"
                                            >
                                                Detail &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-5 text-center text-xs text-slate-400">
                                Tidak ada pengajuan cuti pegawai yang menunggu tindak lanjut.
                            </div>
                        )
                    )}

                    {taskTab === 'student_leaves' && (
                        stuLeaves.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {stuLeaves.map((sl) => (
                                    <div key={sl.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">
                                                {sl.student?.name || 'Siswa'}{' '}
                                                <span className="font-mono text-slate-400">({sl.student?.nis || '-'})</span>
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                <span className="uppercase font-semibold text-teal-700">{sl.permission_type}</span> &bull; {sl.start_date} s.d. {sl.end_date}
                                            </div>
                                            {sl.reason && <p className="text-[11px] text-slate-500 mt-0.5">Keterangan: {sl.reason}</p>}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleApproveStudentLeave(sl.id)}
                                                disabled={processingKey === `stu-leave-${sl.id}`}
                                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition disabled:opacity-50"
                                            >
                                                ✓ Setujui
                                            </button>
                                            <Link
                                                href={route('student-leaves.index')}
                                                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] transition"
                                            >
                                                Detail &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-5 text-center text-xs text-slate-400">
                                Tidak ada pengajuan izin siswa yang menunggu tindak lanjut.
                            </div>
                        )
                    )}

                    {taskTab === 'letters' && (
                        incomingLetters.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {incomingLetters.map((lt) => (
                                    <div key={lt.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <div className="font-bold text-slate-900">
                                                {lt.subject}{' '}
                                                {lt.reference_number && (
                                                    <span className="font-mono text-slate-400">({lt.reference_number})</span>
                                                )}
                                            </div>
                                            <div className="text-slate-600 mt-0.5">
                                                Pengirim: <strong>{lt.sender}</strong> &bull; Diterima: {lt.received_date}
                                            </div>
                                        </div>
                                        <Link
                                            href={route('letters.index')}
                                            className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[11px] shrink-0 transition"
                                        >
                                            Tindak Lanjut Surat &rarr;
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-5 text-center text-xs text-slate-400">
                                Belum ada surat masuk tercatat.
                            </div>
                        )
                    )}
                </div>
            </div>

            {/* 5. Pengaturan Awal & Persiapan Lembaga */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">
                                ⚙️ Pengaturan Awal &amp; Persiapan Lembaga
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                Fase Persiapan
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Shortcut konfigurasi dasar keuangan, rekening bank, cabang sekolah, komponen biaya masuk, dan master operasional lainnya.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                        {
                            icon: '🏦',
                            title: 'Akun Rekening Bank & Kas',
                            desc: 'Kelola daftar rekening bank sekolah, kas tunai, dan pengaturan kas.',
                            href: route('finance.settings.index'),
                            accent: 'border-teal-200 hover:border-teal-400 bg-teal-50/30',
                        },
                        {
                            icon: '🏢',
                            title: 'Manajemen Cabang Sekolah',
                            desc: 'Atur unit cabang/kampus, lokasi operasional, dan struktur cabang.',
                            href: route('settings.branches.index'),
                            accent: 'border-indigo-200 hover:border-indigo-400 bg-indigo-50/30',
                        },
                        {
                            icon: '🧾',
                            title: 'Komponen Biaya Masuk',
                            desc: 'Konfigurasi rincian uang pangkal, pendaftaran, dan syarat masuk.',
                            href: route('admission-fee-components.index'),
                            accent: 'border-cyan-200 hover:border-cyan-400 bg-cyan-50/30',
                        },
                        {
                            icon: '🎓',
                            title: 'Master Akademik & Kelas',
                            desc: 'Siapkan tahun ajaran, semester aktif, jenjang, dan daftar kelas.',
                            href: route('academic.index'),
                            accent: 'border-violet-200 hover:border-violet-400 bg-violet-50/30',
                        },
                        {
                            icon: '👩‍🏫',
                            title: 'Persiapan Pembelajaran',
                            desc: 'Atur jadwal guru, wali kelas, mapel binaan, dan penempatan kelas murid.',
                            href: route('learning-preparation.index'),
                            accent: 'border-emerald-200 hover:border-emerald-400 bg-emerald-50/30',
                        },
                        {
                            icon: '🗺️',
                            title: 'HS Curriculum & Action',
                            desc: 'Petakan kurikulum, kategori, mata pelajaran, hingga topik materi belajar setiap siswa.',
                            href: route('hs-curriculum.index'),
                            accent: 'border-amber-200 hover:border-amber-400 bg-amber-50/30',
                        },
                        {
                            icon: '🚪',
                            title: 'Manajemen Ruangan',
                            desc: 'Atur daftar ruang kelas, kapasitas, dan fasilitas untuk jadwal & trial.',
                            href: route('rooms.index'),
                            accent: 'border-sky-200 hover:border-sky-400 bg-sky-50/30',
                        },
                        {
                            icon: '🛠️',
                            title: 'Profil Sekolah & Sistem',
                            desc: 'Lengkapi identitas lembaga, logo, CMS, dan pengaturan umum lainnya.',
                            href: route('settings.index'),
                            accent: 'border-slate-200 hover:border-slate-400 bg-slate-50/50',
                        },
                    ].map((shortcut) => (
                        <Link
                            key={shortcut.title}
                            href={shortcut.href}
                            className={`group p-3.5 rounded-xl border transition flex flex-col justify-between space-y-2.5 ${shortcut.accent}`}
                        >
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-base">{shortcut.icon}</span>
                                    <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 transition">
                                        {shortcut.title}
                                    </span>
                                </div>
                                <p className="text-[11px] text-slate-600 leading-relaxed">
                                    {shortcut.desc}
                                </p>
                            </div>
                            <div className="text-[11px] font-bold text-indigo-700 group-hover:translate-x-0.5 transition-transform">
                                Buka Pengaturan &rarr;
                            </div>
                        </Link>
                    ))}
                </div>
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

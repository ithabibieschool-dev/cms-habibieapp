import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import StudentCardItem from '@/Components/StudentCardItem';
import TextInput from '@/Components/TextInput';
import { formatFullAddress } from '@/Utils/formatters';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AcademicYear,
    LearningType,
    PageProps,
    SchoolBranch,
    SchoolClass,
    Student,
    StudentBranchTransfer,
    StudentCardItem as StudentCardItemType,
    StudentStatus,
    SystemSettings,
    Employee,
    Subject,
    AcademicDossierData,
} from '@/types';
import StudentMasteryProgressTab from './Partials/StudentMasteryProgressTab';
import StudentDevelopmentHistoryTab, { DevelopmentHistoryData } from './Partials/StudentDevelopmentHistoryTab';
import StudentAcademicDossierTab from './Partials/StudentAcademicDossierTab';
import StudentSubjectPlacementPanel, {
    AvailableClassOption,
    EffectiveSubjectItem,
} from './Partials/StudentSubjectPlacementPanel';
import Fm27StudentPlayerOverview from './Partials/Fm27StudentPlayerOverview';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, Suspense, lazy, useState } from 'react';

const StudentEditModal = lazy(() => import('./Partials/StudentEditModal'));

interface RegistrationTrialClass {
    type: 'trial_class';
    type_label: string;
    offer_number: string;
    issue_date?: string | null;
    valid_until?: string | null;
    deal_date?: string | null;
    negotiation_status: string;
    payment_scheme: string;
    installment_count: number;
    down_payment: number;
    standard_entrance_fee: number;
    standard_monthly_spp: number;
    negotiated_entrance_fee: number;
    negotiated_monthly_spp: number;
    discount_amount: number;
    discount_notes?: string | null;
    installment_details?: Array<{
        term?: number;
        installment_number?: number;
        due_date: string;
        amount: number;
        description?: string;
    }> | null;
    contract_file_url?: string | null;
    payment_receipt_urls?: string[];
    initial_payment_notes?: string | null;
    creator_name?: string | null;
    trial_class?: {
        id: number;
        registration_number: string;
        trial_date?: string | null;
        status: string;
        recommendation?: string | null;
        teacher_name?: string | null;
        room_name?: string | null;
        observation_notes?: string | null;
        observation_score?: number | null;
        follow_up_notes?: string | null;
        target_grade?: string | null;
    } | null;
}

interface RegistrationPPDB {
    type: 'ppdb';
    type_label: string;
    registration_number: string;
    batch_name?: string | null;
    academic_year?: string | null;
    target_grade?: string | null;
    previous_school?: string | null;
    assessment_score?: number | null;
    reviewer_name?: string | null;
    review_notes?: string | null;
    status: string;
    documents?: Record<string, string> | null;
    custom_fields?: Record<string, unknown> | null;
}

type RegistrationInfo = RegistrationTrialClass | RegistrationPPDB | null;

interface ProgressEvaluation {
    id: number;
    achievement_tag?: string | null;
    raw_voice_transcript?: string | null;
    formal_narrative?: string | null;
    comprehension_score?: number | null;
    created_at?: string;
    teaching_journal?: {
        id: number;
        journal_date: string;
        topic?: string | null;
        module_achievement?: string | null;
        employee?: { name: string } | null;
        subject?: { name: string; code?: string } | null;
        school_class?: { name: string } | null;
    } | null;
    criteria_scores?: Array<{
        id: number;
        score: number;
        criterion?: { name: string; category?: string } | null;
    }>;
}

interface CounselingRecordItem {
    id: number;
    type: string;
    category?: string | null;
    title: string;
    description?: string | null;
    points: number;
    action_taken?: string | null;
    follow_up_notes?: string | null;
    status: string;
    incident_date: string;
    academic_year?: { name: string } | null;
    reporter?: { name: string } | null;
}

interface AttendanceLogItem {
    id: number;
    date: string;
    status: 'hadir' | 'sakit' | 'izin' | 'alpa' | 'terlambat';
    session_name?: string | null;
    check_in?: string | null;
    notes?: string | null;
    subject?: { name: string } | null;
    school_class?: { name: string } | null;
}

interface LeaveLogItem {
    id: number;
    permission_type: string;
    permission_type_label: string;
    start_date: string;
    end_date: string;
    total_days: number;
    reason: string;
    status: string;
    status_label: string;
    attachment_path?: string | null;
    approver?: { name: string } | null;
}

interface InvoicePaymentItem {
    id: number;
    payment_number: string;
    payment_date: string;
    amount: number;
    payment_method: string;
    cash_account?: { account_name: string } | null;
}

interface InvoiceItem {
    id: number;
    invoice_number: string;
    title: string;
    period?: string | null;
    invoice_date: string;
    due_date: string;
    total_amount: number;
    paid_amount: number;
    remaining_amount: number;
    status: 'belum_dibayar' | 'sebagian' | 'lunas' | 'batal';
    notes?: string | null;
    fee_tariff?: { name: string; category?: string } | null;
    cash_account?: { name: string } | null;
    academic_year?: { name: string } | null;
    payments?: InvoicePaymentItem[];
}

interface CustomTariffItem {
    id: number;
    custom_amount: number;
    notes?: string | null;
    is_active: boolean;
    fee_tariff?: { name: string; standard_amount?: number } | null;
}

interface EnrollmentItem {
    id: number;
    student_id: number;
    school_class_id: number;
    academic_year_id: number;
    status: string;
    enrolled_at?: string | null;
    created_at?: string;
    school_class?: (SchoolClass & {
        grade_level?: { name: string };
        homeroom_teacher?: { name: string };
    }) | null;
    academic_year?: AcademicYear | null;
}

interface Props {
    student: Student & {
        user?: { id: number; name: string; email: string; profile_photo_url?: string } | null;
        parents?: Array<{
            id: number;
            name: string;
            email: string;
            phone?: string;
            pivot?: { relationship?: string; is_primary?: boolean; notes?: string };
        }>;
        current_class?: (SchoolClass & {
            grade_level?: { name: string };
            homeroom_teacher?: { name: string; user?: { email: string } };
        }) | null;
    };
    classes: Array<SchoolClass & { grade_level?: { name: string } }>;
    gradeLevels?: Array<{ id: number; name: string; level_number: number }>;
    branches?: SchoolBranch[];
    cardData: {
        student: StudentCardItemType;
        school: SystemSettings;
        academic_year?: AcademicYear | null;
        principal_name?: string | null;
        principalNip?: string | null;
    };
    registration: RegistrationInfo;
    enrollments: EnrollmentItem[];
    evaluations: ProgressEvaluation[];
    counselingRecords: CounselingRecordItem[];
    ieps: Array<{
        id: number;
        title?: string;
        special_needs_category?: string;
        goals?: string;
        status?: string;
        created_at?: string;
    }>;
    attendances: {
        summary: {
            hadir: number;
            sakit: number;
            izin: number;
            alpa: number;
            terlambat: number;
            total: number;
        };
        recent: AttendanceLogItem[];
        leaves: LeaveLogItem[];
    };
    finances: {
        invoices: InvoiceItem[];
        customTariffs: CustomTariffItem[];
    };
    branchTransfers?: StudentBranchTransfer[];
    masteryReport?: any;
    allSubjectsWithTopics?: Subject[];
    teachers?: Employee[];
    developmentHistory?: DevelopmentHistoryData;
    academicDossier?: AcademicDossierData;
    academicPlacement?: {
        effective_subjects: EffectiveSubjectItem[];
        available_classes: AvailableClassOption[];
    };
}

export default function StudentShow({
    student,
    classes,
    gradeLevels = [],
    branches = [],
    branchTransfers = [],
    masteryReport,
    allSubjectsWithTopics = [],
    teachers = [],
    cardData,
    registration,
    enrollments,
    evaluations,
    counselingRecords,
    ieps,
    attendances,
    finances,
    developmentHistory,
    academicDossier,
    academicPlacement,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    const [activeTab, setActiveTab] = useState<
        | 'fm_overview'
        | 'data_pokok'
        | 'history_perkembangan'
        | 'kartu_pelajar'
        | 'akademik'
        | 'progres_materi'
        | 'evaluasi'
        | 'presensi_keuangan'
        | 'mutasi_cabang'
    >(isFm27 ? 'fm_overview' : 'data_pokok');

    const [showEditModal, setShowEditModal] = useState(false);

    // Edit form
    const editForm = useForm<{
        name: string;
        gender: 'L' | 'P';
        nisn: string;
        nis: string;
        nipd: string;
        nik: string;
        kk_number: string;
        birth_place: string;
        birth_date: string;
        religion: string;
        blood_type: string;
        child_order: string;
        siblings_count: string;
        address: string;
        province_code: string;
        province_name: string;
        regency_code: string;
        regency_name: string;
        district_code: string;
        district_name: string;
        village_code: string;
        village_name: string;
        hamlet: string;
        postal_code: string;
        latitude: string;
        longitude: string;
        distance_to_school_km: string;
        phone: string;
        email: string;
        learning_type: LearningType;
        school_branch_id: number | null;
        status: StudentStatus;
        current_class_id: number | null;
        grade_level_id: number | null;
        admission_date: string;
        previous_school: string;
        medical_history: string;
        weight_kg: string;
        height_cm: string;
        father_name: string;
        father_phone: string;
        father_nik: string;
        father_birth_year: string;
        father_education: string;
        father_occupation: string;
        father_income: string;
        mother_name: string;
        mother_phone: string;
        mother_nik: string;
        mother_birth_year: string;
        mother_education: string;
        mother_occupation: string;
        mother_income: string;
        guardian_name: string;
        guardian_phone: string;
        guardian_nik: string;
        guardian_birth_year: string;
        guardian_education: string;
        guardian_occupation: string;
        guardian_income: string;
        emergency_contact_name: string;
        emergency_contact_phone: string;
    }>({
        name: student.name,
        gender: student.gender,
        nisn: student.nisn || '',
        nis: student.nis || '',
        nipd: student.nipd || '',
        nik: student.nik || '',
        kk_number: student.kk_number || '',
        birth_place: student.birth_place || '',
        birth_date: student.birth_date ? student.birth_date.substring(0, 10) : '',
        religion: student.religion || 'Islam',
        blood_type: student.blood_type || '',
        child_order: student.child_order ? String(student.child_order) : '',
        siblings_count: student.siblings_count !== null && student.siblings_count !== undefined ? String(student.siblings_count) : '',
        address: student.address || '',
        province_code: student.province_code || '',
        province_name: student.province_name || '',
        regency_code: student.regency_code || '',
        regency_name: student.regency_name || '',
        district_code: student.district_code || '',
        district_name: student.district_name || '',
        village_code: student.village_code || '',
        village_name: student.village_name || '',
        hamlet: student.hamlet || '',
        postal_code: student.postal_code || '',
        latitude: student.latitude ? String(student.latitude) : '',
        longitude: student.longitude ? String(student.longitude) : '',
        distance_to_school_km: student.distance_to_school_km ? String(student.distance_to_school_km) : '',
        phone: student.phone || '',
        email: student.email || '',
        learning_type: student.learning_type,
        school_branch_id: student.school_branch_id || null,
        status: student.status,
        current_class_id: student.current_class_id || null,
        grade_level_id: student.grade_level_id || null,
        admission_date: student.admission_date ? student.admission_date.substring(0, 10) : '',
        previous_school: student.previous_school || '',
        medical_history: student.medical_history || '',
        weight_kg: student.weight_kg ? String(student.weight_kg) : '',
        height_cm: student.height_cm ? String(student.height_cm) : '',
        father_name: student.father_name || '',
        father_phone: student.father_phone || '',
        father_nik: student.father_nik || '',
        father_birth_year: student.father_birth_year || '',
        father_education: student.father_education || '',
        father_occupation: student.father_occupation || '',
        father_income: student.father_income || '',
        mother_name: student.mother_name || '',
        mother_phone: student.mother_phone || '',
        mother_nik: student.mother_nik || '',
        mother_birth_year: student.mother_birth_year || '',
        mother_education: student.mother_education || '',
        mother_occupation: student.mother_occupation || '',
        mother_income: student.mother_income || '',
        guardian_name: student.guardian_name || '',
        guardian_phone: student.guardian_phone || '',
        guardian_nik: student.guardian_nik || '',
        guardian_birth_year: student.guardian_birth_year || '',
        guardian_education: student.guardian_education || '',
        guardian_occupation: student.guardian_occupation || '',
        guardian_income: student.guardian_income || '',
        emergency_contact_name: student.emergency_contact_name || '',
        emergency_contact_phone: student.emergency_contact_phone || '',
    });

    const handleUpdateSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        editForm.put(route('students.update', student.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowEditModal(false);
            },
        });
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(val || 0);
    };

    const formatDate = (dateStr?: string | null) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    // Calculate age
    const getAge = (birthDateStr?: string | null) => {
        if (!birthDateStr) return null;
        const dob = new Date(birthDateStr);
        const diffMs = Date.now() - dob.getTime();
        const ageDt = new Date(diffMs);
        return Math.abs(ageDt.getUTCFullYear() - 1970);
    };

    const age = getAge(student.birth_date);

    // Attendance rate
    const totalAttendance = attendances.summary.total;
    const presentRate =
        totalAttendance > 0
            ? Math.round(((attendances.summary.hadir + attendances.summary.terlambat) / totalAttendance) * 100)
            : 0;

    // Finances totals
    const totalInvoiced = finances.invoices.reduce((acc, curr) => acc + (curr.total_amount || 0), 0);
    const totalPaid = finances.invoices.reduce((acc, curr) => acc + (curr.paid_amount || 0), 0);
    const totalOutstanding = finances.invoices.reduce((acc, curr) => acc + (curr.remaining_amount || 0), 0);

    return (
        <AuthenticatedLayout>
            <Head title={`Buku Induk - ${student.name}`} />

            <div
                className={
                    isFm27
                        ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none'
                        : 'py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6'
                }
            >
                {/* Flash Success Message */}
                {flash.success && (
                    <div
                        className={
                            isFm27
                                ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between shrink-0'
                                : 'rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800 flex items-center justify-between shadow-sm'
                        }
                    >
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>{flash.success}</span>
                        </div>
                    </div>
                )}

                {isFm27 ? (
                    /* ================================================================= */
                    /* FM27 PLAYER PROFILE HEADER BANNER & TACTICAL SUB-TAB BAR          */
                    /* ================================================================= */
                    <div className="fm-panel p-2.5 shrink-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                            {/* Left: Player Avatar, Name, Position/Rombel & Badges */}
                            <div className="flex items-center space-x-3 min-w-0">
                                <div className="relative shrink-0">
                                    {student.user?.profile_photo_url ? (
                                        <img
                                            src={student.user.profile_photo_url}
                                            alt={student.name}
                                            className="w-12 h-12 rounded object-cover border-2 border-[#1565D8]"
                                        />
                                    ) : (
                                        <div
                                            className={`w-12 h-12 rounded flex items-center justify-center text-lg font-black border-2 shadow-2xs ${
                                                student.gender === 'L'
                                                    ? 'bg-[#14171D] text-white border-[#1565D8]'
                                                    : 'bg-[#14171D] text-rose-300 border-rose-500'
                                            }`}
                                        >
                                            {student.name.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <span className="absolute -bottom-1 -right-1 bg-[#1565D8] text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded border border-white">
                                        #{student.id}
                                    </span>
                                </div>

                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <h1 className="text-sm font-black text-gray-900 uppercase tracking-tight truncate">
                                            {student.name}
                                        </h1>
                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-white border border-gray-300 text-[10px] font-bold text-gray-800">
                                            <span className="inline-block w-2.5 h-2 border border-gray-400 relative overflow-hidden">
                                                <span className="block h-1/2 bg-red-600" />
                                                <span className="block h-1/2 bg-white" />
                                            </span>
                                            IDN
                                        </span>
                                        <span
                                            className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold uppercase ${
                                                student.status === 'aktif'
                                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                                    : student.status === 'calon_siswa'
                                                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                                    : 'bg-blue-100 text-blue-800 border border-blue-300'
                                            }`}
                                        >
                                            {student.status.replace('_', ' ')}
                                        </span>
                                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-[#E2E7ED] text-gray-800 border border-gray-400">
                                            {student.learning_type}
                                        </span>
                                        {student.branch && (
                                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                                                🏢 {student.branch.name}
                                            </span>
                                        )}
                                    </div>

                                    <div className="text-[11px] text-gray-600 font-semibold mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                                        <span>
                                            Posisi/Rombel:{' '}
                                            <strong className="text-gray-900">
                                                {student.current_class?.name || 'Belum Ditentukan'}
                                            </strong>
                                            {(student.grade_level?.name || student.current_class?.grade_level?.name) &&
                                                ` • Tingkat: ${student.grade_level?.name || student.current_class?.grade_level?.name}`}
                                        </span>
                                        <span>•</span>
                                        <span>
                                            Wali Kelas:{' '}
                                            <strong className="text-gray-900">
                                                {student.current_class?.homeroom_teacher?.name || '-'}
                                            </strong>
                                        </span>
                                        <span>•</span>
                                        <span>
                                            Usia: <strong className="text-gray-900">{age ? `${age} Thn` : '-'}</strong> (
                                            {student.gender === 'L' ? 'Laki-laki' : 'Perempuan'})
                                        </span>
                                        <span>•</span>
                                        <span>
                                            NISN: <strong className="text-gray-900">{student.nisn || '-'}</strong> / NIS:{' '}
                                            <strong className="text-gray-900">{student.nis || '-'}</strong>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Right: FM Player Quick Stats & Action Buttons */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <div className="hidden xl:flex items-center space-x-1.5 mr-1">
                                    <div className="bg-white border border-gray-300 rounded px-2 py-1 text-center">
                                        <div className="text-[9px] text-gray-500 font-bold uppercase">Rapor</div>
                                        <div className="text-xs font-black text-blue-700">
                                            {academicDossier?.overall_average && academicDossier.overall_average > 0
                                                ? academicDossier.overall_average
                                                : 'Belum Ada'}
                                        </div>
                                    </div>
                                    <div className="bg-white border border-gray-300 rounded px-2 py-1 text-center">
                                        <div className="text-[9px] text-gray-500 font-bold uppercase">Hadir</div>
                                        <div className="text-xs font-black text-emerald-700">
                                            {attendances.summary.total > 0 ? `${presentRate}%` : 'Belum Ada'}
                                        </div>
                                    </div>
                                    <div className="bg-white border border-gray-300 rounded px-2 py-1 text-center">
                                        <div className="text-[9px] text-gray-500 font-bold uppercase">SPP</div>
                                        <div
                                            className={`text-xs font-black ${
                                                finances.invoices.length === 0
                                                    ? 'text-gray-500'
                                                    : totalOutstanding > 0
                                                    ? 'text-amber-700'
                                                    : 'text-emerald-700'
                                            }`}
                                        >
                                            {finances.invoices.length === 0
                                                ? 'Belum Ada'
                                                : totalOutstanding > 0
                                                ? totalOutstanding >= 1000000
                                                    ? `${(totalOutstanding / 1000000).toFixed(1)} Jt`
                                                    : formatCurrency(totalOutstanding)
                                                : 'Lunas'}
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    href={route('students.index')}
                                    className="px-2.5 py-1 text-[11px] font-bold text-gray-800 bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded transition"
                                >
                                    ← Daftar Siswa
                                </Link>
                                <a
                                    href={route('student-cards.print-single', student.id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 text-[11px] font-bold text-gray-800 bg-white hover:bg-gray-100 border border-[#B5BDC6] rounded transition"
                                >
                                    🪪 Kartu ID
                                </a>
                                {academicDossier?.quick_print_url && (
                                    <a
                                        href={academicDossier.quick_print_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2.5 py-1 text-[11px] font-bold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded transition"
                                    >
                                        📄 Rapor
                                    </a>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(true)}
                                    className="px-2.5 py-1 text-[11px] font-extrabold text-white bg-[#1565D8] hover:bg-[#104FB0] rounded transition shadow-2xs"
                                >
                                    ✎ Edit Profil
                                </button>
                            </div>
                        </div>

                        {/* FM27 Player Sub-Navigation Tabs Bar (Wrapping Grid, No Horizontal Scroll) */}
                        <div className="pt-1.5 border-t border-gray-300 flex flex-wrap items-center gap-1.5">
                            {[
                                { key: 'fm_overview', label: '⚡ Overview & Atribut Pemain' },
                                { key: 'data_pokok', label: '👤 Biodata & Keluarga' },
                                {
                                    key: 'history_perkembangan',
                                    label: `🌱 Linimasa & Trial (${developmentHistory?.summary?.total_mastered_levels ?? 0} Tuntas)`,
                                },
                                {
                                    key: 'akademik',
                                    label: `🏆 Nilai & Rapor${
                                        academicDossier?.overall_average && academicDossier.overall_average > 0
                                            ? ` (${academicDossier.overall_average})`
                                            : ''
                                    }`,
                                },
                                {
                                    key: 'progres_materi',
                                    label: `🌳 Pohon Materi (${masteryReport?.summary?.total_mastered ?? 0})`,
                                },
                                {
                                    key: 'evaluasi',
                                    label: `📋 Evaluasi & BK (${evaluations.length + counselingRecords.length})`,
                                },
                                {
                                    key: 'presensi_keuangan',
                                    label: `💰 Presensi & Kontrak SPP`,
                                },
                                {
                                    key: 'kartu_pelajar',
                                    label: `🪪 Kartu Pelajar Digital`,
                                },
                                {
                                    key: 'mutasi_cabang',
                                    label: `🏢 Mutasi Cabang (${branchTransfers.length})`,
                                },
                            ].map((tab) => {
                                const isActive = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveTab(tab.key as any)}
                                        className={`px-2.5 py-1 rounded text-[11px] transition border ${
                                            isActive
                                                ? 'bg-[#14171D] text-white border-black font-extrabold shadow-2xs'
                                                : 'bg-[#E2E6EC] text-gray-800 border-[#B5BDC6] font-semibold hover:bg-[#D5DBE3]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Breadcrumb & Navigation Bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
                                <Link href={route('dashboard')} className="hover:text-indigo-600">
                                    Dashboard
                                </Link>
                                <span>/</span>
                                <Link href={route('students.index')} className="hover:text-indigo-600">
                                    Buku Induk Siswa
                                </Link>
                                <span>/</span>
                                <span className="font-semibold text-gray-900">{student.name}</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <Link
                                    href={route('students.index')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition shadow-sm"
                                >
                                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                    Kembali ke Daftar
                                </Link>
                                <a
                                    href={route('student-cards.print-single', student.id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition shadow-sm"
                                >
                                    <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                    </svg>
                                    Cetak Kartu Pelajar
                                </a>
                                {academicDossier?.quick_print_url && (
                                    <a
                                        href={academicDossier.quick_print_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition shadow-sm"
                                        title="Buka Lembar Rapor Siswa (Presisi Tinggi)"
                                    >
                                        <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        Lihat Rapor
                                    </a>
                                )}
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition shadow-sm"
                                >
                                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                    </svg>
                                    Cetak Lembar
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(true)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition shadow-sm"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                    Edit Profil Siswa
                                </button>
                            </div>
                        </div>

                        {/* Student Hero Profile Header */}
                        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-indigo-50/60 via-purple-50/30 to-transparent rounded-full -mr-24 -mt-24 pointer-events-none" />

                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                                <div className="flex items-start sm:items-center gap-5">
                                    {/* Avatar */}
                                    <div className="relative">
                                        {student.user?.profile_photo_url ? (
                                            <img
                                                src={student.user.profile_photo_url}
                                                alt={student.name}
                                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-indigo-100 shadow-sm"
                                            />
                                        ) : (
                                            <div
                                                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl font-extrabold shadow-sm ${
                                                    student.gender === 'L'
                                                        ? 'bg-blue-100 text-blue-700 border-2 border-blue-200'
                                                        : 'bg-rose-100 text-rose-700 border-2 border-rose-200'
                                                }`}
                                            >
                                                {student.name.charAt(0)}
                                            </div>
                                        )}
                                        <span
                                            className={`absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border-2 border-white uppercase shadow-sm ${
                                                student.gender === 'L' ? 'bg-blue-600 text-white' : 'bg-rose-600 text-white'
                                            }`}
                                        >
                                            {student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                                        </span>
                                    </div>

                                    {/* Main Info */}
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                                                {student.name}
                                            </h1>

                                            {/* Status Badge */}
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                                    student.status === 'aktif'
                                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                                        : student.status === 'lulus'
                                                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                                        : student.status === 'calon_siswa'
                                                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                                        : 'bg-rose-100 text-rose-800 border border-rose-200'
                                                }`}
                                            >
                                                ● {student.status.replace('_', ' ')}
                                            </span>

                                            {/* Learning Type Badge */}
                                            {student.learning_type === 'homeschooling' ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                                                    ★ Homeschooling
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200">
                                                    Reguler
                                                </span>
                                            )}

                                            {/* Branch Badge */}
                                            {student.branch && (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                                    <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                    </svg>
                                                    {student.branch.name} ({student.branch.code})
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-500">
                                            <span>NISN: <strong className="text-gray-800">{student.nisn || '-'}</strong></span>
                                            <span>•</span>
                                            <span>NIS: <strong className="text-gray-800">{student.nis || '-'}</strong></span>
                                            <span>•</span>
                                            <span>NIK: <strong className="text-gray-800">{student.nik || '-'}</strong></span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-600 pt-1">
                                            <div className="flex items-center gap-1.5">
                                                <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                </svg>
                                                <span>
                                                    Rombel Saat Ini: <strong className="text-gray-900">{student.current_class?.name || 'Belum Ditentukan'}</strong>
                                                    {(student.grade_level?.name || student.current_class?.grade_level?.name) && (
                                                        <span className="text-indigo-700 font-semibold"> • Tingkat: {student.grade_level?.name || student.current_class?.grade_level?.name}</span>
                                                    )}
                                                </span>
                                            </div>
                                            {student.current_class?.homeroom_teacher && (
                                                <>
                                                    <span>•</span>
                                                    <div className="flex items-center gap-1.5">
                                                        <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                        </svg>
                                                        <span>Wali Kelas: <strong className="text-gray-900">{student.current_class.homeroom_teacher.name}</strong></span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Stats Badges */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 shrink-0 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
                                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center min-w-[90px]">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Rapor Siswa</span>
                                        <span className="text-xl font-extrabold text-blue-600 block mt-0.5">
                                            {academicDossier?.overall_average && academicDossier.overall_average > 0
                                                ? academicDossier.overall_average
                                                : '-'}
                                        </span>
                                        <span className="text-[10px] text-gray-500 font-semibold">
                                            {academicDossier?.total_graded_subjects ?? 0}/{academicDossier?.total_subjects ?? 0} Mapel
                                        </span>
                                    </div>
                                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center min-w-[90px]">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Kehadiran</span>
                                        <span className="text-xl font-extrabold text-emerald-600 block mt-0.5">{presentRate}%</span>
                                        <span className="text-[10px] text-gray-500">{attendances.summary.hadir} Hadir</span>
                                    </div>
                                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center min-w-[90px]">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Sisa Tagihan</span>
                                        <span className={`text-lg font-extrabold block mt-0.5 ${totalOutstanding > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                            {totalOutstanding > 0 ? (totalOutstanding >= 1000000 ? `${(totalOutstanding / 1000000).toFixed(1)} jt` : formatCurrency(totalOutstanding)) : 'Lunas'}
                                        </span>
                                        <span className="text-[10px] text-gray-500">{finances.invoices.length} Tagihan</span>
                                    </div>
                                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center min-w-[90px]">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Usia Siswa</span>
                                        <span className="text-xl font-extrabold text-indigo-600 block mt-0.5">{age ? `${age} thn` : '-'}</span>
                                        <span className="text-[10px] text-gray-500">{student.birth_place || 'TTL'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Navigation Tabs Bar */}
                            <div className="mt-8 border-b border-gray-200">
                                <nav className="-mb-px flex space-x-2 sm:space-x-6 overflow-x-auto text-xs sm:text-sm font-semibold">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('data_pokok')}
                                        className={`pb-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                                            activeTab === 'data_pokok'
                                                ? 'border-indigo-600 text-indigo-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        Data Pokok & Orang Tua
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('history_perkembangan')}
                                        className={`pb-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                                            activeTab === 'history_perkembangan'
                                                ? 'border-emerald-600 text-emerald-700 font-bold'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <span className="text-base">🌱</span>
                                        <span>Linimasa Perkembangan</span>
                                        {developmentHistory?.summary && (
                                            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-extrabold border border-emerald-200">
                                                {developmentHistory.summary.total_mastered_levels} Tuntas
                                            </span>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('kartu_pelajar')}
                                        className={`pb-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                                            activeTab === 'kartu_pelajar'
                                                ? 'border-indigo-600 text-indigo-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                        </svg>
                                        Kartu Pelajar Digital
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('akademik')}
                                        className={`pb-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                                            activeTab === 'akademik'
                                                ? 'border-indigo-600 text-indigo-600 font-bold'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <span className="text-base">🏆</span>
                                        <span>Nilai & Rapor Lengkap</span>
                                        {academicDossier?.overall_average && academicDossier.overall_average > 0 ? (
                                            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-blue-100 text-blue-800 font-black border border-blue-200">
                                                {academicDossier.overall_average}
                                            </span>
                                        ) : null}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('progres_materi')}
                                        className={`pb-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                                            activeTab === 'progres_materi'
                                                ? 'border-emerald-600 text-emerald-700 font-bold'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <span>🌳</span>
                                        <span>Progres Materi ({masteryReport?.summary?.total_mastered ?? 0} Tuntas)</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('evaluasi')}
                                        className={`pb-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                                            activeTab === 'evaluasi'
                                                ? 'border-indigo-600 text-indigo-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                        </svg>
                                        Evaluasi & BK ({evaluations.length + counselingRecords.length})
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('presensi_keuangan')}
                                        className={`pb-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                                            activeTab === 'presensi_keuangan'
                                                ? 'border-indigo-600 text-indigo-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Presensi & Keuangan
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('mutasi_cabang')}
                                        className={`pb-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
                                            activeTab === 'mutasi_cabang'
                                                ? 'border-indigo-600 text-indigo-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                        </svg>
                                        Mutasi Cabang ({branchTransfers.length})
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </>
                )}

                {/* Tab 0 (FM27 Default): Overview & Atribut Pemain */}
                {activeTab === 'fm_overview' && (
                    <Fm27StudentPlayerOverview
                        student={student}
                        age={age}
                        presentRate={presentRate}
                        attendances={attendances}
                        totalInvoiced={totalInvoiced}
                        totalPaid={totalPaid}
                        totalOutstanding={totalOutstanding}
                        academicDossier={academicDossier}
                        masteryReport={masteryReport}
                        developmentHistory={developmentHistory}
                        evaluations={evaluations}
                        counselingRecords={counselingRecords}
                        enrollments={enrollments}
                        allSubjectsWithTopics={allSubjectsWithTopics}
                        formatCurrency={formatCurrency}
                        formatDate={formatDate}
                        onSelectTab={(tab) => setActiveTab(tab)}
                        onOpenEdit={() => setShowEditModal(true)}
                    />
                )}

                {/* Tab 1: Data Pokok & Orang Tua */}
                {activeTab === 'data_pokok' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Biodata Lengkap */}
                            <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
                                <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                    </svg>
                                    Identitas Pokok Siswa
                                </h3>

                                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5 text-xs sm:text-sm">
                                    <div>
                                        <dt className="text-gray-500 font-medium">Nama Lengkap</dt>
                                        <dd className="font-semibold text-gray-900 mt-0.5">{student.name}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Jenis Kelamin</dt>
                                        <dd className="font-semibold text-gray-900 mt-0.5">
                                            {student.gender === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">NISN</dt>
                                        <dd className="font-mono font-semibold text-gray-900 mt-0.5">{student.nisn || '-'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">NIS / NIPD</dt>
                                        <dd className="font-mono font-semibold text-gray-900 mt-0.5">{student.nis || '-'} / {student.nipd || '-'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">NIK Siswa / No. KK</dt>
                                        <dd className="font-mono font-semibold text-gray-900 mt-0.5">{student.nik || '-'} / {student.kk_number || '-'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Anak Ke- / Jml Saudara</dt>
                                        <dd className="font-medium text-gray-900 mt-0.5">
                                            {student.child_order || '-'} / {student.siblings_count ?? '-'} saudara
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Sekolah Asal</dt>
                                        <dd className="font-medium text-gray-900 mt-0.5">{student.previous_school || '-'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Berat / Tinggi Badan</dt>
                                        <dd className="font-medium text-gray-900 mt-0.5">
                                            {student.weight_kg ? `${student.weight_kg} kg` : '-'} / {student.height_cm ? `${student.height_cm} cm` : '-'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Tempat, Tanggal Lahir</dt>
                                        <dd className="font-medium text-gray-900 mt-0.5">
                                            {student.birth_place || '-'}, {formatDate(student.birth_date)} {age ? `(${age} tahun)` : ''}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Agama</dt>
                                        <dd className="font-medium text-gray-900 mt-0.5">{student.religion || '-'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Golongan Darah</dt>
                                        <dd className="font-semibold text-gray-900 mt-0.5">
                                            {student.blood_type ? (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-mono text-xs border border-rose-200">
                                                    Gol. {student.blood_type}
                                                </span>
                                            ) : (
                                                '-'
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Tanggal Diterima Masuk</dt>
                                        <dd className="font-medium text-gray-900 mt-0.5">{formatDate(student.admission_date)}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Jalur Pembelajaran</dt>
                                        <dd className="font-semibold text-gray-900 mt-0.5 capitalize">{student.learning_type}</dd>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <dt className="text-gray-500 font-medium">Alamat Lengkap</dt>
                                        <dd className="font-normal text-gray-800 mt-0.5 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-200/70 space-y-1.5">
                                            <p>{formatFullAddress(student) || 'Belum diisi'}</p>
                                            {(student.province_name || student.regency_name || student.district_name || student.village_name || student.hamlet || student.postal_code) && (
                                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1.5 border-t border-slate-200/80 text-[11px] text-slate-600">
                                                    <div><span className="text-slate-400">Dusun:</span> {student.hamlet || '-'}</div>
                                                    <div><span className="text-slate-400">Kel./Desa:</span> {student.village_name || '-'}</div>
                                                    <div><span className="text-slate-400">Kecamatan:</span> {student.district_name || '-'}</div>
                                                    <div><span className="text-slate-400">Kab./Kota:</span> {student.regency_name || '-'}</div>
                                                    <div><span className="text-slate-400">Propinsi:</span> {student.province_name || '-'}</div>
                                                    <div><span className="text-slate-400">Kode Pos:</span> {student.postal_code || '-'}</div>
                                                    <div><span className="text-slate-400">Lintang / Bujur:</span> {student.latitude && student.longitude ? `${student.latitude}, ${student.longitude}` : '-'}</div>
                                                    <div><span className="text-slate-400">Jarak ke Sekolah:</span> {student.distance_to_school_km ? `${student.distance_to_school_km} km` : '-'}</div>
                                                </div>
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">No. Telepon / WhatsApp Siswa</dt>
                                        <dd className="font-mono text-gray-900 mt-0.5">{student.phone || '-'}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-gray-500 font-medium">Email Siswa</dt>
                                        <dd className="font-mono text-gray-900 mt-0.5">{student.email || '-'}</dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Data Orang Tua & Wali */}
                            <div className="space-y-6">
                                <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
                                    <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100 flex items-center gap-2">
                                        <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                        Orang Tua / Wali Siswa
                                    </h3>

                                    <div className="space-y-4 text-xs sm:text-sm">
                                        {/* Ayah */}
                                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                                            <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider block">Ayah Kandung</span>
                                            <div className="mt-1 flex items-center justify-between">
                                                <span className="font-semibold text-gray-900 text-sm">{student.father_name || 'Tidak dicatat'}</span>
                                                {student.father_phone && (
                                                    <a
                                                        href={`https://wa.me/${student.father_phone.replace(/[^0-9]/g, '')}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-mono text-xs font-semibold"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.106.005.249-.04.39.299.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.861.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.203c.043.071.043.418-.101.823z" />
                                                        </svg>
                                                        {student.father_phone}
                                                    </a>
                                                )}
                                            </div>
                                            {(student.father_nik || student.father_birth_year || student.father_education || student.father_occupation || student.father_income) && (
                                                <div className="mt-2 pt-2 border-t border-slate-200/70 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                                                    <div><span className="text-slate-400">NIK:</span> {student.father_nik || '-'}</div>
                                                    <div><span className="text-slate-400">Thn Lahir:</span> {student.father_birth_year || '-'}</div>
                                                    <div><span className="text-slate-400">Pendidikan:</span> {student.father_education || '-'}</div>
                                                    <div><span className="text-slate-400">Pekerjaan:</span> {student.father_occupation || '-'}</div>
                                                    <div className="col-span-2"><span className="text-slate-400">Penghasilan:</span> {student.father_income || '-'}</div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Ibu */}
                                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                                            <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider block">Ibu Kandung</span>
                                            <div className="mt-1 flex items-center justify-between">
                                                <span className="font-semibold text-gray-900 text-sm">{student.mother_name || 'Tidak dicatat'}</span>
                                                {student.mother_phone && (
                                                    <a
                                                        href={`https://wa.me/${student.mother_phone.replace(/[^0-9]/g, '')}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-mono text-xs font-semibold"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.106.005.249-.04.39.299.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.861.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.203c.043.071.043.418-.101.823z" />
                                                        </svg>
                                                        {student.mother_phone}
                                                    </a>
                                                )}
                                            </div>
                                            {(student.mother_nik || student.mother_birth_year || student.mother_education || student.mother_occupation || student.mother_income) && (
                                                <div className="mt-2 pt-2 border-t border-slate-200/70 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                                                    <div><span className="text-slate-400">NIK:</span> {student.mother_nik || '-'}</div>
                                                    <div><span className="text-slate-400">Thn Lahir:</span> {student.mother_birth_year || '-'}</div>
                                                    <div><span className="text-slate-400">Pendidikan:</span> {student.mother_education || '-'}</div>
                                                    <div><span className="text-slate-400">Pekerjaan:</span> {student.mother_occupation || '-'}</div>
                                                    <div className="col-span-2"><span className="text-slate-400">Penghasilan:</span> {student.mother_income || '-'}</div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Wali */}
                                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                                            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Wali Siswa (Opsional)</span>
                                            <div className="mt-1 flex items-center justify-between">
                                                <span className="font-semibold text-gray-900 text-sm">{student.guardian_name || '-'}</span>
                                                {student.guardian_phone && (
                                                    <span className="font-mono text-xs text-gray-600">{student.guardian_phone}</span>
                                                )}
                                            </div>
                                            {(student.guardian_nik || student.guardian_birth_year || student.guardian_education || student.guardian_occupation || student.guardian_income) && (
                                                <div className="mt-2 pt-2 border-t border-slate-200/70 grid grid-cols-2 gap-1.5 text-[11px] text-slate-600">
                                                    <div><span className="text-slate-400">NIK:</span> {student.guardian_nik || '-'}</div>
                                                    <div><span className="text-slate-400">Thn Lahir:</span> {student.guardian_birth_year || '-'}</div>
                                                    <div><span className="text-slate-400">Pendidikan:</span> {student.guardian_education || '-'}</div>
                                                    <div><span className="text-slate-400">Pekerjaan:</span> {student.guardian_occupation || '-'}</div>
                                                    <div className="col-span-2"><span className="text-slate-400">Penghasilan:</span> {student.guardian_income || '-'}</div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Kontak Darurat */}
                                        <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200">
                                            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">Kontak Darurat</span>
                                            <div className="mt-1 flex items-center justify-between">
                                                <span className="font-semibold text-amber-950 text-sm">{student.emergency_contact_name || 'Belum diatur'}</span>
                                                {student.emergency_contact_phone && (
                                                    <span className="font-mono text-xs font-bold text-amber-900">{student.emergency_contact_phone}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Catatan Kesehatan & Khusus */}
                                <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
                                    <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                                        <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                        </svg>
                                        Riwayat Medis & Catatan Gaya Belajar
                                    </h3>
                                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs sm:text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                                        {student.medical_history || 'Tidak ada catatan alergi, penyakit khusus, atau kebutuhan khusus yang dicatat.'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab: History Perkembangan Siswa Terpadu */}
                {activeTab === 'history_perkembangan' && developmentHistory && (
                    <StudentDevelopmentHistoryTab
                        student={student}
                        history={developmentHistory}
                        evaluations={evaluations}
                        enrollments={enrollments}
                    />
                )}

                {/* Tab 2: Kartu Pelajar Digital */}
                {activeTab === 'kartu_pelajar' && (
                    <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 shadow-sm space-y-8">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Kartu Pelajar Siswa Digital</h3>
                                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                    Pratinjau fisik dua sisi (depan & belakang) kartu pelajar standar ISO ID-1 dengan verifikasi QR code dinamis.
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <a
                                    href={route('student-cards.print-single', student.id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-sm"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                    </svg>
                                    Cetak Kartu Fisik
                                </a>
                            </div>
                        </div>

                        {/* Interactive Card Preview */}
                        <div className="flex flex-col items-center justify-center py-6 bg-slate-50/60 rounded-2xl border border-slate-200/60">
                            <StudentCardItem
                                student={cardData.student}
                                school={cardData.school}
                                academicYear={cardData.academic_year}
                                principalName={cardData.principal_name}
                                principalNip={cardData.principalNip}
                                mode="interactive"
                            />
                        </div>

                        {/* Verification & Barcode Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-2">
                                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wider block">Verifikasi Keaslian QR Code</span>
                                <p className="text-xs text-gray-600">
                                    QR Code pada kartu pelajar dapat di-scan oleh publik atau mesin scanner gerbang sekolah untuk membuktikan status keaktifan siswa.
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                    <input
                                        type="text"
                                        readOnly
                                        value={cardData.student.qr_verification_url}
                                        className="w-full text-xs font-mono bg-white border border-indigo-200 rounded-lg p-2 text-gray-700 select-all"
                                    />
                                    <a
                                        href={cardData.student.qr_verification_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 whitespace-nowrap"
                                    >
                                        Buka Verifikasi
                                    </a>
                                </div>
                            </div>

                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">Identifikasi Barcode & Presensi</span>
                                <p className="text-xs text-gray-600">
                                    Nomor identitas barcode yang di-encode ke kartu pelajar:
                                </p>
                                <div className="p-2.5 bg-white border border-gray-300 rounded-lg font-mono text-center font-bold text-lg text-gray-900 tracking-widest">
                                    {cardData.student.barcode_value}
                                </div>
                            </div>
                        </div>
                    </div>
                )}



                {/* Tab 4: Nilai, Ujian & Rapor Lengkap (Football Manager Style) */}
                {activeTab === 'akademik' && (
                    <div className="space-y-6">
                        {academicPlacement && (
                            <StudentSubjectPlacementPanel
                                studentId={student.id}
                                effectiveSubjects={academicPlacement.effective_subjects}
                                availableClasses={academicPlacement.available_classes}
                            />
                        )}
                        {academicDossier ? (
                            <StudentAcademicDossierTab
                                student={student}
                                academicDossier={academicDossier}
                                enrollments={enrollments}
                                attendanceSummary={attendances.summary}
                            />
                        ) : (
                        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Riwayat Penempatan Rombel (Enrollment History)</h3>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                        Perjalanan kelas dan rombongan belajar siswa sepanjang tahun ajaran di sekolah.
                                    </p>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm">
                                    <thead className="bg-gray-50/75 text-gray-600 uppercase text-[11px] font-semibold border-b border-gray-200">
                                        <tr>
                                            <th className="py-3 px-4">Tahun Ajaran</th>
                                            <th className="py-3 px-4">Nama Kelas / Rombel</th>
                                            <th className="py-3 px-4">Tingkat Jenjang</th>
                                            <th className="py-3 px-4">Wali Kelas</th>
                                            <th className="py-3 px-4">Tanggal Masuk Rombel</th>
                                            <th className="py-3 px-4 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {enrollments.length > 0 ? (
                                            enrollments.map((en) => (
                                                <tr key={en.id} className="hover:bg-slate-50/50 transition">
                                                    <td className="py-3 px-4 font-semibold text-gray-900">
                                                        {en.academic_year?.name || '-'}
                                                    </td>
                                                    <td className="py-3 px-4 font-bold text-indigo-700">
                                                        {en.school_class?.name || '-'}
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-600">
                                                        {en.school_class?.grade_level?.name || '-'}
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-700 font-medium">
                                                        {en.school_class?.homeroom_teacher?.name || '-'}
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-500 font-mono">
                                                        {formatDate(en.enrolled_at || en.created_at)}
                                                    </td>
                                                    <td className="py-3 px-4 text-center">
                                                        <span
                                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                                                en.status === 'aktif'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : 'bg-gray-100 text-gray-700'
                                                            }`}
                                                        >
                                                            {en.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={6} className="py-8 text-center text-gray-400">
                                                    Belum ada riwayat penempatan rombel yang tercatat.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )
                    }
                    </div>
                )}

                {/* Tab Progres Materi & Penguasaan Kompetensi (Layer 4) */}
                {activeTab === 'progres_materi' && (
                    <StudentMasteryProgressTab
                        student={student}
                        masteryReport={masteryReport}
                        allSubjects={allSubjectsWithTopics}
                        teachers={teachers}
                    />
                )}

                {/* Tab 5: Evaluasi & BK */}
                {activeTab === 'evaluasi' && (
                    <div className="space-y-6">
                        {/* Jurnal Mengajar & Evaluasi Belajar */}
                        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Evaluasi & Jurnal Belajar Siswa</h3>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                        Catatan kemajuan belajar, skor kriteria pemahaman materi, dan umpan balik guru per sesi.
                                    </p>
                                </div>
                                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                    {evaluations.length} Catatan Evaluasi
                                </span>
                            </div>

                            <div className="space-y-4">
                                {evaluations.length > 0 ? (
                                    evaluations.map((ev) => (
                                        <div
                                            key={ev.id}
                                            className="p-5 rounded-2xl border border-gray-200 hover:border-indigo-200 transition bg-slate-50/40 space-y-3"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-indigo-700 text-sm">
                                                        {ev.teaching_journal?.subject?.name || 'Mata Pelajaran'}
                                                    </span>
                                                    <span className="text-gray-400">•</span>
                                                    <span className="text-xs text-gray-600">
                                                        Guru: <strong>{ev.teaching_journal?.employee?.name || '-'}</strong>
                                                    </span>
                                                    <span className="text-gray-400">•</span>
                                                    <span className="text-xs text-gray-500 font-mono">
                                                        {formatDate(ev.teaching_journal?.journal_date)}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {ev.achievement_tag && (
                                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                                            ★ {ev.achievement_tag}
                                                        </span>
                                                    )}
                                                    {ev.comprehension_score !== null && ev.comprehension_score !== undefined && (
                                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 font-mono">
                                                            Skor: {ev.comprehension_score}/100
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {ev.teaching_journal?.topic && (
                                                <p className="text-xs text-gray-600 font-medium">
                                                    Materi: <em>"{ev.teaching_journal.topic}"</em>
                                                </p>
                                            )}

                                            {ev.formal_narrative && (
                                                <div className="p-3 bg-white rounded-xl border border-gray-200/80 text-xs sm:text-sm text-gray-800 leading-relaxed">
                                                    {ev.formal_narrative}
                                                </div>
                                            )}

                                            {ev.criteria_scores && ev.criteria_scores.length > 0 && (
                                                <div className="flex flex-wrap gap-2 pt-1">
                                                    {ev.criteria_scores.map((cs) => (
                                                        <span
                                                            key={cs.id}
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white rounded-lg border border-gray-200 text-xs text-gray-700"
                                                        >
                                                            <span>{cs.criterion?.name || 'Kriteria'}:</span>
                                                            <strong className="text-indigo-600 font-mono">{cs.score}</strong>
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-gray-400 text-xs sm:text-sm">
                                        Belum ada rekaman evaluasi dari jurnal guru.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Catatan BK & Konseling */}
                        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Catatan Bimbingan Konseling (BK) & Prestasi</h3>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                        Rekap sesi konseling, pencapaian prestasi, atau tindak lanjut kedisiplinan siswa.
                                    </p>
                                </div>
                                <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                    {counselingRecords.length} Catatan
                                </span>
                            </div>

                            <div className="space-y-3">
                                {counselingRecords.length > 0 ? (
                                    counselingRecords.map((cr) => (
                                        <div
                                            key={cr.id}
                                            className="p-4 rounded-xl border border-gray-200 bg-slate-50/50 space-y-2 text-xs sm:text-sm"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                                                            cr.type === 'prestasi'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : cr.type === 'pelanggaran'
                                                                ? 'bg-rose-100 text-rose-800'
                                                                : 'bg-blue-100 text-blue-800'
                                                        }`}
                                                    >
                                                        {cr.type}
                                                    </span>
                                                    <h4 className="font-bold text-gray-900">{cr.title}</h4>
                                                </div>
                                                <span className="text-xs text-gray-500 font-mono">{formatDate(cr.incident_date)}</span>
                                            </div>

                                            {cr.description && (
                                                <p className="text-gray-700 leading-relaxed">{cr.description}</p>
                                            )}

                                            {cr.action_taken && (
                                                <div className="p-2.5 bg-white rounded-lg border border-gray-200 text-xs text-gray-600">
                                                    <strong>Tindakan / Solusi:</strong> {cr.action_taken}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-6 text-gray-400 text-xs sm:text-sm">
                                        Tidak ada catatan pelanggaran atau konseling khusus untuk siswa ini.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab 6: Presensi & Keuangan */}
                {activeTab === 'presensi_keuangan' && (
                    <div className="space-y-6">
                        {/* Section A: Presensi Kehadiran */}
                        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Rekapitulasi Presensi Kehadiran</h3>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                        Statistik presensi harian, keterlambatan, dan riwayat surat perizinan sakit/izin.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-gray-700">Persentase Kehadiran:</span>
                                    <span className="px-3 py-1 rounded-full text-sm font-extrabold bg-emerald-100 text-emerald-800 font-mono">
                                        {presentRate}%
                                    </span>
                                </div>
                            </div>

                            {/* Attendance Cards */}
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
                                    <span className="text-[10px] font-bold text-emerald-800 uppercase block">Hadir</span>
                                    <span className="text-2xl font-black text-emerald-700 block mt-0.5">{attendances.summary.hadir}</span>
                                </div>
                                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-center">
                                    <span className="text-[10px] font-bold text-amber-800 uppercase block">Terlambat</span>
                                    <span className="text-2xl font-black text-amber-700 block mt-0.5">{attendances.summary.terlambat}</span>
                                </div>
                                <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-center">
                                    <span className="text-[10px] font-bold text-blue-800 uppercase block">Sakit</span>
                                    <span className="text-2xl font-black text-blue-700 block mt-0.5">{attendances.summary.sakit}</span>
                                </div>
                                <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-center">
                                    <span className="text-[10px] font-bold text-purple-800 uppercase block">Izin</span>
                                    <span className="text-2xl font-black text-purple-700 block mt-0.5">{attendances.summary.izin}</span>
                                </div>
                                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-center col-span-2 sm:col-span-1">
                                    <span className="text-[10px] font-bold text-rose-800 uppercase block">Alpa / Bolos</span>
                                    <span className="text-2xl font-black text-rose-700 block mt-0.5">{attendances.summary.alpa}</span>
                                </div>
                            </div>

                            {/* Recent Attendances Table */}
                            <div className="pt-2">
                                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">15 Log Presensi Terakhir</h4>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                                            <tr>
                                                <th className="py-2.5 px-3">Tanggal</th>
                                                <th className="py-2.5 px-3">Sesi / Mapel</th>
                                                <th className="py-2.5 px-3">Jam Masuk</th>
                                                <th className="py-2.5 px-3">Status</th>
                                                <th className="py-2.5 px-3">Catatan</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {attendances.recent.length > 0 ? (
                                                attendances.recent.map((at) => (
                                                    <tr key={at.id} className="hover:bg-slate-50/50">
                                                        <td className="py-2 px-3 font-semibold font-mono text-gray-900">{formatDate(at.date)}</td>
                                                        <td className="py-2 px-3 text-gray-700">{at.subject?.name || at.session_name || 'Presensi Harian'}</td>
                                                        <td className="py-2 px-3 font-mono text-gray-600">{at.check_in || '-'}</td>
                                                        <td className="py-2 px-3">
                                                            <span
                                                                className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${
                                                                    at.status === 'hadir'
                                                                        ? 'bg-emerald-100 text-emerald-800'
                                                                        : at.status === 'sakit'
                                                                        ? 'bg-blue-100 text-blue-800'
                                                                        : at.status === 'izin'
                                                                        ? 'bg-purple-100 text-purple-800'
                                                                        : at.status === 'terlambat'
                                                                        ? 'bg-amber-100 text-amber-800'
                                                                        : 'bg-rose-100 text-rose-800'
                                                                }`}
                                                            >
                                                                {at.status}
                                                            </span>
                                                        </td>
                                                        <td className="py-2 px-3 text-gray-500">{at.notes || '-'}</td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={5} className="py-4 text-center text-gray-400">Belum ada catatan presensi.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Section B: Tagihan SPP & Keuangan */}
                        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 shadow-sm space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Tagihan & Rekap Keuangan SPP</h3>
                                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                                        Status pembayaran biaya pendidikan, riwayat pelunasan invoice, dan tarif khusus siswa.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Link
                                        href={route('billing.index')}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100"
                                    >
                                        Buka Modul Keuangan SPP
                                    </Link>
                                </div>
                            </div>

                            {/* Finance Stats */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Total Tagihan Diterbitkan</span>
                                    <span className="text-xl font-bold text-gray-900 block mt-1 font-mono">
                                        {formatCurrency(totalInvoiced)}
                                    </span>
                                </div>
                                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">Total Terbayar</span>
                                    <span className="text-xl font-bold text-emerald-700 block mt-1 font-mono">
                                        {formatCurrency(totalPaid)}
                                    </span>
                                </div>
                                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                                    <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block">Sisa Tunggakan Belum Dibayar</span>
                                    <span className="text-xl font-bold text-amber-700 block mt-1 font-mono">
                                        {formatCurrency(totalOutstanding)}
                                    </span>
                                </div>
                            </div>

                            {/* Invoices List Table */}
                            <div className="pt-2">
                                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">Daftar Tagihan Siswa</h4>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs sm:text-sm">
                                        <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                                            <tr>
                                                <th className="py-3 px-3">No. Invoice</th>
                                                <th className="py-3 px-3">Pos Tagihan / Deskripsi</th>
                                                <th className="py-3 px-3">Periode</th>
                                                <th className="py-3 px-3">Jatuh Tempo</th>
                                                <th className="py-3 px-3 text-right">Total</th>
                                                <th className="py-3 px-3 text-right">Terbayar</th>
                                                <th className="py-3 px-3 text-right">Sisa</th>
                                                <th className="py-3 px-3 text-center">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {finances.invoices.length > 0 ? (
                                                finances.invoices.map((inv) => (
                                                    <tr key={inv.id} className="hover:bg-slate-50/50">
                                                        <td className="py-3 px-3 font-mono font-semibold text-gray-900">{inv.invoice_number}</td>
                                                        <td className="py-3 px-3">
                                                            <div className="font-semibold text-gray-800">{inv.title}</div>
                                                            {inv.fee_tariff && (
                                                                <span className="text-[11px] text-gray-400">{inv.fee_tariff.name}</span>
                                                            )}
                                                        </td>
                                                        <td className="py-3 px-3 font-mono text-gray-600">{inv.period || '-'}</td>
                                                        <td className="py-3 px-3 font-mono text-gray-600">{formatDate(inv.due_date)}</td>
                                                        <td className="py-3 px-3 text-right font-mono font-semibold text-gray-900">{formatCurrency(inv.total_amount)}</td>
                                                        <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-600">{formatCurrency(inv.paid_amount)}</td>
                                                        <td className="py-3 px-3 text-right font-mono font-semibold text-rose-600">{formatCurrency(inv.remaining_amount)}</td>
                                                        <td className="py-3 px-3 text-center">
                                                            <span
                                                                className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                                                    inv.status === 'lunas'
                                                                        ? 'bg-emerald-100 text-emerald-800'
                                                                        : inv.status === 'sebagian'
                                                                        ? 'bg-amber-100 text-amber-800'
                                                                        : 'bg-rose-100 text-rose-800'
                                                                }`}
                                                            >
                                                                {inv.status.replace('_', ' ')}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={8} className="py-8 text-center text-gray-400">Belum ada tagihan yang diterbitkan untuk siswa ini.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab 7: Riwayat Mutasi Cabang Siswa */}
                {activeTab === 'mutasi_cabang' && (
                    <div className="space-y-6">
                        {/* Current Branch Card */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xl">
                                    🏢
                                </div>
                                <div>
                                    <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                                        Kampus / Cabang Siswa Saat Ini
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                                        {student.branch?.name || 'Habibie School Pusat'} ({student.branch?.code || 'PST'})
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Rombel Saat Ini: <strong className="text-slate-800">{student.current_class?.name || 'Belum Ada Rombel'}</strong> &bull; Jalur: {student.learning_type}
                                    </p>
                                </div>
                            </div>

                            <Link
                                href={route('student-branch-transfers.index')}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-xs self-start sm:self-auto"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                                <span>Ajukan / Kelola Mutasi Cabang</span>
                            </Link>
                        </div>

                        {/* Transfer History Table */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                            <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
                                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                                    Riwayat Pengajuan Mutasi ({branchTransfers.length})
                                </h4>
                                <span className="text-xs text-slate-400">
                                    Log alur persetujuan perpindahan cabang siswa
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                                        <tr>
                                            <th className="py-3 px-4">No. Registrasi</th>
                                            <th className="py-3 px-4">Rute Perpindahan</th>
                                            <th className="py-3 px-4">Tanggal Efektif</th>
                                            <th className="py-3 px-4">Alasan & Dokumen</th>
                                            <th className="py-3 px-4">Status Approval</th>
                                            <th className="py-3 px-4">Catatan Evaluasi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {branchTransfers.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="py-8 text-center text-slate-400">
                                                    Siswa ini belum pernah memiliki riwayat mutasi antar cabang.
                                                </td>
                                            </tr>
                                        ) : (
                                            branchTransfers.map((t) => (
                                                <tr key={t.id} className="hover:bg-slate-50/50">
                                                    <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                                                        {t.transfer_number}
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                                                            <span>{t.from_branch?.code || 'PST'}</span>
                                                            <span className="text-slate-400">&rarr;</span>
                                                            <span className="text-indigo-700">{t.to_branch?.code}</span>
                                                        </div>
                                                        <div className="text-[11px] text-slate-400">
                                                            Ke: {t.to_branch?.name} {t.to_class ? `(${t.to_class.name})` : ''}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 font-medium text-slate-700">
                                                        {t.effective_date}
                                                    </td>
                                                    <td className="py-3 px-4 max-w-xs">
                                                        <div className="truncate text-slate-700" title={t.reason}>
                                                            {t.reason}
                                                        </div>
                                                        {t.supporting_document_path && (
                                                            <a
                                                                href={`/storage/${t.supporting_document_path}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-[11px] text-indigo-600 hover:underline block mt-0.5"
                                                            >
                                                                📎 Berkas Lampiran
                                                            </a>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                                                t.status === 'disetujui'
                                                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                                    : t.status === 'ditolak'
                                                                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                                                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                                            }`}
                                                        >
                                                            {t.status_label}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4 text-[11px] text-slate-500">
                                                        {t.rejection_reason ? (
                                                            <span className="text-rose-600 font-medium">
                                                                Alasan Tolak: {t.rejection_reason}
                                                            </span>
                                                        ) : t.central_notes ? (
                                                            <span>Pengesahan: {t.central_notes}</span>
                                                        ) : t.destination_notes ? (
                                                            <span>Review Tujuan: {t.destination_notes}</span>
                                                        ) : (
                                                            <span>-</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {showEditModal && (
                <Suspense fallback={null}>
                    <StudentEditModal
                        show={showEditModal}
                        onClose={() => setShowEditModal(false)}
                        onSubmit={handleUpdateSubmit}
                        editForm={editForm}
                        branches={branches}
                        classes={classes}
                        gradeLevels={gradeLevels}
                    />
                </Suspense>
            )}
        </AuthenticatedLayout>
    );
}

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    roles?: string[] | Array<{ id: number; name: string }>;
    permissions?: string[];
}

export interface RolePermissionItem {
    id: number;
    name: string;
    label: string;
    module: string;
}

export interface RoleItem {
    id: number;
    name: string;
    users_count: number;
    description?: string;
    permissions: string[];
}

export interface PermissionGroup {
    module_key: string;
    module_name: string;
    icon?: string;
    permissions: Array<{
        name: string;
        label: string;
        description: string;
    }>;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
}

export interface FinanceSettings {
    finance_due_date_day: number;
    finance_invoice_prefix: string;
    finance_receipt_prefix: string;
    finance_treasurer_name: string;
    finance_treasurer_nip?: string | null;
    finance_payment_instructions?: string | null;
    finance_receipt_footer?: string | null;
    finance_bos_per_student_year: number;
    finance_target_collection_rate: number;
}

export interface SystemSettings {
    school_name: string;
    school_npsn?: string | null;
    school_address?: string | null;
    school_phone?: string | null;
    school_email?: string | null;
    attendance_late_tolerance: number;
    school_start_time: string;
    school_principal_name?: string | null;
    school_principal_nip?: string | null;
    school_logo?: string | null;
    school_logo_url?: string | null;
    school_favicon?: string | null;
    school_favicon_url?: string | null;
    app_title?: string | null;
    app_header_title?: string | null;
    app_header_subtitle?: string | null;
    ui_theme?: 'modern' | 'fm27' | string;
    feature_lms: boolean;
    feature_homeschooling: boolean;
    feature_cbt: boolean;
    feature_extracurricular?: boolean;
    feature_library?: boolean;
    school_preset?: string;
    cms_headline?: string | null;
    cms_subheadline?: string | null;
    cms_vision?: string | null;
    cms_mission?: string | null;
    cms_featured_programs?: string | null;
    cms_facilities?: string | null;
    cms_testimonials?: string | null;
    finance_due_date_day?: number;
    finance_invoice_prefix?: string;
    finance_receipt_prefix?: string;
    finance_treasurer_name?: string;
    finance_treasurer_nip?: string | null;
    finance_payment_instructions?: string | null;
    finance_receipt_footer?: string | null;
    finance_bos_per_student_year?: number;
    finance_target_collection_rate?: number;
}

export interface SchoolBranch {
    id: number;
    name: string;
    code: string;
    type: 'pusat' | 'cabang_sekolah' | 'tempat_les' | 'kampus_satelit';
    curriculum_mode: 'shared_from_center' | 'independent';
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    head_name?: string | null;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface InstitutionStructureSettings {
    institution_structure_type: 'single' | 'multi_branch' | 'school_and_tutoring' | 'hybrid_group';
    allow_cross_branch_teaching: boolean;
    allow_student_branch_transfer: boolean;
    enable_branch_switcher: boolean;
    default_branch_id?: number | null;
}

export interface AcademicQuarter {
    id: number;
    academic_year_id: number;
    semester_id: number;
    name: string;
    quarter_number: number;
    is_active: boolean;
    start_date?: string | null;
    end_date?: string | null;
}

export interface Semester {
    id: number;
    academic_year_id: number;
    name: string;
    semester_number: number;
    is_active: boolean;
    start_date?: string | null;
    end_date?: string | null;
    academic_year?: AcademicYear | null;
    quarters?: AcademicQuarter[];
}

export interface AcademicYear {
    id: number;
    name: string;
    start_date: string;
    end_date: string;
    is_active: boolean;
    semesters?: Semester[];
    school_classes_count?: number;
}

export interface GradeLevel {
    id: number;
    school_branch_id?: number | null;
    name: string;
    level_number: number;
    branch?: SchoolBranch | null;
    topics?: SubjectTopic[];
}

export interface SubjectTopic {
    id: number;
    subject_id: number;
    grade_level_id: number;
    name: string;
    code: string;
    description?: string | null;
    order: number;
    is_active: boolean;
    subject?: Subject;
    grade_level?: GradeLevel;
    levels_count?: number;
    levels?: TopicLevel[];
    modules?: SubjectTopicModule[];
}

export interface SubjectTopicModule {
    id: number;
    subject_topic_id: number;
    name: string;
    code?: string | null;
    description?: string | null;
    order: number;
    is_active: boolean;
}

export interface TopicLevel {
    id: number;
    subject_topic_id: number;
    name: string;
    code: string;
    rank_order: number;
    teaching_scope: string;
    mastery_indicators?: string | null;
    is_active: boolean;
    topic?: SubjectTopic;
}

export interface CurriculumCategory {
    id: number;
    curriculum_id?: number | null;
    code: string;
    name: string;
    description?: string | null;
    order: number;
    is_active: boolean;
    curriculum?: Curriculum | null;
    subject_categories_count?: number;
}

export interface SubjectCategory {
    id: number;
    school_branch_id: number;
    grade_level_id?: number | null;
    curriculum_category_id?: number | null;
    code: string;
    name: string;
    description?: string | null;
    order: number;
    is_active: boolean;
    branch?: SchoolBranch | null;
    grade_level?: GradeLevel | null;
    curriculum_category?: CurriculumCategory | null;
    subjects_count?: number;
    subjects?: Subject[];
}

export interface MaterialDifficultyLevel {
    id: number;
    school_branch_id: number;
    name: string;
    code: string;
    rank_order: number;
    color_badge: string;
    description?: string | null;
    is_active: boolean;
    items_count?: number;
}

export interface SchoolClassSubject {
    id: number;
    school_class_id: number;
    subject_id: number;
    grade_level_id?: number | null;
    hours_per_week: number;
    is_active: boolean;
    subject?: Subject | null;
    grade_level?: GradeLevel | null;
}

export interface SchoolClass {
    id: number;
    academic_year_id: number;
    school_branch_id?: number | null;
    grade_level_id: number;
    homeroom_teacher_id?: number | null;
    name: string;
    capacity: number;
    branch?: SchoolBranch | null;
    grade_level?: GradeLevel;
    grade_levels?: GradeLevel[];
    class_subjects?: SchoolClassSubject[];
    homeroom_teacher?: Employee | null;
    academic_year?: AcademicYear | null;
    students?: Student[];
    students_count?: number;
}

export interface Curriculum {
    id: number;
    name: string;
    code: string;
    description?: string | null;
    is_active: boolean;
    subjects_count?: number;
}

export interface SubjectTypeItem {
    id: number;
    code: string;
    name: string;
    description?: string | null;
    order: number;
    is_active: boolean;
    subjects_count?: number;
}

export interface Subject {
    id: number;
    school_branch_id?: number | null;
    subject_category_id?: number | null;
    curriculum_id?: number | null;
    code: string;
    name: string;
    type: string;
    hours_per_week?: number;
    order: number;
    is_active: boolean;
    branch?: SchoolBranch | null;
    category?: SubjectCategory | null;
    curriculum?: Curriculum | null;
    grade_levels?: Array<GradeLevel & { pivot?: { hours_per_week: number } }>;
    topics?: SubjectTopic[];
}

export interface Employee {
    id: number;
    user_id?: number | null;
    nip?: string | null;
    nuptk?: string | null;
    nik?: string | null;
    name: string;
    gender: 'L' | 'P';
    type: 'guru' | 'staf' | 'kepala_sekolah' | 'konselor_bk';
    employment_status: 'tetap' | 'kontrak' | 'honorer';
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    join_date?: string | null;
    is_active: boolean;
    specialization_notes?: string | null;
    teaching_styles?: string[] | null;
    max_student_capacity?: number | null;
    user?: User | null;
    subjects?: Subject[];
    grade_levels?: GradeLevel[];
    topic_levels?: TopicLevel[];
    branches?: SchoolBranch[];
    homeroom_class?: SchoolClass | null;
    homeroom_classes?: SchoolClass[];
    schedules?: any[];
    attendances?: any[];
    leaves?: any[];
    teacher_evaluations?: any[];
}

export type AttendanceStatus = 'hadir' | 'terlambat' | 'izin' | 'sakit' | 'alpa';

export interface EmployeeAttendanceRecord {
    id: number;
    status: AttendanceStatus;
    check_in?: string | null;
    check_out?: string | null;
    notes?: string | null;
}

export interface EmployeeAttendanceItem {
    id: number;
    name: string;
    nip?: string | null;
    nuptk?: string | null;
    type: 'guru' | 'staf' | 'kepala_sekolah' | 'konselor_bk';
    employment_status: 'tetap' | 'kontrak' | 'honorer';
    attendance?: EmployeeAttendanceRecord | null;
}

export interface AttendanceStats {
    total_employees: number;
    hadir: number;
    terlambat: number;
    izin: number;
    sakit: number;
    alpa: number;
    belum_absen: number;
    attendance_rate: number;
}

export type LearningType = 'reguler' | 'homeschooling';
export type StudentStatus = 'calon_siswa' | 'aktif' | 'belum_ada_kelas' | 'lulus' | 'mutasi' | 'dropout';

export interface Student {
    id: number;
    user_id?: number | null;
    current_class_id?: number | null;
    grade_level_id?: number | null;
    school_branch_id?: number | null;
    grade_level?: GradeLevel | null;
    nisn?: string | null;
    nis?: string | null;
    nipd?: string | null;
    nik?: string | null;
    kk_number?: string | null;
    name: string;
    gender: 'L' | 'P';
    birth_place?: string | null;
    birth_date?: string | null;
    religion?: string | null;
    blood_type?: string | null;
    child_order?: number | null;
    siblings_count?: number | null;
    address?: string | null;
    province_code?: string | null;
    province_name?: string | null;
    regency_code?: string | null;
    regency_name?: string | null;
    district_code?: string | null;
    district_name?: string | null;
    village_code?: string | null;
    village_name?: string | null;
    hamlet?: string | null;
    postal_code?: string | null;
    latitude?: string | number | null;
    longitude?: string | number | null;
    distance_to_school_km?: string | number | null;
    phone?: string | null;
    email?: string | null;
    learning_type: LearningType;
    status: StudentStatus;
    admission_date?: string | null;
    previous_school?: string | null;
    medical_history?: string | null;
    weight_kg?: string | number | null;
    height_cm?: string | number | null;
    father_name?: string | null;
    father_phone?: string | null;
    father_nik?: string | null;
    father_birth_year?: string | null;
    father_education?: string | null;
    father_occupation?: string | null;
    father_income?: string | null;
    mother_name?: string | null;
    mother_phone?: string | null;
    mother_nik?: string | null;
    mother_birth_year?: string | null;
    mother_education?: string | null;
    mother_occupation?: string | null;
    mother_income?: string | null;
    guardian_name?: string | null;
    guardian_phone?: string | null;
    guardian_nik?: string | null;
    guardian_birth_year?: string | null;
    guardian_education?: string | null;
    guardian_occupation?: string | null;
    guardian_income?: string | null;
    parent_name?: string | null;
    parent_phone?: string | null;
    emergency_contact_name?: string | null;
    emergency_contact_phone?: string | null;
    current_class?: SchoolClass | null;
    branch?: SchoolBranch | null;
    user?: User | null;
    custom_tariffs?: StudentFeeTariffItem[];
    branch_transfers?: StudentBranchTransfer[];
    latest_branch_transfer?: StudentBranchTransfer | null;
    level_progress?: StudentLevelProgress[];
    enrollments?: Array<{
        id: number;
        school_class_id: number;
        academic_year_id: number;
        status: string;
        school_class?: SchoolClass;
        academic_year?: AcademicYear;
    }>;
}

export interface StudentStats {
    total: number;
    aktif: number;
    reguler: number;
    homeschooling: number;
    calon_siswa: number;
    lulus: number;
}

export type BranchTransferStatus =
    | 'menunggu_persetujuan_asal'
    | 'menunggu_persetujuan_tujuan'
    | 'menunggu_persetujuan_pusat'
    | 'disetujui'
    | 'ditolak'
    | 'dibatalkan';

export interface StudentBranchTransfer {
    id: number;
    transfer_number: string;
    student_id: number;
    from_branch_id: number;
    to_branch_id: number;
    from_class_id?: number | null;
    to_class_id?: number | null;
    academic_year_id?: number | null;
    effective_date: string;
    reason: string;
    supporting_document_path?: string | null;
    status: BranchTransferStatus;
    status_label?: string;
    status_badge?: {
        color: string;
        label: string;
    };
    notes?: string | null;
    requested_by?: number | null;
    origin_approved_by?: number | null;
    origin_approved_at?: string | null;
    origin_notes?: string | null;
    destination_approved_by?: number | null;
    destination_approved_at?: string | null;
    destination_notes?: string | null;
    central_approved_by?: number | null;
    central_approved_at?: string | null;
    central_notes?: string | null;
    rejection_reason?: string | null;
    rejected_by?: number | null;
    rejected_at?: string | null;
    created_at?: string;
    updated_at?: string;

    student?: Student;
    from_branch?: SchoolBranch;
    to_branch?: SchoolBranch;
    from_class?: SchoolClass | null;
    to_class?: SchoolClass | null;
    academic_year?: AcademicYear | null;
    requester?: User | null;
    origin_approver?: User | null;
    destination_approver?: User | null;
    central_approver?: User | null;
}

export interface StudentAttendanceRecordData {
    id: number;
    status: AttendanceStatus;
    check_in?: string | null;
    notes?: string | null;
    session_name?: string | null;
}

export interface StudentAttendanceSheetItem {
    id: number;
    name: string;
    gender: 'L' | 'P';
    nisn?: string | null;
    nis?: string | null;
    learning_type: LearningType;
    attendance?: StudentAttendanceRecordData | null;
}

export interface ClassAttendanceStats {
    total_students: number;
    hadir: number;
    terlambat: number;
    izin: number;
    sakit: number;
    alpa: number;
    belum_absen: number;
    attendance_rate: number;
}

export interface ClassAttendanceSheet {
    class: SchoolClass;
    subject?: Subject | null;
    students: StudentAttendanceSheetItem[];
    stats: ClassAttendanceStats;
}

export type AssessmentType = 'formatif' | 'sumatif';

export interface AssessmentItem {
    id: number;
    academic_year_id: number;
    semester_id: number;
    school_class_id: number;
    subject_id: number;
    teacher_id?: number | null;
    parent_id?: number | null;
    title: string;
    type: AssessmentType;
    weight: number;
    max_score: number;
    passing_score: number;
    date?: string | null;
    description?: string | null;
    is_attendance_synced?: boolean;
    drop_lowest_count?: number;
    teacher?: { id: number; name: string } | null;
    parent?: { id: number; title: string } | null;
}

export interface StudentGradebookRow {
    id: number;
    name: string;
    gender: 'L' | 'P';
    nisn?: string | null;
    nis?: string | null;
    learning_type: LearningType;
    grades: Record<number, { id?: number | null; score: number | null; feedback?: string | null; is_computed_parent?: boolean }>;
    formatif_avg: number | null;
    sumatif_avg: number | null;
    final_score: number | null;
    predicate: string;
    is_passing: boolean;
}

export interface GradebookStats {
    total_students: number;
    total_assessments: number;
    formatif_count: number;
    sumatif_count: number;
    total_weight: number;
    class_avg: number;
    highest_score: number;
    lowest_score: number;
    passing_rate: number;
}

export interface GradebookData {
    class: SchoolClass;
    subject: Subject;
    semester: Semester;
    assessments: AssessmentItem[];
    students: StudentGradebookRow[];
    stats: GradebookStats;
}

export interface ReportCardCharacterAspect {
    id: string;
    name: string;
    description?: string;
    [key: string]: any;
}

export interface ReportCardSettings {
    national: {
        default_paper_size: 'A4' | 'F4';
        show_kkm: boolean;
        show_predicate: boolean;
        show_competence: boolean;
        show_extracurricular: boolean;
        show_attendance: boolean;
    };
    school: {
        default_paper_size: 'A4' | 'F4';
        character_aspects: ReportCardCharacterAspect[];
        scale_options: string[];
    };
    school_identity?: {
        city?: string;
        headmaster_name?: string;
        headmaster_nip?: string;
        signature_date?: string;
    };
}

export interface ReportCardSubjectGradeItem {
    id?: number;
    final_score: number | null;
    teacher_score?: number | null;
    predicate?: string | null;
    competence_achieved?: string | null;
    competence_improved?: string | null;
    notes?: string | null;
    updated_by_homeroom?: boolean;
    homeroom_change_reason?: string | null;
}

export interface ReportCardOverviewItem {
    id: number;
    name: string;
    gender: 'L' | 'P';
    nisn?: string | null;
    nis?: string | null;
    learning_type: LearningType;
    filled_subjects_count?: number;
    total_subjects_count?: number;
    subject_grades_map?: Record<number, ReportCardSubjectGradeItem | null>;
    report?: {
        id: number;
        status: 'draft' | 'published';
        format_type?: 'nasional' | 'sekolah';
        paper_size?: 'A4' | 'F4';
        is_locked?: boolean;
        locked_at?: string | null;
        homeroom_notes?: string | null;
        character_notes?: string | null;
        extra_curricular_notes?: string | null;
        school_custom_data?: any;
        extracurricular_data?: any;
        attendance_data?: any;
        issued_date?: string | null;
    } | null;
}

export interface AssessmentGradeItem {
    id: number;
    assessment_id?: number | null;
    title: string;
    type: string;
    subject_name: string;
    subject_code: string;
    score: number | null;
    max_score: number;
    passing_score: number;
    weight?: number;
    date: string;
    semester_name: string;
    teacher_name?: string | null;
    feedback?: string | null;
    is_passed: boolean;
}

export interface ReportArchiveItem {
    id: number;
    semester_id: number;
    semester_name: string;
    academic_year_name: string;
    status: 'draft' | 'published';
    format_type: 'nasional' | 'sekolah';
    paper_size: 'A4' | 'F4';
    is_locked: boolean;
    overall_average: number;
    issued_date?: string | null;
    homeroom_notes?: string | null;
    print_url_nasional: string;
    print_url_sekolah: string;
}

export interface AcademicDossierData {
    active_semester: {
        id: number;
        name: string;
        academic_year?: string;
        is_active?: boolean;
    } | null;
    semesters: Array<{
        id: number;
        name: string;
        academic_year?: string;
        is_active: boolean;
    }>;
    current_report: {
        subjects: StudentReportSubjectScore[];
        overall_average: number;
        attendance_summary?: {
            hadir: number;
            sakit: number;
            izin: number;
            alpa: number;
        };
        school_custom_data?: {
            tahfidz?: string;
            character_aspects?: Array<{
                id: string;
                aspect: string;
                score: string;
            }>;
        };
        format_type?: 'nasional' | 'sekolah';
        paper_size?: 'A4' | 'F4';
    } | null;
    overall_average: number;
    total_graded_subjects: number;
    total_subjects: number;
    highest_subject: {
        name: string;
        score: number;
        predicate: string;
    } | null;
    lowest_subject: {
        name: string;
        score: number;
        predicate: string;
    } | null;
    assessments: AssessmentGradeItem[];
    report_archive: ReportArchiveItem[];
    quick_print_url: string | null;
    quick_print_url_sekolah: string | null;
}

export interface ReportCardOverviewData {
    class: SchoolClass;
    semester: Semester;
    subjects?: Subject[];
    settings?: ReportCardSettings;
    students: ReportCardOverviewItem[];
    stats: {
        total_students: number;
        published: number;
        draft: number;
        locked?: number;
        not_created: number;
    };
}

export interface SubjectGradingStudentItem {
    student_id: number;
    nis?: string | null;
    nisn?: string | null;
    name: string;
    gender: 'L' | 'P' | string;
    final_score: number | null;
    predicate?: string | null;
    competence_achieved?: string | null;
    competence_improved?: string | null;
    notes?: string | null;
    updated_by_homeroom?: boolean;
    has_saved_grade?: boolean;
}

export interface SubjectGradingData {
    class: SchoolClass;
    subject: Subject;
    semester: Semester;
    students: SubjectGradingStudentItem[];
}

export interface StudentReportSubjectScore {
    subject_id: number;
    code: string;
    name: string;
    type: string;
    final_score: number | null;
    teacher_score?: number | null;
    predicate: string;
    passing_score: number;
    competence_achieved?: string | null;
    competence_improved?: string | null;
    description: string;
    notes?: string | null;
    updated_by_homeroom?: boolean;
    homeroom_change_reason?: string | null;
}

export interface ExtracurricularReportItem {
    extracurricular_id: number;
    name: string;
    category: string;
    instructor_name: string;
    predicate: string;
    description: string;
    total_sessions: number;
    hadir_count: number;
    attendance_rate: number;
}

export interface CompleteStudentReportData {
    student: Student;
    class: SchoolClass;
    semester: Semester;
    principal?: Employee | null;
    subjects: StudentReportSubjectScore[];
    overall_average: number;
    format_type?: 'nasional' | 'sekolah';
    paper_size?: 'A4' | 'F4';
    settings?: ReportCardSettings;
    school_custom_data?: any;
    attendance_summary: {
        hadir: number;
        sakit: number;
        izin: number;
        alpa: number;
    };
    extracurricular_activities?: ExtracurricularReportItem[];
    is_snapshot?: boolean;
    report?: {
        id: number;
        status: 'draft' | 'published';
        format_type?: 'nasional' | 'sekolah';
        paper_size?: 'A4' | 'F4';
        is_locked?: boolean;
        locked_at?: string | null;
        homeroom_notes?: string | null;
        character_notes?: string | null;
        extra_curricular_notes?: string | null;
        school_custom_data?: any;
        extracurricular_data?: any;
        attendance_data?: any;
        issued_date?: string | null;
    } | null;
}

export interface AssessmentGradeItem {
    id: number;
    assessment_id?: number | null;
    title: string;
    type: string;
    subject_name: string;
    subject_code: string;
    score: number | null;
    max_score: number;
    passing_score: number;
    weight?: number;
    date: string;
    semester_name: string;
    teacher_name?: string | null;
    feedback?: string | null;
    is_passed: boolean;
}

export interface ReportArchiveItem {
    id: number;
    semester_id: number;
    semester_name: string;
    academic_year_name: string;
    status: 'draft' | 'published';
    format_type: 'nasional' | 'sekolah';
    paper_size: 'A4' | 'F4';
    is_locked: boolean;
    overall_average: number;
    issued_date?: string | null;
    homeroom_notes?: string | null;
    print_url_nasional: string;
    print_url_sekolah: string;
}

export interface AcademicDossierData {
    active_semester: {
        id: number;
        name: string;
        academic_year?: string;
        is_active?: boolean;
    } | null;
    semesters: Array<{
        id: number;
        name: string;
        academic_year?: string;
        is_active: boolean;
    }>;
    current_report: {
        subjects: StudentReportSubjectScore[];
        overall_average: number;
        attendance_summary?: {
            hadir: number;
            sakit: number;
            izin: number;
            alpa: number;
        };
        school_custom_data?: {
            tahfidz?: string;
            character_aspects?: Array<{
                id: string;
                aspect: string;
                score: string;
            }>;
        };
        format_type?: 'nasional' | 'sekolah';
        paper_size?: 'A4' | 'F4';
    } | null;
    overall_average: number;
    total_graded_subjects: number;
    total_subjects: number;
    highest_subject: {
        name: string;
        score: number;
        predicate: string;
    } | null;
    lowest_subject: {
        name: string;
        score: number;
        predicate: string;
    } | null;
    assessments: AssessmentGradeItem[];
    report_archive: ReportArchiveItem[];
    quick_print_url: string | null;
    quick_print_url_sekolah: string | null;
}

export type CounselingRecordType = 'pelanggaran' | 'prestasi' | 'konseling';
export type CounselingRecordStatus = 'terbuka' | 'dalam_proses' | 'selesai';

export interface CounselingRecordItem {
    id: number;
    student_id: number;
    academic_year_id?: number | null;
    reporter_id?: number | null;
    type: CounselingRecordType;
    category: string;
    title: string;
    description?: string | null;
    points: number;
    action_taken?: string | null;
    follow_up_notes?: string | null;
    status: CounselingRecordStatus;
    is_confidential: boolean;
    incident_date: string;
    student?: Student;
    reporter?: User;
    academic_year?: AcademicYear;
}

export interface CounselingStats {
    total_violations: number;
    total_achievements: number;
    total_counseling: number;
    active_cases: number;
    top_attention_students: Array<{
        id: number;
        name: string;
        nisn?: string | null;
        current_class_id?: number | null;
        violations_count: number;
        violation_points: number;
    }>;
}

export type MaterialType = 'dokumen' | 'video' | 'artikel' | 'tautan';

export interface LearningMaterialSubItem {
    id: number;
    learning_material_id: number;
    material_difficulty_level_id: number;
    title: string;
    description?: string | null;
    type: 'dokumen' | 'video' | 'artikel' | 'tautan' | 'kuis_latihan';
    file_path?: string | null;
    file_name?: string | null;
    file_type?: string | null;
    file_size?: number | null;
    external_url?: string | null;
    content?: string | null;
    order: number;
    requires_previous_level: boolean;
    is_published: boolean;
    created_at?: string;
    difficulty_level?: MaterialDifficultyLevel;
}

export interface LearningMaterialItem {
    id: number;
    school_branch_id?: number | null;
    subject_id: number;
    school_class_id?: number | null;
    grade_level_id?: number | null;
    uploaded_by: number;
    academic_year_id?: number | null;
    title: string;
    description?: string | null;
    type: MaterialType;
    file_path?: string | null;
    file_name?: string | null;
    file_type?: string | null;
    file_size?: number | null;
    external_url?: string | null;
    content?: string | null;
    order: number;
    is_published: boolean;
    created_at?: string;
    updated_at?: string;
    branch?: SchoolBranch;
    subject?: Subject;
    school_class?: SchoolClass;
    grade_level?: GradeLevel;
    uploader?: User;
    academic_year?: AcademicYear;
    items?: LearningMaterialSubItem[];
}

export interface LearningMaterialStats {
    total: number;
    dokumen: number;
    video: number;
    artikel: number;
    tautan: number;
}

export type SubmissionType = 'file_upload' | 'text_entry' | 'both';
export type AssignmentStatus = 'draft' | 'published' | 'closed';
export type SubmissionStatus = 'submitted' | 'late' | 'graded';

export interface AssignmentItem {
    id: number;
    subject_id: number;
    school_class_id?: number | null;
    grade_level_id?: number | null;
    teacher_id: number;
    academic_year_id?: number | null;
    semester_id?: number | null;
    title: string;
    instructions?: string | null;
    submission_type: SubmissionType;
    due_date: string;
    max_score: number;
    attachment_path?: string | null;
    attachment_name?: string | null;
    status: AssignmentStatus;
    total_submissions?: number;
    graded_submissions?: number;
    subject?: Subject;
    school_class?: SchoolClass;
    grade_level?: GradeLevel;
    teacher?: User;
    submissions?: AssignmentSubmissionItem[];
    created_at?: string;
    updated_at?: string;
}

export interface AssignmentSubmissionItem {
    id: number;
    assignment_id: number;
    student_id: number;
    submitted_at: string;
    status: SubmissionStatus;
    content?: string | null;
    file_path?: string | null;
    file_name?: string | null;
    file_size?: number | null;
    score?: number | null;
    feedback?: string | null;
    graded_at?: string | null;
    graded_by?: number | null;
    student?: Student;
    grader?: User;
    assignment?: AssignmentItem;
    created_at?: string;
    updated_at?: string;
}

export interface AssignmentStats {
    total: number;
    published: number;
    closed: number;
    ungraded_submissions: number;
}

export type CourseTargetAudience = 'semua' | 'homeschooling' | 'reguler';

export interface LearningCourseItem {
    id: number;
    subject_id: number;
    grade_level_id?: number | null;
    title: string;
    description?: string | null;
    target_audience: CourseTargetAudience;
    is_published: boolean;
    topics_count?: number;
    subject?: Subject;
    grade_level?: GradeLevel;
    topics?: CourseTopicItem[];
    created_at?: string;
    updated_at?: string;
}

export interface CourseTopicItem {
    id: number;
    course_id: number;
    prerequisite_topic_id?: number | null;
    prerequisite_title?: string | null;
    title: string;
    summary?: string | null;
    content?: string | null;
    video_url?: string | null;
    estimated_minutes: number;
    order: number;
    is_locked?: boolean;
    is_completed?: boolean;
    completed_at?: string | null;
    reflection_notes?: string | null;
}

export interface CourseWithProgressData {
    course: LearningCourseItem;
    topics: CourseTopicItem[];
    progress: {
        total_topics: number;
        completed_topics: number;
        percentage: number;
    };
}

export interface CourseStats {
    total_courses: number;
    total_topics: number;
    homeschooling_courses: number;
    completed_progress_count: number;
}

export type LearningStyle = 'visual' | 'auditori' | 'kinestetik' | 'baca_tulis' | 'campuran';
export type IepStatus = 'draft' | 'aktif' | 'ditinjau' | 'selesai';
export type IepGoalCategory = 'akademik' | 'keterampilan_hidup' | 'karakter_sosial' | 'minat_bakat';
export type IepGoalStatus = 'belum_mulai' | 'dalam_proses' | 'tercapai' | 'perlu_penyesuaian';

export interface IepGoalItem {
    id: number;
    iep_id: number;
    subject_id?: number | null;
    category: IepGoalCategory;
    title: string;
    description?: string | null;
    target_date?: string | null;
    status: IepGoalStatus;
    evidence_notes?: string | null;
    order: number;
    subject?: Subject;
    created_at?: string;
    updated_at?: string;
}

export interface IepItem {
    id: number;
    student_id: number;
    academic_year_id?: number | null;
    semester_id?: number | null;
    mentor_id?: number | null;
    learning_style: LearningStyle;
    strengths?: string | null;
    challenges?: string | null;
    accommodations?: string | null;
    curriculum_focus?: string | null;
    status: IepStatus;
    review_date?: string | null;
    parent_notes?: string | null;
    goals_count?: number;
    student?: Student;
    academic_year?: AcademicYear;
    semester?: Semester;
    mentor?: User;
    goals?: IepGoalItem[];
    created_at?: string;
    updated_at?: string;
}

export interface IepStats {
    total_ieps: number;
    active_ieps: number;
    review_ieps: number;
    total_homeschooling_students: number;
    students_with_iep: number;
    achieved_goals: number;
    goal_achievement_rate: number;
}

export interface IepDetailData {
    iep: IepItem;
    metrics: {
        total_goals: number;
        achieved_goals: number;
        in_progress_goals: number;
        not_started_goals: number;
        needs_revision_goals: number;
        achievement_percentage: number;
    };
}

export type PortfolioCategory =
    | 'proyek_sains'
    | 'karya_seni'
    | 'literasi_menulis'
    | 'kegiatan_sosial'
    | 'teknologi_coding'
    | 'keterampilan_hidup'
    | 'olahraga_kesehatan';

export type PortfolioMediaType = 'gambar' | 'video' | 'dokumen' | 'tautan_eksternal';
export type PortfolioStatus = 'draft' | 'diserahkan' | 'tervalidasi' | 'perlu_revisi';

export interface StudentPortfolioItem {
    id: number;
    student_id: number;
    academic_year_id?: number | null;
    subject_id?: number | null;
    iep_goal_id?: number | null;
    title: string;
    category: PortfolioCategory;
    activity_date: string;
    description?: string | null;
    reflection?: string | null;
    media_type: PortfolioMediaType;
    media_path?: string | null;
    media_url?: string | null;
    file_name?: string | null;
    file_size?: number | null;
    status: PortfolioStatus;
    reviewed_by?: number | null;
    reviewed_at?: string | null;
    teacher_feedback?: string | null;
    is_featured: boolean;
    student?: Student;
    academic_year?: AcademicYear;
    subject?: Subject;
    iep_goal?: IepGoalItem;
    reviewer?: User;
    created_at?: string;
    updated_at?: string;
}

export interface PortfolioStats {
    total: number;
    validated: number;
    pending: number;
    featured: number;
    needs_revision: number;
}

export type MentoringSessionType = 'daring' | 'luring';
export type MentoringSessionStatus = 'dijadwalkan' | 'berlangsung' | 'selesai' | 'dibatalkan';

export interface MentoringSessionItem {
    id: number;
    student_id: number;
    mentor_id: number;
    academic_year_id?: number | null;
    title: string;
    session_date: string;
    start_time: string;
    end_time: string;
    session_type: MentoringSessionType;
    meeting_link?: string | null;
    location?: string | null;
    status: MentoringSessionStatus;
    student_notes?: string | null;
    mentor_notes?: string | null;
    action_items?: string | null;
    student?: Student;
    mentor?: User;
    academic_year?: AcademicYear;
    created_at?: string;
    updated_at?: string;
}

export interface MentoringStats {
    total: number;
    upcoming: number;
    completed: number;
    online_count: number;
}

export type FeeType =
    | 'spp_bulanan'
    | 'uang_gedung'
    | 'modul_buku'
    | 'biaya_ujian'
    | 'kegiatan'
    | 'lainnya';

export type LearningTarget = 'semua' | 'reguler' | 'homeschooling';

export type BillingCycle = 'bulanan' | 'semester' | 'tahunan' | 'sekali_bayar';

export interface StudentFeeTariffItem {
    id: number;
    student_id: number;
    fee_tariff_id: number;
    custom_amount: number;
    notes?: string | null;
    is_active: boolean;
    student?: {
        id: number;
        name: string;
        nis?: string | null;
        learning_type: string;
        current_class?: { id: number; name: string } | null;
    } | null;
    fee_tariff?: FeeTariffItem | null;
    created_at?: string;
    updated_at?: string;
}

export interface FeeTariffItem {
    id: number;
    academic_year_id?: number | null;
    grade_level_id?: number | null;
    name: string;
    code: string;
    fee_type: FeeType;
    learning_type: LearningTarget;
    billing_cycle: BillingCycle;
    amount: number | null;
    cash_account_id?: number | null;
    cash_account?: CashAccountItem | null;
    income_category_id?: number | null;
    income_category?: IncomeCategoryItem | null;
    student_tariffs_count?: number;
    student_tariffs?: StudentFeeTariffItem[];
    description?: string | null;
    is_active: boolean;
    academic_year?: AcademicYear | null;
    grade_level?: GradeLevel | null;
    created_at?: string;
    updated_at?: string;
}

export interface FeeTariffStats {
    total_tariffs: number;
    active_tariffs: number;
    spp_count: number;
    homeschooling_count: number;
    avg_spp_amount: number;
    custom_tariffs_count?: number;
}

export type InvoiceStatus = 'belum_bayar' | 'sebagian' | 'lunas' | 'batal';

export type PaymentMethod = 'tunai' | 'transfer_bank' | 'qris' | 'lainnya';

export interface StudentPaymentItem {
    id: number;
    student_invoice_id: number;
    student_id: number;
    recorded_by?: number | null;
    payment_number: string;
    payment_date: string;
    amount: number;
    payment_method: PaymentMethod;
    reference_number?: string | null;
    receipt_file?: string | null;
    notes?: string | null;
    student?: Student;
    student_invoice?: StudentInvoiceItem;
    recorded_by_user?: User;
    created_at?: string;
    updated_at?: string;
}

export interface StudentInvoiceItem {
    id: number;
    student_id: number;
    fee_tariff_id?: number | null;
    academic_year_id?: number | null;
    invoice_number: string;
    title: string;
    period?: string | null;
    invoice_date: string;
    due_date: string;
    total_amount: number;
    paid_amount: number;
    remaining_amount: number;
    status: InvoiceStatus;
    notes?: string | null;
    student?: Student;
    fee_tariff?: FeeTariffItem | null;
    academic_year?: AcademicYear | null;
    payments?: StudentPaymentItem[];
    created_at?: string;
    updated_at?: string;
}

export interface AgingReceivablesBucket {
    amount: number;
    count: number;
    percentage: number;
}

export interface AgingReceivables {
    current: AgingReceivablesBucket;
    days_1_30: AgingReceivablesBucket;
    days_31_60: AgingReceivablesBucket;
    days_over_60: AgingReceivablesBucket;
    total_receivable: number;
}

export interface BillingStats {
    total_billed: number;
    total_paid: number;
    total_unpaid: number;
    overdue_count: number;
    collection_rate: number;
    aging?: AgingReceivables;
}

export interface ParentAttendanceSummary {
    rate: number;
    total_recorded: number;
    present: number;
    sick: number;
    permit: number;
    absent: number;
    recent_logs: Array<{
        id: number;
        student_id: number;
        date: string;
        status: 'hadir' | 'sakit' | 'izin' | 'alpha';
        remarks?: string | null;
    }>;
}

export interface AuditLogItem {
    id: number;
    user_id: number | null;
    action: string;
    module: string;
    description: string;
    properties: Record<string, unknown> | null;
    ip_address: string | null;
    user_agent: string | null;
    created_at: string;
    updated_at: string;
    user?: {
        id: number;
        name: string;
        email: string;
    } | null;
}

export interface AuditLogStats {
    total_logs: number;
    today_logs: number;
    top_action: string;
    top_module: string;
}

export interface AuditLogFilterOptions {
    modules: string[];
    actions: string[];
    users: Array<{
        id: number;
        name: string;
        email: string;
    }>;
}

export interface SystemBackupItem {
    id: number;
    file_name: string;
    file_path: string;
    file_size: number;
    formatted_size: string;
    status: 'selesai' | 'gagal' | 'proses';
    notes: string | null;
    created_by: number | null;
    created_at: string;
    updated_at: string;
    creator?: {
        id: number;
        name: string;
        email: string;
    } | null;
}

export interface SystemBackupStats {
    total_backups: number;
    total_bytes: number;
    formatted_size: string;
    last_backup_at: string;
}

export interface UserItem {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    roles?: Array<{
        id: number;
        name: string;
    }>;
    employee?: {
        id: number;
        user_id: number | null;
        name: string;
        nip?: string | null;
        type?: string;
    } | null;
    student?: {
        id: number;
        user_id: number | null;
        name: string;
        nis?: string | null;
        nisn?: string | null;
    } | null;
    children?: Array<{
        id: number;
        name: string;
        nis?: string | null;
        nisn?: string | null;
    }>;
}

export interface LinkableEmployeeOption {
    id: number;
    user_id: number | null;
    name: string;
    nip?: string | null;
    type?: string;
}

export interface LinkableStudentOption {
    id: number;
    user_id: number | null;
    name: string;
    nis?: string | null;
    nisn?: string | null;
}

export interface UserStats {
    total_users: number;
    total_admin: number;
    total_guru_staff: number;
    total_siswa: number;
    total_orang_tua: number;
}

export interface StudentLeaveParentItem {
    id: number;
    student_id: number;
    permission_type: string;
    permission_type_label: string;
    start_date: string;
    end_date: string;
    total_days: number;
    reason: string;
    attachment_path?: string | null;
    status: string;
    status_label: string;
    rejection_reason?: string | null;
    created_at: string;
    approver?: { id: number; name: string } | null;
}

export interface ParentPortalOverview {
    student: Student;
    progress_reports?: {
        daily_feed: Array<{
            id: number;
            journal_date: string;
            subject_name: string;
            teacher_name: string;
            class_name: string;
            topic: string;
            module_achievement: string | null;
            documentation_photo_url: string | null;
            achievement_tag: 'paham_mandiri' | 'perlu_bimbingan' | 'sangat_aktif';
            formal_narrative: string | null;
            comprehension_score: number;
        }>;
        weekly_compilation: Array<{
            week_key: string;
            week_label: string;
            total_sessions: number;
            completed_modules: string[];
            average_comprehension: number;
            tags_breakdown: {
                sangat_aktif: number;
                paham_mandiri: number;
                perlu_bimbingan: number;
            };
        }>;
        monthly_summary: Array<{
            month_key: string;
            month_label: string;
            total_sessions: number;
            average_comprehension: number;
            subject_competencies: Array<{
                subject: string;
                sessions_count: number;
                comprehension_score: number;
            }>;
            portfolios_count: number;
            portfolio_titles: string[];
            executive_summary: string;
        }>;
    };
    attendance: ParentAttendanceSummary;
    leaves?: StudentLeaveParentItem[];
    academics: {
        average_score: number;
        submissions: AssignmentSubmissionItem[];
    };
    portfolios: {
        total_approved: number;
        recent_items: StudentPortfolioItem[];
    };
    iep: {
        active_plan: IepItem | null;
        progress_rate: number;
    };
    mentoring: {
        upcoming: MentoringSessionItem[];
    };
    billing: {
        total_arrears: number;
        overdue_count: number;
        invoices: StudentInvoiceItem[];
        recent_payments: StudentPaymentItem[];
        official_bank_accounts?: CashAccountItem[];
        student_custom_tariffs?: StudentFeeTariffItem[];
    };
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export type RoomType =
    | 'kelas_teori'
    | 'laboratorium'
    | 'perpustakaan'
    | 'aula'
    | 'lapangan'
    | 'studio_praktik'
    | 'ruang_konseling'
    | 'lainnya';

export interface RoomItem {
    id: number;
    school_branch_id?: number | null;
    branch?: SchoolBranch;
    name: string;
    code: string;
    type: RoomType;
    type_label?: string;
    building?: string | null;
    capacity: number;
    facilities?: string[];
    description?: string | null;
    is_active: boolean;
    total_sessions?: number;
    total_jp?: number;
    is_occupied_now?: boolean;
    current_occupancy?: {
        class_name?: string;
        subject_name?: string;
        teacher_name?: string;
        time_slot?: string;
        topic?: string | null;
    } | null;
    next_schedule?: {
        class_name?: string;
        subject_name?: string;
        teacher_name?: string;
        start_time?: string;
    } | null;
    schedules?: TeachingScheduleItem[];
}

export interface TeachingScheduleItem {
    id: number;
    academic_year_id: number;
    school_class_id: number;
    subject_id: number;
    employee_id: number;
    day_of_week: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
    start_time: string;
    end_time: string;
    room_id?: number | null;
    room?: string | null;
    topic?: string | null;
    notes?: string | null;
    is_active: boolean;
    academic_year?: AcademicYear;
    school_class?: SchoolClass;
    subject?: {
        id: number;
        name: string;
        code: string;
    };
    employee?: {
        id: number;
        name: string;
        nip?: string | null;
        type?: string;
    };
    room_detail?: RoomItem | null;
    weekly_topics?: ScheduleWeeklyTopicItem[];
}

export interface ScheduleWeeklyTopicItem {
    id: number;
    teaching_schedule_id: number;
    week_start_date: string;
    subject_topic_id?: number | null;
    topic: string;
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

export interface TeacherWorkloadItem {
    employee_id: number;
    name: string;
    nip?: string | null;
    type: string;
    homeroom_class?: string | null;
    subjects: string[];
    total_sessions: number;
    total_minutes: number;
    total_jp: number;
    target_fulfilled: boolean;
}

export type CashAccountType = 'tunai' | 'bank' | 'dompet_digital';

export interface CashAccountItem {
    id: number;
    name: string;
    type: CashAccountType;
    bank_name?: string | null;
    account_number?: string | null;
    account_holder?: string | null;
    initial_balance: number;
    current_balance: number;
    fund_pocket?: 'spp' | 'uang_pangkal' | 'uang_tahunan' | 'operasional_umum' | null;
    entity_scope?: 'yayasan' | 'unit_pendukung' | null;
    is_active: boolean;
    notes?: string | null;
    transactions_count?: number;
    created_at?: string;
    updated_at?: string;
}

export type ExpenseCategoryType =
    | 'operasional'
    | 'modal_aset'
    | 'gaji_honor'
    | 'kegiatan_siswa'
    | 'lain_lain';

export interface ExpenseCategoryItem {
    id: number;
    code: string;
    name: string;
    type: ExpenseCategoryType;
    default_cash_account_id?: number | null;
    default_cash_account?: CashAccountItem | null;
    description?: string | null;
    is_active: boolean;
    transactions_count?: number;
    budget?: {
        allocated_amount: number;
        spent_amount: number;
        remaining_amount: number;
        absorption_rate: number;
        status: 'safe' | 'warning' | 'critical' | 'over_budget' | 'no_budget';
    } | null;
    created_at?: string;
    updated_at?: string;
}

export type IncomeCategoryType =
    | 'spp_siswa'
    | 'bos'
    | 'hibah_donasi'
    | 'unit_usaha'
    | 'ppdb'
    | 'lain_lain';

export interface IncomeCategoryItem {
    id: number;
    code: string;
    name: string;
    type: IncomeCategoryType;
    default_cash_account_id?: number | null;
    default_cash_account?: CashAccountItem | null;
    description?: string | null;
    is_active: boolean;
    transactions_count?: number;
    created_at?: string;
    updated_at?: string;
}

export type CashTransactionType = 'in' | 'out';
export type CashTransactionSource =
    | 'student_billing'
    | 'operational'
    | 'donation_grant'
    | 'asset_purchase'
    | 'payroll'
    | 'account_transfer'
    | 'other';

export interface CashTransactionItem {
    id: number;
    transaction_number: string;
    cash_account_id: number;
    type: CashTransactionType;
    expense_category_id?: number | null;
    income_category_id?: number | null;
    source_type: CashTransactionSource;
    student_payment_id?: number | null;
    transaction_date: string;
    amount: number;
    payment_method: PaymentMethod;
    recipient_or_payer?: string | null;
    reference_number?: string | null;
    description: string;
    receipt_file?: string | null;
    recorded_by?: number | null;
    cash_account?: CashAccountItem;
    expense_category?: ExpenseCategoryItem | null;
    income_category?: IncomeCategoryItem | null;
    recorded_by_user?: User | null;
    inter_account_loan?: InterAccountLoanItem | null;
    created_at?: string;
    updated_at?: string;
}

export interface InterAccountLoanItem {
    id: number;
    loan_number: string;
    creditor_cash_account_id: number;
    debtor_cash_account_id: number;
    expense_category_id?: number | null;
    expense_transaction_id?: number | null;
    settlement_out_transaction_id?: number | null;
    settlement_in_transaction_id?: number | null;
    amount: number;
    paid_amount: number;
    loan_date: string;
    settled_at?: string | null;
    status: 'unpaid' | 'partial' | 'paid';
    description?: string | null;
    creditor_account?: { id: number; name: string } | null;
    debtor_account?: { id: number; name: string } | null;
    expense_category?: { id: number; code: string; name: string } | null;
    expense_transaction?: { id: number; transaction_number: string; transaction_date: string } | null;
}

export interface CashBookStats {
    total_balance: number;
    income_this_month: number;
    expense_this_month: number;
    net_cash_flow_this_month: number;
    accounts: CashAccountItem[];
}

export interface IncomeStatementReport {
    period: { start_date: string; end_date: string };
    revenue: {
        student_payments: number;
        by_tariff: Array<{ name: string; total_amount: number }>;
        other_income: number;
        by_source: Array<{ source_type: string; total_amount: number }>;
        total_revenue: number;
    };
    expense: {
        by_category: Array<{
            id: number;
            code: string;
            name: string;
            type: ExpenseCategoryType;
            total_amount: number;
            transaction_count: number;
        }>;
        total_expense: number;
    };
    net_profit_or_loss: number;
    is_profit: boolean;
}

export interface CashFlowReport {
    period: { start_date: string; end_date: string };
    opening_balance: number;
    total_inflow: number;
    total_outflow: number;
    net_cash_flow: number;
    closing_balance: number;
    accounts: Array<{
        id: number;
        name: string;
        type: CashAccountType;
        current_balance: number;
    }>;
}

export interface BalanceSheetReport {
    as_of_date: string;
    assets: {
        cash_and_bank: number;
        accounts_receivable: number;
        total_assets: number;
    };
    equity: {
        net_assets_balance: number;
    };
}

export interface BudgetRealizationReport {
    academic_year: string;
    items: Array<{
        category_code?: string;
        category_name?: string;
        allocated_amount: number;
        spent_amount: number;
        remaining_amount: number;
        usage_percentage: number;
    }>;
    total_budget: number;
    total_spent: number;
    total_remaining: number;
}

export interface RevenueProjectionScenario {
    label: string;
    rate: number;
    spp: number;
    receivable: number;
    bos: number;
    ppdb: number;
    total: number;
    description: string;
}

export interface RevenueProjectionMonthlyItem {
    period_key: string;
    period_name: string;
    estimated_spp: number;
    estimated_bos: number;
    estimated_ppdb: number;
    estimated_total: number;
    actual_received: number;
    status: string;
    is_current: boolean;
}

export interface RevenueProjectionReport {
    academic_year: {
        id: number;
        name: string;
        start_date?: string | null;
        end_date?: string | null;
    } | null;
    academic_years: AcademicYear[];
    parameters: {
        bos_per_student_year: number;
        target_collection_rate: number;
        active_students_count: number;
        reguler_students_count: number;
        homeschooling_students_count: number;
        avg_monthly_spp: number;
    };
    sources: {
        spp: {
            monthly_potential: number;
            yearly_potential: number;
            unpaid_receivable: number;
            realized_payments: number;
        };
        uang_tahunan?: {
            yearly_potential: number;
            realized_payments: number;
            unpaid_receivable: number;
        };
        uang_pangkal?: {
            yearly_potential: number;
            realized_payments: number;
            unpaid_receivable: number;
        };
        bos: {
            yearly_potential: number;
            phase_1: number;
            phase_2: number;
            realized_received: number;
        };
        ppdb: {
            batches_count: number;
            total_quota: number;
            yearly_potential: number;
            realized_received: number;
        };
    };
    scenarios: {
        pessimistic: RevenueProjectionScenario;
        realistic: RevenueProjectionScenario;
        optimistic: RevenueProjectionScenario;
    };
    monthly_breakdown: RevenueProjectionMonthlyItem[];
}

// ----------------------------------------------------
// Modul Tata Usaha & Persuratan (E-Surat)
// ----------------------------------------------------
export interface LetterTemplateItem {
    id: number;
    code: string;
    name: string;
    letter_type: 'siswa' | 'pegawai' | 'umum';
    code_format: string;
    content_template: string;
    signatory_title: string;
    signatory_name: string;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface OfficialLetterItem {
    id: number;
    letter_template_id?: number | null;
    letter_number: string;
    reference_number?: string | null;
    letter_type: string;
    title: string;
    student_id?: number | null;
    employee_id?: number | null;
    created_by?: number | null;
    letter_date: string;
    valid_until?: string | null;
    purpose?: string | null;
    payload_data?: Record<string, any> | null;
    content_html?: string | null;
    verification_code: string;
    qr_signature?: string | null;
    signatory_name: string;
    signatory_title: string;
    status: 'draft' | 'terbit' | 'arsip' | 'batal';
    cancellation_reason?: string | null;
    notes?: string | null;
    student?: Student | null;
    employee?: Employee | null;
    template?: LetterTemplateItem | null;
    created_by_user?: User | null;
    verification_url?: string;
    created_at?: string;
    updated_at?: string;
}

export interface IncomingLetterItem {
    id: number;
    reference_number: string;
    sender: string;
    recipient: string;
    subject: string;
    letter_date: string;
    received_date: string;
    agenda_number: string;
    urgency: 'biasa' | 'penting' | 'segera' | 'rahasia';
    disposition_to?: string | null;
    disposition_notes?: string | null;
    file_path?: string | null;
    recorded_by?: number | null;
    status: 'diterima' | 'didisposisikan' | 'diproses' | 'selesai';
    recorded_by_user?: User | null;
    created_at?: string;
    updated_at?: string;
}

export interface AdmissionBatchItem {
    id: number;
    academic_year_id?: number | null;
    name: string;
    batch_code: string;
    start_date: string;
    end_date: string;
    quota: number;
    registration_fee: number;
    is_active: boolean;
    description?: string | null;
    required_documents?: string[] | null;
    remaining_quota?: number | null;
    is_open?: boolean;
    applications_count?: number;
    created_at?: string;
    updated_at?: string;
    academic_year?: AcademicYear | null;
}

export type AdmissionStatus = 'submitted' | 'under_review' | 'assessed' | 'accepted' | 'rejected';

export interface AdmissionApplicationItem {
    id: number;
    admission_batch_id: number;
    registration_number: string;
    target_grade_level_id?: number | null;
    learning_type: 'reguler' | 'homeschooling';
    name: string;
    gender: 'L' | 'P';
    birth_place?: string | null;
    birth_date: string;
    nisn?: string | null;
    nik?: string | null;
    religion?: string | null;
    blood_type?: string | null;
    address?: string | null;
    province_code?: string | null;
    province_name?: string | null;
    regency_code?: string | null;
    regency_name?: string | null;
    district_code?: string | null;
    district_name?: string | null;
    village_code?: string | null;
    village_name?: string | null;
    hamlet?: string | null;
    postal_code?: string | null;
    phone?: string | null;
    email?: string | null;
    previous_school?: string | null;
    father_name?: string | null;
    father_phone?: string | null;
    father_occupation?: string | null;
    mother_name?: string | null;
    mother_phone?: string | null;
    mother_occupation?: string | null;
    guardian_name?: string | null;
    guardian_phone?: string | null;
    documents?: Array<{ key: string; title: string; path?: string | null; verified?: boolean }> | null;
    custom_fields?: Record<string, any> | null;
    status: AdmissionStatus;
    reviewer_id?: number | null;
    review_notes?: string | null;
    assessment_score?: number | null;
    converted_to_student_id?: number | null;
    is_converted?: boolean;
    batch?: AdmissionBatchItem | null;
    grade_level?: GradeLevel | null;
    reviewer?: User | null;
    converted_student?: Student | null;
    created_at?: string;
    updated_at?: string;
}

export interface AdmissionStats {
    total_applications: number;
    pending_review: number;
    assessed: number;
    accepted: number;
    rejected: number;
}

export interface StudentCardItem {
    id: number;
    name: string;
    nisn?: string | null;
    nis?: string | null;
    gender: 'L' | 'P';
    birth_place?: string | null;
    birth_date?: string | null;
    blood_type?: string | null;
    learning_type: LearningType;
    status: string;
    photo_url?: string | null;
    class_name?: string | null;
    grade_level_name?: string | null;
    qr_verification_url: string;
    barcode_value: string;
    academic_year_name?: string | null;
}

export interface StudentCardBatchData {
    class: SchoolClass & { grade_level?: GradeLevel | null };
    academic_year: AcademicYear | null;
    students: StudentCardItem[];
    school: SystemSettings;
    principal_name?: string | null;
    principal_nip?: string | null;
}

export type TrialClassStatus =
    | 'inquiry'
    | 'pending'
    | 'scheduled'
    | 'attended'
    | 'completed'
    | 'cancelled'
    | 'converted'
    | 'pendaftaran'
    | 'terjadwal'
    | 'selesai'
    | 'tidak_hadir'
    | 'dibatalkan';
export type TrialRecommendation = 'recommended' | 'recommended_with_notes' | 'not_recommended';
export type OfferStatus = 'draft' | 'sent' | 'negotiation' | 'accepted' | 'verifikasi_pembayaran' | 'menunggu_pembayaran' | 'rejected' | 'converted';
export type PaymentScheme = 'lunas_tunai' | 'cicilan_3x' | 'cicilan_6x' | 'cicilan_12x' | 'custom';

export interface InstallmentPlanItem {
    installment_number?: number;
    term?: number;
    due_date: string;
    amount: number;
    description?: string;
    name?: string;
    is_dp?: boolean;
}

export interface AdmissionFeeComponent {
    id: number;
    code: string;
    name: string;
    fee_type: 'entrance_fee' | 'spp_bulanan' | 'general';
    default_amount: number;
    billing_cycle: 'sekali_bayar' | 'bulanan' | 'semester' | 'tahunan';
    installment_eligible: boolean;
    income_category_id?: number | null;
    cash_account_id?: number | null;
    income_category?: {
        id: number;
        code: string;
        name: string;
        type?: string;
    } | null;
    cash_account?: {
        id: number;
        account_number: string;
        name: string;
        bank_name?: string | null;
    } | null;
    description?: string | null;
    is_active: boolean;
    sort_order: number;
    created_at?: string;
    updated_at?: string;
}

export interface CustomFeeItem {
    id: string;
    admission_fee_component_id?: number | null;
    fee_tariff_id?: number | null;
    name: string;
    type?: 'entrance_fee' | 'spp_bulanan' | 'general';
    amount: number;
    discount: number;
    final_amount?: number;
    billing_type?: 'sekali_bayar' | 'bulanan' | 'semester' | 'tahunan';
    installment_eligible?: boolean;
    income_category_id?: number | null;
    income_category_name?: string | null;
    cash_account_id?: number | null;
    cash_account_name?: string | null;
    notes?: string | null;
}

export interface TrialClassOfferItem {
    id: number;
    trial_class_id: number;
    offer_number: string;
    valid_until: string;
    status: OfferStatus;
    custom_fee_items?: CustomFeeItem[] | null;
    nominal_uang_pangkal: number;
    nominal_spp_bulanan: number;
    nominal_uang_seragam: number;
    nominal_uang_buku_modul: number;
    nominal_uang_kegiatan: number;
    discount_uang_pangkal: number;
    discount_spp: number;
    notes?: string | null;
    payment_scheme: PaymentScheme;
    installment_count: number;
    down_payment?: number | null;
    installment_start_month?: string | null;
    installment_due_day?: number | null;
    installment_details?: InstallmentPlanItem[] | null;
    payment_verification_status?: 'belum_bayar' | 'sebagian_lunas' | 'lunas';
    verified_paid_items?: string[] | null;
    payment_verified_at?: string | null;
    is_admission_payment_cleared?: boolean;
    payable_items?: Array<{
        key: string;
        name: string;
        amount: number;
        badge?: string;
        subtext?: string | null;
        due_date?: string | null;
        is_dp?: boolean;
        is_future?: boolean;
        is_required_for_admission?: boolean;
        is_paid?: boolean;
    }>;
    converted_student_id?: number | null;
    target_school_class_id?: number | null;
    target_school_class?: { id: number; name: string } | null;
    converted_at?: string | null;
    contract_file_path?: string | null;
    contract_file_url?: string | null;
    contract_signed_at?: string | null;
    student_contract_status?: 'menunggu_ttd' | 'ditandatangani' | string | null;
    student_contract_file_path?: string | null;
    student_contract_file_url?: string | null;
    student_contract_signed_at?: string | null;
    payment_receipt_path?: string | null;
    payment_receipt_paths?: string[] | null;
    payment_receipt_url?: string | null;
    payment_receipt_urls?: string[];
    initial_payment_notes?: string | null;
    created_by?: number | null;
    created_at: string;
    updated_at: string;
    total_original?: number;
    total_discount?: number;
    total_final?: number;
    trial_class?: TrialClassItem;
    converted_student?: Student | null;
    creator?: User | null;
}

export interface TrialClassItem {
    id: number;
    registration_number: string;
    academic_year_id: number;
    target_grade_level_id: number;
    assigned_teacher_id?: number | null;
    assigned_teacher_2_id?: number | null;
    room_id?: number | null;
    student_name: string;
    gender: 'L' | 'P';
    birth_date?: string | null;
    parent_name: string;
    parent_phone: string;
    parent_email?: string | null;
    parent_address?: string | null;
    child_interests?: string | null;
    child_interests_notes?: string | null;
    special_needs?: string | null;
    learning_type?: 'reguler' | 'homeschooling' | string | null;
    source?: string | null;
    status: TrialClassStatus;
    scheduled_date?: string | null;
    scheduled_time_start?: string | null;
    scheduled_time_end?: string | null;
    session_type?: 'tatap_muka' | 'online';
    teacher_notes?: string | null;
    teacher_feedback_notes?: string | null;
    observation_sheet_data?: any;
    observation_document_path?: string | null;
    recommendation?: TrialRecommendation | null;
    observation_score?: number | null;
    created_by?: number | null;
    created_at: string;
    updated_at: string;
    academic_year?: AcademicYear;
    target_grade_level?: GradeLevel;
    targetGradeLevel?: GradeLevel;
    assigned_teacher?: { id: number; name: string; nip?: string | null } | null;
    assignedTeacher?: { id: number; name: string; nip?: string | null } | null;
    assigned_teacher_2?: { id: number; name: string; nip?: string | null } | null;
    assignedTeacher2?: { id: number; name: string; nip?: string | null } | null;
    room?: { id: number; name: string; code?: string | null } | null;
    creator?: User | null;
    latest_offer?: TrialClassOfferItem | null;
    offers?: TrialClassOfferItem[];
    diagnostics?: TrialClassDiagnostic[];
    teacher_recommendations?: TrialClassTeacherRecommendation[];
}

export interface TrialClassDiagnostic {
    id: number;
    trial_class_id: number;
    subject_id: number;
    current_grade_level_id?: number | null;
    recommended_grade_level_id: number;
    subject_topic_id: number;
    current_topic_level_id: number;
    recommended_topic_level_id: number;
    diagnostic_score?: number | null;
    observer_notes?: string | null;
    subject?: Subject;
    current_grade_level?: GradeLevel;
    recommended_grade_level?: GradeLevel;
    topic?: SubjectTopic;
    current_topic_level?: TopicLevel;
    recommended_topic_level?: TopicLevel;
}

export interface TrialClassTeacherRecommendation {
    id: number;
    trial_class_id: number;
    employee_id: number;
    subject_id?: number | null;
    match_score: number;
    match_reasons?: string[] | null;
    matched_criteria?: string[] | null;
    current_student_load?: number;
    max_student_capacity?: number | null;
    is_selected: boolean;
    notes?: string | null;
    teacher?: Employee;
    employee?: Employee;
    subject?: Subject;
}

export interface TrialPipelineData {
    inquiries?: TrialClassItem[];
    pending: TrialClassItem[];
    scheduled: TrialClassItem[];
    completed: TrialClassItem[];
    negotiation: TrialClassItem[];
    payment_verification: TrialClassItem[];
    converted: TrialClassItem[];
    pendaftaran_baru?: TrialClassItem[];
    trial_terjadwal?: TrialClassItem[];
    observasi_selesai?: TrialClassItem[];
    penawaran_negosiasi?: TrialClassItem[];
    verifikasi_pembayaran?: TrialClassItem[];
    deal_terdaftar?: TrialClassItem[];
}

export interface StudentLevelProgress {
    id: number;
    student_id: number;
    subject_id: number;
    grade_level_id: number;
    subject_topic_id: number;
    topic_level_id: number;
    employee_id?: number | null;
    academic_year_id?: number | null;
    status: 'belum_mulai' | 'sedang_belajar' | 'tuntas' | 'remedial';
    mastery_score?: number | null;
    started_at?: string | null;
    completed_at?: string | null;
    teacher_notes?: string | null;
    created_at?: string;
    updated_at?: string;
    subject?: Subject;
    grade_level?: GradeLevel;
    topic?: SubjectTopic;
    level?: TopicLevel;
    teacher?: Employee;
}

export interface SchoolTerminology {
    teacher: string;
    student: string;
    class: string;
    subject: string;
    report_card: string;
    guardian: string;
}

export interface TemplateManifest {
    slug: string;
    name: string;
    version: string;
    author: string;
    description: string;
    preview_color?: string;
    layout_shell: 'sidebar-left' | 'dual-topbar-widescreen' | 'custom-html-shell' | string;
    portal_layout: 'modern-app-launcher' | 'fm27-split-workspace' | 'custom-html-slots' | string;
    is_builtin: boolean;
    is_deletable: boolean;
    is_active?: boolean;
    css_url?: string | null;
    preview_url?: string | null;
    has_custom_layout_html?: boolean;
    has_custom_portal_html?: boolean;
    layout_html?: string | null;
    portal_html?: string | null;
    options?: Record<string, any>;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    flash: FlashMessages;
    systemSettings?: SystemSettings;
    terminology?: SchoolTerminology;
    schoolPreset?: string;
    activeTemplate?: TemplateManifest;
};

import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination from '@/Components/Pagination';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';

interface TeacherItem {
    id: number;
    name: string;
    nip: string;
    type?: string | null;
    total_evaluations?: number;
    avg_score?: number | null;
    already_evaluated?: boolean;
}

interface EvaluationItem {
    id: number;
    employee_id: number;
    teaching_clarity_rating: number;
    pedagogical_empathy_rating: number;
    responsiveness_rating: number;
    classroom_management_rating: number;
    average_score: number;
    feedback_text: string | null;
    is_anonymous: boolean;
    created_at: string;
    employee?: { id: number; name: string; nip: string } | null;
    student?: { id: number; name: string; nis: string } | null;
}

interface AspirationItem {
    id: number;
    ticket_number: string;
    submitter_role: string;
    submitter_name: string | null;
    submitter_contact: string | null;
    is_anonymous: boolean;
    category: string;
    subject: string;
    message: string;
    status: 'pending' | 'in_review' | 'resolved' | 'rejected';
    admin_response: string | null;
    responded_at: string | null;
    created_at: string;
    responder?: { id: number; name: string } | null;
}

interface Props extends PageProps {
    activeTab: 'teacher_evaluations' | 'aspirations';
    surveyData: {
        semesters: Array<{ id: number; name: string; is_active: boolean }>;
        activeSemester: { id: number; name: string } | null;
        teacherStats: TeacherItem[];
        evaluations: EvaluationItem[];
        myTeachers: TeacherItem[];
        currentStudent?: { id: number; name: string } | null;
        stats: {
            overall_average: number;
            total_responses: number;
            total_evaluated_teachers: number;
        };
    };
    aspirationData: {
        aspirations: {
            data: AspirationItem[];
            links?: any[];
            from?: number | null;
            to?: number | null;
            total?: number;
            current_page: number;
            last_page: number;
        };
        filters: {
            status?: string;
            category?: string;
        };
        stats: {
            total: number;
            pending: number;
            in_review: number;
            resolved: number;
            rejected: number;
        };
    };
}

export default function SurveysIndex({ auth, activeTab = 'teacher_evaluations', surveyData, aspirationData }: Props) {
    const [currentTab, setCurrentTab] = useState<'teacher_evaluations' | 'aspirations'>(activeTab);
    const [selectedTeacherForEval, setSelectedTeacherForEval] = useState<TeacherItem | null>(null);
    const [selectedAspirationForResponse, setSelectedAspirationForResponse] = useState<AspirationItem | null>(null);
    const [showAspirationModal, setShowAspirationModal] = useState(false);

    const userRoles = auth.user?.roles?.map((r: any) => (typeof r === 'string' ? r : r?.name)).filter(Boolean) || [];
    const isStaffOrAdmin = userRoles.some((r: string) =>
        ['Superadmin', 'Admin', 'Karyawan', 'Kepala Sekolah', 'Wakil Kurikulum'].includes(r)
    );
    const isStudentOrParent = userRoles.some((r: string) => ['Siswa', 'Orang Tua'].includes(r));

    // Form Evaluasi Guru
    const evalForm = useForm({
        employee_id: 0,
        semester_id: surveyData.activeSemester?.id || '',
        evaluator_type: userRoles.includes('Orang Tua') ? 'parent' : 'student',
        teaching_clarity_rating: 5,
        pedagogical_empathy_rating: 5,
        responsiveness_rating: 5,
        classroom_management_rating: 5,
        feedback_text: '',
        is_anonymous: true,
    });

    const openEvalModal = (teacher: TeacherItem) => {
        setSelectedTeacherForEval(teacher);
        evalForm.setData({
            employee_id: teacher.id,
            semester_id: surveyData.activeSemester?.id || '',
            evaluator_type: userRoles.includes('Orang Tua') ? 'parent' : 'student',
            teaching_clarity_rating: 5,
            pedagogical_empathy_rating: 5,
            responsiveness_rating: 5,
            classroom_management_rating: 5,
            feedback_text: '',
            is_anonymous: true,
        });
    };

    const handleEvalSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        evalForm.post(route('surveys.teacher-evaluations.store'), {
            onSuccess: () => setSelectedTeacherForEval(null),
        });
    };

    // Form Pengajuan Aspirasi
    const aspirationForm = useForm({
        category: 'fasilitas',
        subject: '',
        message: '',
        is_anonymous: true,
        submitter_name: auth.user?.name || '',
        submitter_contact: '',
        submitter_role: userRoles.includes('Orang Tua') ? 'orang_tua' : userRoles.includes('Siswa') ? 'siswa' : 'masyarakat_umum',
    });

    const handleAspirationSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        aspirationForm.post(route('surveys.aspirations.store'), {
            onSuccess: () => {
                setShowAspirationModal(false);
                aspirationForm.reset();
            },
        });
    };

    // Form Tanggapan Admin Aspirasi
    const responseForm = useForm({
        status: 'in_review',
        admin_response: '',
    });

    const openResponseModal = (aspiration: AspirationItem) => {
        setSelectedAspirationForResponse(aspiration);
        responseForm.setData({
            status: aspiration.status === 'pending' ? 'in_review' : aspiration.status,
            admin_response: aspiration.admin_response || '',
        });
    };

    const handleResponseSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAspirationForResponse) return;
        responseForm.patch(route('surveys.aspirations.respond', selectedAspirationForResponse.id), {
            onSuccess: () => setSelectedAspirationForResponse(null),
        });
    };

    return (
        <AuthenticatedLayout header={
            (usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen')
                ? undefined
                : <h2 className="text-xl font-bold text-slate-800">Sistem Survei Evaluasi & Kotak Aspirasi</h2>
        }>
            <Head title="Survei & Aspirasi Sekolah" />

            <div className={(usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen')
                ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none'
                : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'
            }>
                {/* Tab Switcher */}
                <div className="flex border-b border-slate-200">
                    <button
                        type="button"
                        onClick={() => setCurrentTab('teacher_evaluations')}
                        className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
                            currentTab === 'teacher_evaluations'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        ⭐ Survei Evaluasi Pendidik
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentTab('aspirations')}
                        className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
                            currentTab === 'aspirations'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        📮 Kotak Aspirasi & Saran
                    </button>
                </div>

                {/* TAB 1: SURVEI EVALUASI PENGAJAR */}
                {currentTab === 'teacher_evaluations' && (
                    <div className="space-y-6">
                        {/* KPI Cards (Untuk Staf / Admin) */}
                        {isStaffOrAdmin && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                    <span className="text-xs font-semibold text-slate-500 uppercase">Kepuasan Rata-Rata</span>
                                    <div className="mt-2 flex items-baseline gap-2">
                                        <span className="text-3xl font-extrabold text-amber-500">
                                            ★ {surveyData.stats.overall_average || '0.00'}
                                        </span>
                                        <span className="text-xs text-slate-400">/ 5.00</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Indeks kepuasan mengajar semester ini</p>
                                </div>
                                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                    <span className="text-xs font-semibold text-slate-500 uppercase">Total Umpan Balik Masuk</span>
                                    <div className="text-3xl font-extrabold text-slate-800 mt-2">
                                        {surveyData.stats.total_responses}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Respon dari siswa dan orang tua murid</p>
                                </div>
                                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                    <span className="text-xs font-semibold text-slate-500 uppercase">Pendidik Terevaluasi</span>
                                    <div className="text-3xl font-extrabold text-indigo-600 mt-2">
                                        {surveyData.stats.total_evaluated_teachers}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Guru yang telah menerima penilaian</p>
                                </div>
                            </div>
                        )}

                        {/* Tampilan Khusus Siswa & Orang Tua: Daftar Guru Kelasnya */}
                        {isStudentOrParent && (
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                                <div className="border-b border-slate-100 pb-3">
                                    <h3 className="text-base font-bold text-slate-800">Daftar Pengajar Kelas Anda ({surveyData.activeSemester?.name || 'Semester Aktif'})</h3>
                                    <p className="text-xs text-slate-500">
                                        Silakan berikan penilaian dan masukan konstruktif untuk pengajar Anda. Ulasan dapat dikirimkan secara anonim demi menjaga kerahasiaan identitas.
                                    </p>
                                </div>

                                {surveyData.myTeachers && surveyData.myTeachers.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {surveyData.myTeachers.map((teacher) => (
                                            <div
                                                key={teacher.id}
                                                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                                            >
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-800">{teacher.name}</h4>
                                                    <p className="text-xs text-slate-500">NIP: {teacher.nip || '-'}</p>
                                                </div>
                                                {teacher.already_evaluated ? (
                                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                                                        ✓ Sudah Dinilai
                                                    </span>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => openEvalModal(teacher)}
                                                        className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                                                    >
                                                        Beri Nilai
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-sm text-slate-400">
                                        Belum ada jadwal guru yang terhubung dengan rombel kelas Anda semester ini.
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Tabel Peringkat Evaluasi Pengajar (Untuk Staf / Admin) */}
                        {isStaffOrAdmin && (
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-800">Rekapitulasi Kinerja Pengajar Berbasis Survei</h3>
                                        <p className="text-xs text-slate-500">Terintegrasi otomatis sebagai indikator kepuasan pada Penilaian Kinerja Guru</p>
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs text-slate-600">
                                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase">
                                            <tr>
                                                <th className="py-3 px-4">Nama Pendidik</th>
                                                <th className="py-3 px-4">NIP</th>
                                                <th className="py-3 px-4 text-center">Jumlah Responden</th>
                                                <th className="py-3 px-4 text-center">Rerata Skor</th>
                                                <th className="py-3 px-4 text-center">Kategori Mutu</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {surveyData.teacherStats.map((teacher) => {
                                                const score = Number(teacher.avg_score) || 0;
                                                const badgeColor =
                                                    score >= 4.5
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : score >= 3.5
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : score >= 2.5
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-rose-100 text-rose-800';

                                                const labelMutu =
                                                    score >= 4.5
                                                        ? 'Sangat Memuaskan'
                                                        : score >= 3.5
                                                        ? 'Memuaskan'
                                                        : score >= 2.5
                                                        ? 'Cukup'
                                                        : score > 0
                                                        ? 'Perlu Pembinaan'
                                                        : 'Belum Ada Respon';

                                                return (
                                                    <tr key={teacher.id} className="hover:bg-slate-50/50">
                                                        <td className="py-3.5 px-4 font-bold text-slate-800">{teacher.name}</td>
                                                        <td className="py-3.5 px-4">{teacher.nip || '-'}</td>
                                                        <td className="py-3.5 px-4 text-center font-semibold">
                                                            {teacher.total_evaluations || 0} ulasan
                                                        </td>
                                                        <td className="py-3.5 px-4 text-center">
                                                            <span className="font-extrabold text-amber-600 text-sm">
                                                                ★ {score > 0 ? score.toFixed(2) : '-'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3.5 px-4 text-center">
                                                            <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${badgeColor}`}>
                                                                {labelMutu}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: KOTAK ASPIRASI & SARAN */}
                {currentTab === 'aspirations' && (
                    <div className="space-y-6">
                        {/* 4 KPI Ringkasan Aspirasi */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                                <span className="text-xs font-semibold text-slate-500 uppercase">Total Aspirasi</span>
                                <div className="text-2xl font-extrabold text-slate-800 mt-1">{aspirationData.stats.total}</div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                                <span className="text-xs font-semibold text-amber-600 uppercase">Menunggu Respon</span>
                                <div className="text-2xl font-extrabold text-amber-600 mt-1">{aspirationData.stats.pending}</div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                                <span className="text-xs font-semibold text-blue-600 uppercase">Sedang Diproses</span>
                                <div className="text-2xl font-extrabold text-blue-600 mt-1">{aspirationData.stats.in_review}</div>
                            </div>
                            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                                <span className="text-xs font-semibold text-emerald-600 uppercase">Selesai Ditangani</span>
                                <div className="text-2xl font-extrabold text-emerald-600 mt-1">{aspirationData.stats.resolved}</div>
                            </div>
                        </div>

                        {/* Tombol Buat Aspirasi Baru */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-slate-800">Saluran Masukan & Keluhan Terbuka</h3>
                                <p className="text-xs text-slate-500">
                                    Sampaikan saran perbaikan fasilitas, kurikulum, maupun pelayanan sekolah langsung ke yayasan.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowAspirationModal(true)}
                                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-sm transition"
                            >
                                + Ajukan Aspirasi Baru
                            </button>
                        </div>

                        {/* List Tiket Aspirasi */}
                        <div className="space-y-4">
                            {aspirationData.aspirations.data.length > 0 ? (
                                aspirationData.aspirations.data.map((item) => {
                                    const statusBadge =
                                        item.status === 'resolved'
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : item.status === 'in_review'
                                            ? 'bg-blue-100 text-blue-800'
                                            : item.status === 'rejected'
                                            ? 'bg-rose-100 text-rose-800'
                                            : 'bg-amber-100 text-amber-800';

                                    return (
                                        <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-bold text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                                                        {item.ticket_number}
                                                    </span>
                                                    <span className="text-xs font-bold capitalize text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                                                        Kategori: {item.category}
                                                    </span>
                                                </div>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${statusBadge}`}>
                                                    Status: {item.status.replace('_', ' ')}
                                                </span>
                                            </div>

                                            <div>
                                                <h4 className="text-sm font-bold text-slate-900">{item.subject}</h4>
                                                <p className="text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line">{item.message}</p>
                                                <div className="mt-2 text-[11px] text-slate-400">
                                                    Pengirim: {item.is_anonymous ? 'Anonim (Dirahasiakan)' : item.submitter_name || 'Warga Sekolah'} •{' '}
                                                    {new Date(item.created_at).toLocaleDateString('id-ID', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric',
                                                    })}
                                                </div>
                                            </div>

                                            {/* Tanggapan Resmi Yayasan / Sekolah */}
                                            {item.admin_response ? (
                                                <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs space-y-1">
                                                    <span className="font-bold text-indigo-900">
                                                        🏛️ Tanggapan Resmi Sekolah ({item.responder?.name || 'Manajemen'}):
                                                    </span>
                                                    <p className="text-slate-700 leading-relaxed whitespace-pre-line">{item.admin_response}</p>
                                                </div>
                                            ) : (
                                                <div className="text-[11px] text-amber-600 italic">
                                                    ⏳ Belum ada tanggapan resmi dari pihak manajemen sekolah.
                                                </div>
                                            )}

                                            {/* Aksi Tanggapi bagi Admin / Staf */}
                                            {isStaffOrAdmin && (
                                                <div className="pt-2 flex justify-end">
                                                    <button
                                                        type="button"
                                                        onClick={() => openResponseModal(item)}
                                                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                                                    >
                                                        Tanggapi / Perbarui Status Tiket
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-sm text-slate-400">
                                    Belum ada tiket aspirasi atau masukan yang diajukan.
                                </div>
                            )}
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                            <Pagination
                                links={aspirationData.aspirations.links}
                                from={aspirationData.aspirations.from}
                                to={aspirationData.aspirations.to}
                                total={aspirationData.aspirations.total}
                                currentPage={aspirationData.aspirations.current_page}
                                lastPage={aspirationData.aspirations.last_page}
                                itemLabel="tiket aspirasi"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL 1: FORM EVALUASI GURU */}
            {selectedTeacherForEval && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
                        <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-base font-bold text-slate-900">Evaluasi Pengajar: {selectedTeacherForEval.name}</h3>
                            <p className="text-xs text-slate-500">Berikan penilaian objektif 1 (Sangat Kurang) hingga 5 (Sangat Baik).</p>
                        </div>

                        <form onSubmit={handleEvalSubmit} className="space-y-4">
                            <div className="space-y-3">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                                        1. Kejelasan Penyampaian Materi & Metode Ajar (1-5)
                                    </label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => evalForm.setData('teaching_clarity_rating', star)}
                                                className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition ${
                                                    evalForm.data.teaching_clarity_rating >= star
                                                        ? 'bg-amber-400 border-amber-500 text-slate-950 font-black'
                                                        : 'bg-slate-50 border-slate-200 text-slate-400'
                                                }`}
                                            >
                                                ★ {star}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                                        2. Kesabaran & Empati Pedagogik (1-5)
                                    </label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => evalForm.setData('pedagogical_empathy_rating', star)}
                                                className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition ${
                                                    evalForm.data.pedagogical_empathy_rating >= star
                                                        ? 'bg-amber-400 border-amber-500 text-slate-950 font-black'
                                                        : 'bg-slate-50 border-slate-200 text-slate-400'
                                                }`}
                                            >
                                                ★ {star}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                                        3. Responsivitas & Kesiapan Diskusi (1-5)
                                    </label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => evalForm.setData('responsiveness_rating', star)}
                                                className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition ${
                                                    evalForm.data.responsiveness_rating >= star
                                                        ? 'bg-amber-400 border-amber-500 text-slate-950 font-black'
                                                        : 'bg-slate-50 border-slate-200 text-slate-400'
                                                }`}
                                            >
                                                ★ {star}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                                        4. Pengelolaan Kelas & Suasana Belajar (1-5)
                                    </label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => evalForm.setData('classroom_management_rating', star)}
                                                className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition ${
                                                    evalForm.data.classroom_management_rating >= star
                                                        ? 'bg-amber-400 border-amber-500 text-slate-950 font-black'
                                                        : 'bg-slate-50 border-slate-200 text-slate-400'
                                                }`}
                                            >
                                                ★ {star}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                                        Saran & Ulasan Naratif Konstruktif (Opsional)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={evalForm.data.feedback_text}
                                        onChange={(e) => evalForm.setData('feedback_text', e.target.value)}
                                        placeholder="Berikan masukan yang membangun untuk kemajuan pengajaran guru..."
                                        className="w-full text-xs rounded-xl border-slate-200 focus:ring-indigo-500"
                                    />
                                </div>

                                <label className="flex items-center gap-2 cursor-pointer pt-1">
                                    <input
                                        type="checkbox"
                                        checked={evalForm.data.is_anonymous}
                                        onChange={(e) => evalForm.setData('is_anonymous', e.target.checked)}
                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="text-xs font-semibold text-slate-700">
                                        Kirimkan ulasan ini secara anonim (Nama saya tidak akan terlihat oleh pengajar)
                                    </span>
                                </label>
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setSelectedTeacherForEval(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={evalForm.processing}
                                    className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                                >
                                    {evalForm.processing ? 'Menyimpan...' : 'Kirim Penilaian'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: FORM PENGAJUAN ASPIRASI */}
            {showAspirationModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-base font-bold text-slate-900">Ajukan Aspirasi / Saran Baru</h3>
                            <p className="text-xs text-slate-500">Masukan Anda sangat berharga bagi peningkatan mutu sekolah.</p>
                        </div>

                        <form onSubmit={handleAspirationSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Kategori Aspirasi</label>
                                <select
                                    value={aspirationForm.data.category}
                                    onChange={(e) => aspirationForm.setData('category', e.target.value)}
                                    className="w-full text-xs rounded-xl border-slate-200"
                                >
                                    <option value="fasilitas">Fasilitas & Sarana Prasarana</option>
                                    <option value="kurikulum">Kurikulum & Pembelajaran</option>
                                    <option value="keuangan">Keuangan & Pembayaran</option>
                                    <option value="layanan_staf">Layanan Staf & Tata Usaha</option>
                                    <option value="kebersihan_keamanan">Kebersihan & Keamanan Lingkungan</option>
                                    <option value="lainnya">Lainnya</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Judul / Subjek Ringkas</label>
                                <input
                                    type="text"
                                    required
                                    value={aspirationForm.data.subject}
                                    onChange={(e) => aspirationForm.setData('subject', e.target.value)}
                                    placeholder="Contoh: Perbaikan AC Laboratorium Komputer"
                                    className="w-full text-xs rounded-xl border-slate-200"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Pesan Lengkap Masukan</label>
                                <textarea
                                    rows={4}
                                    required
                                    value={aspirationForm.data.message}
                                    onChange={(e) => aspirationForm.setData('message', e.target.value)}
                                    placeholder="Jelaskan secara rinci saran atau keluhan Anda..."
                                    className="w-full text-xs rounded-xl border-slate-200"
                                />
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={aspirationForm.data.is_anonymous}
                                    onChange={(e) => aspirationForm.setData('is_anonymous', e.target.checked)}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <span className="text-xs font-semibold text-slate-700">
                                    Sembunyikan identitas saya (Kirim sebagai anonim)
                                </span>
                            </label>

                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowAspirationModal(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={aspirationForm.processing}
                                    className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                                >
                                    {aspirationForm.processing ? 'Mengirim...' : 'Kirim Aspirasi'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: TANGGAPAN ADMIN ASPIRASI */}
            {selectedAspirationForResponse && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-base font-bold text-slate-900">
                                Tanggapi Tiket: {selectedAspirationForResponse.ticket_number}
                            </h3>
                            <p className="text-xs text-slate-500">"{selectedAspirationForResponse.subject}"</p>
                        </div>

                        <form onSubmit={handleResponseSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Pembaruan Status Tiket</label>
                                <select
                                    value={responseForm.data.status}
                                    onChange={(e) => responseForm.setData('status', e.target.value as any)}
                                    className="w-full text-xs rounded-xl border-slate-200"
                                >
                                    <option value="in_review">Sedang Ditinjau / Dalam Proses (In Review)</option>
                                    <option value="resolved">Selesai Ditindaklanjuti (Resolved)</option>
                                    <option value="rejected">Ditolak / Tidak Memenuhi Kriteria (Rejected)</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">
                                    Tanggapan Resmi Pihak Sekolah / Yayasan
                                </label>
                                <textarea
                                    rows={4}
                                    required
                                    value={responseForm.data.admin_response}
                                    onChange={(e) => responseForm.setData('admin_response', e.target.value)}
                                    placeholder="Tuliskan tindakan yang telah atau akan diambil oleh pihak sekolah..."
                                    className="w-full text-xs rounded-xl border-slate-200"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setSelectedAspirationForResponse(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={responseForm.processing}
                                    className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                                >
                                    {responseForm.processing ? 'Menyimpan...' : 'Simpan Tanggapan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}


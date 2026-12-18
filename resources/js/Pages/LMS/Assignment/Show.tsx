import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AssignmentItem,
    AssignmentSubmissionItem,
    PageProps,
} from '@/types';
import { can } from '@/Utils/authorization';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    assignment: AssignmentItem;
}

export default function AssignmentShow({ assignment }: Props) {
    const { flash, auth } = usePage<PageProps>().props;
    const user = auth.user;
    const canGrade = can(user, 'lms.assignments.grade');
    const [dismissFlash, setDismissFlash] = useState(false);

    // Modal Grading State
    const [showGradeModal, setShowGradeModal] = useState(false);
    const [activeSubmission, setActiveSubmission] = useState<AssignmentSubmissionItem | null>(null);

    // Form Grading
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        score: '' as string | number,
        feedback: '',
    });

    const openGradeModal = (sub: AssignmentSubmissionItem) => {
        setActiveSubmission(sub);
        clearErrors();
        setData({
            score: sub.score !== null && sub.score !== undefined ? sub.score : '',
            feedback: sub.feedback || '',
        });
        setShowGradeModal(true);
    };

    const closeGradeModal = () => {
        setShowGradeModal(false);
        setActiveSubmission(null);
        reset();
    };

    const handleSaveGrade: FormEventHandler = (e) => {
        e.preventDefault();
        if (!activeSubmission) return;

        post(route('assignments.submissions.grade', activeSubmission.id), {
            onSuccess: () => {
                closeGradeModal();
                setDismissFlash(false);
            },
        });
    };

    const submissions = assignment.submissions || [];
    const gradedCount = submissions.filter((s) => s.status === 'graded').length;
    const totalCount = submissions.length;
    const onTimeCount = submissions.filter((s) => s.status !== 'late').length;
    const lateCount = submissions.filter((s) => s.status === 'late').length;

    const dueDate = new Date(assignment.due_date);
    const isPastDue = new Date() > dueDate;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('assignments.index')}
                            className="p-2 text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                            title="Kembali ke Daftar Tugas"
                        >
                            ←
                        </Link>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                    {assignment.subject?.name}
                                </span>
                                {assignment.school_class && (
                                    <span className="text-xs text-gray-400">
                                        • Kelas {assignment.school_class.name}
                                    </span>
                                )}
                            </div>
                            <h2 className="text-xl font-bold leading-tight text-gray-900 mt-0.5">
                                {assignment.title}
                            </h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {assignment.status === 'published' && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                                Status: Aktif / Diterbitkan
                            </span>
                        )}
                        {assignment.status === 'closed' && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                                Status: Ditutup
                            </span>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Koreksi Tugas: ${assignment.title}`} />

            <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                {/* Flash Alert */}
                {flash?.success && !dismissFlash && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                ✓
                            </span>
                            <p className="text-sm font-medium text-emerald-800">{flash.success}</p>
                        </div>
                        <button
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700 text-sm font-semibold"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Info Card Tugas & Instruksi */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-4 border-b border-gray-100 text-xs">
                        <div>
                            <span className="text-gray-400 font-medium block">Tenggat Waktu:</span>
                            <span className="font-bold text-gray-900 block mt-0.5 font-mono">
                                {dueDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} • {dueDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                            </span>
                            <span className={`text-[10px] font-semibold mt-0.5 block ${isPastDue ? 'text-rose-600' : 'text-emerald-600'}`}>
                                {isPastDue ? 'Telah Melewati Batas Waktu' : 'Pengumpulan Masih Dibuka'}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-400 font-medium block">Skor Maksimal:</span>
                            <span className="font-bold text-gray-900 block mt-0.5">{assignment.max_score} Poin</span>
                        </div>
                        <div>
                            <span className="text-gray-400 font-medium block">Metode Pengumpulan:</span>
                            <span className="font-bold text-gray-900 block mt-0.5 capitalize">
                                {assignment.submission_type === 'both' ? 'File & Teks' : assignment.submission_type === 'file_upload' ? 'Upload Berkas' : 'Jawaban Teks'}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-400 font-medium block">Pengajar / Guru:</span>
                            <span className="font-bold text-gray-900 block mt-0.5">{assignment.teacher?.name || 'Guru'}</span>
                        </div>
                    </div>

                    {/* Instruksi Soal */}
                    <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                            Instruksi / Petunjuk Pengerjaan
                        </h3>
                        <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                            {assignment.instructions || 'Tidak ada instruksi khusus yang dicantumkan.'}
                        </p>
                    </div>

                    {/* Lampiran Soal */}
                    {assignment.attachment_path && (
                        <div className="pt-2">
                            <a
                                href={`/storage/${assignment.attachment_path}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
                            >
                                📎 Unduh Lampiran Soal: {assignment.attachment_name || 'Berkas Soal'}
                            </a>
                        </div>
                    )}
                </div>

                {/* Submissions Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Terkumpul</p>
                        <p className="mt-2 text-2xl font-black text-gray-900">{totalCount} Siswa</p>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Tepat Waktu</p>
                        <p className="mt-2 text-2xl font-black text-emerald-900">{onTimeCount}</p>
                    </div>
                    <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">Terlambat</p>
                        <p className="mt-2 text-2xl font-black text-rose-900">{lateCount}</p>
                    </div>
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">Telah Dinilai</p>
                        <p className="mt-2 text-2xl font-black text-indigo-900">{gradedCount} / {totalCount}</p>
                    </div>
                </div>

                {/* Daftar Pengumpulan Siswa */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="text-base font-bold text-gray-900">
                            Daftar Hasil Pengumpulan Tugas Siswa
                        </h3>
                    </div>

                    {submissions.length === 0 ? (
                        <div className="py-16 text-center">
                            <p className="text-sm font-medium text-gray-500">Belum ada siswa yang mengumpulkan tugas ini.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-600">
                                <thead className="bg-gray-50/80 text-xs uppercase tracking-wider text-gray-600 border-b border-gray-100">
                                    <tr>
                                        <th className="py-3.5 px-4 font-semibold">Identitas Siswa</th>
                                        <th className="py-3.5 px-4 font-semibold">Waktu Kirim</th>
                                        <th className="py-3.5 px-4 font-semibold">Hasil Jawaban / Berkas</th>
                                        <th className="py-3.5 px-4 font-semibold text-center w-28">Nilai Siswa</th>
                                        <th className="py-3.5 px-4 font-semibold">Catatan Evaluasi Guru</th>
                                        {canGrade && (
                                            <th className="py-3.5 px-4 font-semibold text-center w-28">Aksi</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {submissions.map((sub) => {
                                        const subDate = new Date(sub.submitted_at);
                                        return (
                                            <tr key={sub.id} className="hover:bg-gray-50/60 transition-colors">
                                                <td className="py-4 px-4">
                                                    <div className="font-semibold text-gray-900">{sub.student?.name}</div>
                                                    <div className="text-xs text-gray-400">
                                                        NISN: {sub.student?.nisn || '-'} • {sub.student?.current_class?.name || ''}
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4 whitespace-nowrap">
                                                    <span className="text-xs font-mono text-gray-800 block">
                                                        {subDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, {subDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    {sub.status === 'late' ? (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-700 mt-1">
                                                            Terlambat
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-700 mt-1">
                                                            Tepat Waktu
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 max-w-xs">
                                                    {sub.file_path && (
                                                        <a
                                                            href={`/storage/${sub.file_path}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline block mb-1"
                                                        >
                                                            📁 {sub.file_name || 'Download Berkas Tugas'}
                                                        </a>
                                                    )}
                                                    {sub.content && (
                                                        <p className="text-xs text-gray-600 italic line-clamp-2">
                                                            "{sub.content}"
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 text-center">
                                                    {sub.status === 'graded' ? (
                                                        <span className="text-base font-extrabold text-indigo-600 font-mono">
                                                            {sub.score} <span className="text-xs font-normal text-gray-400">/ {assignment.max_score}</span>
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                                                            Belum Dinilai
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-4 max-w-xs">
                                                    <p className="text-xs text-gray-700 line-clamp-2">
                                                        {sub.feedback || '- Belum ada catatan -'}
                                                    </p>
                                                    {sub.grader && (
                                                        <span className="text-[10px] text-gray-400 block mt-0.5">
                                                            Oleh: {sub.grader.name}
                                                        </span>
                                                    )}
                                                </td>
                                                    {canGrade && (
                                                        <td className="py-4 px-4 text-center">
                                                            <button
                                                                onClick={() => openGradeModal(sub)}
                                                                className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
                                                            >
                                                                {sub.status === 'graded' ? 'Ubah Nilai' : 'Beri Nilai'}
                                                            </button>
                                                        </td>
                                                    )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Input Nilai & Feedback Guru */}
            {canGrade && (
                <Modal show={showGradeModal} onClose={closeGradeModal} maxWidth="md">
                <form onSubmit={handleSaveGrade} className="p-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">
                                Penilaian: {activeSubmission?.student?.name}
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Skor Maksimal: {assignment.max_score} Poin
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={closeGradeModal}
                            className="text-gray-400 hover:text-gray-500 font-bold text-sm"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="mt-5 space-y-4">
                        {/* Ringkasan Jawaban Siswa */}
                        {activeSubmission?.file_path && (
                            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs flex items-center justify-between">
                                <span className="font-semibold text-indigo-900 truncate">
                                    Berkas: {activeSubmission.file_name}
                                </span>
                                <a
                                    href={`/storage/${activeSubmission.file_path}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-indigo-600 hover:underline font-bold whitespace-nowrap ml-2"
                                >
                                    Lihat File ↗
                                </a>
                            </div>
                        )}

                        {activeSubmission?.content && (
                            <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-700 max-h-32 overflow-y-auto">
                                <span className="font-bold text-gray-900 block mb-1">Teks Jawaban Siswa:</span>
                                <p className="whitespace-pre-line">{activeSubmission.content}</p>
                            </div>
                        )}

                        <div>
                            <InputLabel htmlFor="score" value={`Nilai Tugas (0 - ${assignment.max_score}) *`} />
                            <TextInput
                                id="score"
                                type="number"
                                min="0"
                                max={assignment.max_score}
                                step="0.5"
                                value={data.score}
                                onChange={(e) => setData('score', e.target.value)}
                                placeholder="Contoh: 90"
                                className="mt-1 block w-full text-sm font-bold text-indigo-600"
                                required
                            />
                            <InputError message={errors.score} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="feedback" value="Catatan Evaluasi / Feedback Guru" />
                            <textarea
                                id="feedback"
                                rows={3}
                                value={data.feedback}
                                onChange={(e) => setData('feedback', e.target.value)}
                                placeholder="Contoh: Analisis sudah sangat baik dan terstruktur, perhatikan perumusan kesimpulan..."
                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                            />
                            <InputError message={errors.feedback} className="mt-1" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={closeGradeModal}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan Nilai & Feedback'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
            )}
        </AuthenticatedLayout>
    );
}

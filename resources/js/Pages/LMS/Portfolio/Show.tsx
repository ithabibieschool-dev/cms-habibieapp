import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    AcademicYear,
    IepGoalItem,
    PageProps,
    PortfolioCategory,
    PortfolioMediaType,
    PortfolioStatus,
    StudentPortfolioItem,
    Subject,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

interface Props {
    portfolio: StudentPortfolioItem;
    academicYears: AcademicYear[];
    subjects: Subject[];
    iepGoals: IepGoalItem[];
}

export default function PortfolioShow({
    portfolio,
    academicYears,
    subjects,
    iepGoals,
}: Props) {
    const { flash } = usePage<PageProps>().props;
    const [dismissFlash, setDismissFlash] = useState(false);

    // Modal Edit Karya
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Form Edit Karya
    const editForm = useForm({
        academic_year_id: portfolio.academic_year_id || '',
        subject_id: portfolio.subject_id || '',
        iep_goal_id: portfolio.iep_goal_id || '',
        title: portfolio.title,
        category: portfolio.category,
        activity_date: portfolio.activity_date ? portfolio.activity_date.substring(0, 10) : '',
        description: portfolio.description || '',
        reflection: portfolio.reflection || '',
        media_type: portfolio.media_type,
        media_url: portfolio.media_url || '',
        file: null as File | null,
        status: portfolio.status,
        is_featured: portfolio.is_featured,
    });

    // Form Review Mentor
    const reviewForm = useForm({
        status: (portfolio.status === 'diserahkan' ? 'tervalidasi' : portfolio.status) as PortfolioStatus,
        teacher_feedback: portfolio.teacher_feedback || '',
        is_featured: portfolio.is_featured,
    });

    const handleUpdate: FormEventHandler = (e) => {
        e.preventDefault();
        editForm.put(route('portfolios.update', portfolio.id), {
            onSuccess: () => {
                setIsEditModalOpen(false);
                setDismissFlash(false);
            },
        });
    };

    const handleDelete = () => {
        router.delete(route('portfolios.destroy', portfolio.id), {
            onSuccess: () => {
                setIsDeleteModalOpen(false);
            },
        });
    };

    const handleReviewSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        reviewForm.post(route('portfolios.review', portfolio.id), {
            onSuccess: () => {
                setDismissFlash(false);
            },
        });
    };

    const getEmbedUrl = (url?: string | null) => {
        if (!url) return null;
        try {
            if (url.includes('youtube.com/watch?v=')) {
                const videoId = url.split('v=')[1]?.split('&')[0];
                return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
            }
            if (url.includes('youtu.be/')) {
                const videoId = url.split('youtu.be/')[1]?.split('?')[0];
                return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
            }
            if (url.includes('youtube.com/embed/')) {
                return url;
            }
            return null;
        } catch {
            return null;
        }
    };

    const getCategoryBadge = (cat: PortfolioCategory) => {
        switch (cat) {
            case 'proyek_sains':
                return { label: 'Proyek Sains & Eksperimen', color: 'bg-emerald-100 text-emerald-800' };
            case 'karya_seni':
                return { label: 'Seni & Kreativitas', color: 'bg-pink-100 text-pink-800' };
            case 'literasi_menulis':
                return { label: 'Literasi & Menulis', color: 'bg-indigo-100 text-indigo-800' };
            case 'kegiatan_sosial':
                return { label: 'Sosial & Komunitas', color: 'bg-amber-100 text-amber-800' };
            case 'teknologi_coding':
                return { label: 'Teknologi & Coding', color: 'bg-blue-100 text-blue-800' };
            case 'keterampilan_hidup':
                return { label: 'Life Skills & Mandiri', color: 'bg-teal-100 text-teal-800' };
            case 'olahraga_kesehatan':
                return { label: 'Olahraga & Jasmani', color: 'bg-rose-100 text-rose-800' };
            default:
                return { label: cat, color: 'bg-slate-100 text-slate-800' };
        }
    };

    const getStatusBadge = (status: PortfolioStatus) => {
        switch (status) {
            case 'tervalidasi':
                return { label: 'Tervalidasi Mentor', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
            case 'diserahkan':
                return { label: 'Menunggu Review', color: 'bg-blue-100 text-blue-800 border-blue-200' };
            case 'perlu_revisi':
                return { label: 'Perlu Revisi', color: 'bg-amber-100 text-amber-800 border-amber-200' };
            default:
                return { label: 'Draft', color: 'bg-slate-100 text-slate-700 border-slate-200' };
        }
    };

    const embedUrl = portfolio.media_url ? getEmbedUrl(portfolio.media_url) : null;
    const catBadge = getCategoryBadge(portfolio.category);
    const statBadge = getStatusBadge(portfolio.status);

    return (
        <AuthenticatedLayout>
            <Head title={`Portofolio: ${portfolio.title}`} />

            <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                {/* Flash Alert */}
                {flash?.success && !dismissFlash && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-sm font-medium">{flash.success}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700 text-sm font-bold ml-4"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Header Navigation */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Link
                                href={route('portfolios.index')}
                                className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 font-medium"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Log Portofolio Karya
                            </Link>
                            <span>/</span>
                            <span className="text-slate-700 font-semibold truncate max-w-md">
                                {portfolio.title}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                                {portfolio.title}
                            </h1>
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${statBadge.color}`}>
                                {statBadge.label}
                            </span>
                            {portfolio.is_featured && (
                                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-200">
                                    ★ Featured Showcase
                                </span>
                            )}
                        </div>

                        <p className="text-sm text-slate-500">
                            Siswa:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {portfolio.student?.name}
                            </strong>{' '}
                            • Tanggal:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {portfolio.activity_date ? portfolio.activity_date.substring(0, 10) : '-'}
                            </strong>{' '}
                            • Kategori:{' '}
                            <span className={`px-2 py-0.5 text-xs font-semibold rounded ${catBadge.color}`}>
                                {catBadge.label}
                            </span>
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <SecondaryButton onClick={() => setIsEditModalOpen(true)}>
                            Edit Karya
                        </SecondaryButton>
                        <DangerButton onClick={() => setIsDeleteModalOpen(true)}>
                            Hapus
                        </DangerButton>
                    </div>
                </div>

                {/* Main Content Layout (Grid 12 Kolom) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left: Media Display & Project Narrative (8 Kolom) */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Media Container */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-6 space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <svg className="w-4 h-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                Dokumentasi Visual / Lampiran Karya
                            </h2>

                            {/* Media Display */}
                            {portfolio.media_path ? (
                                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 flex items-center justify-center max-h-[500px]">
                                    <img
                                        src={`/storage/${portfolio.media_path}`}
                                        alt={portfolio.title}
                                        className="w-full h-auto object-contain max-h-[500px]"
                                    />
                                </div>
                            ) : embedUrl ? (
                                <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-black">
                                    <iframe
                                        src={embedUrl}
                                        title={portfolio.title}
                                        className="w-full h-full"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            ) : portfolio.media_url ? (
                                <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                            </svg>
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-slate-800">Tautan Media Eksternal</div>
                                            <div className="text-xs text-slate-400 truncate max-w-md">{portfolio.media_url}</div>
                                        </div>
                                    </div>
                                    <a
                                        href={portfolio.media_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-sm transition"
                                    >
                                        Buka Tautan ↗
                                    </a>
                                </div>
                            ) : (
                                <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    <p className="text-sm">Karya ini didokumentasikan dalam bentuk catatan narasi teks jurnal mandiri.</p>
                                </div>
                            )}

                            {portfolio.file_name && (
                                <div className="text-xs text-slate-400 flex items-center gap-2 pt-1">
                                    <span>Berkas lampiran: <strong>{portfolio.file_name}</strong></span>
                                    {portfolio.file_size && <span>({portfolio.file_size} KB)</span>}
                                    {portfolio.media_path && (
                                        <a
                                            href={`/storage/${portfolio.media_path}`}
                                            download
                                            className="text-rose-600 hover:underline font-semibold"
                                        >
                                            Unduh Berkas
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Description & Steps */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Uraian Aktivitas & Proses Pengerjaan
                            </h2>
                            <div className="p-4 bg-slate-50/70 border border-slate-200/70 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-line font-normal">
                                {portfolio.description || 'Tidak ada deskripsi rinci untuk karya ini.'}
                            </div>
                        </div>

                        {/* Student Reflection */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <svg className="w-4 h-4 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path d="M12 14l9-5-9-5-9 5 9 5z" />
                                    <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                </svg>
                                Refleksi Belajar Mandiri Siswa
                            </h2>
                            <div className="p-4 bg-teal-50/50 border border-teal-100 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-line font-normal italic">
                                "{portfolio.reflection || 'Siswa belum menyertakan catatan refleksi pada karya ini.'}"
                            </div>
                        </div>
                    </div>

                    {/* Right: Mentor Review & Connection Panel (4 Kolom) */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Panel Validasi Guru / Mentor */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5">
                            <div className="border-b border-slate-100 pb-3">
                                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                    <svg className="w-4 h-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Validasi & Evaluasi Pembimbing
                                </h2>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Berikan apresiasi, feedback kualitas, dan validasi standar belajar.
                                </p>
                            </div>

                            <form onSubmit={handleReviewSubmit} className="space-y-4">
                                <div>
                                    <InputLabel htmlFor="review_status" value="Status Verifikasi *" />
                                    <select
                                        id="review_status"
                                        value={reviewForm.data.status}
                                        onChange={(e) =>
                                            reviewForm.setData('status', e.target.value as PortfolioStatus)
                                        }
                                        className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                                    >
                                        <option value="tervalidasi">✓ Tervalidasi (Memenuhi Standar Capaian)</option>
                                        <option value="perlu_revisi">⚠ Perlu Revisi / Tambahan Dokumentasi</option>
                                        <option value="diserahkan">Sedang Ditinjau</option>
                                    </select>
                                </div>

                                <div>
                                    <InputLabel htmlFor="review_feedback" value="Umpan Balik & Catatan Apresiasi Mentor" />
                                    <textarea
                                        id="review_feedback"
                                        rows={4}
                                        value={reviewForm.data.teacher_feedback}
                                        onChange={(e) => reviewForm.setData('teacher_feedback', e.target.value)}
                                        placeholder="Tuliskan apresiasi atas inisiatif anak, observasi ketelitian, atau saran pengayaan materi berikutnya..."
                                        className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                                    />
                                </div>

                                <div className="pt-2">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={reviewForm.data.is_featured}
                                            onChange={(e) => reviewForm.setData('is_featured', e.target.checked)}
                                            className="rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                                        />
                                        <span className="text-xs font-semibold text-slate-700">
                                            Pamerkan sebagai Karya Unggulan (Showcase)
                                        </span>
                                    </label>
                                </div>

                                <div className="pt-3 border-t border-slate-100">
                                    <PrimaryButton
                                        disabled={reviewForm.processing}
                                        className="w-full justify-center bg-rose-600 hover:bg-rose-700"
                                    >
                                        {reviewForm.processing ? 'Menyimpan...' : 'Simpan Validasi Mentor'}
                                    </PrimaryButton>
                                </div>
                            </form>

                            {/* Info Riwayat Review Terakhir */}
                            {portfolio.reviewed_at && (
                                <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1 bg-slate-50 p-3 rounded-xl">
                                    <div>
                                        Divalidasi oleh: <strong className="text-slate-800">{portfolio.reviewer?.name || '-'}</strong>
                                    </div>
                                    <div>
                                        Waktu: <strong className="text-slate-800">{portfolio.reviewed_at.substring(0, 16)}</strong>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Hubungan dengan IEP Target */}
                        {portfolio.iep_goal && (
                            <div className="bg-white rounded-2xl border border-teal-200/80 shadow-sm p-6 space-y-3 bg-gradient-to-b from-teal-50/40 to-white">
                                <div className="flex items-center gap-2 text-teal-800 font-bold text-xs uppercase tracking-wider">
                                    <svg className="w-4 h-4 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                    Terhubung dengan Target IEP
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        {portfolio.iep_goal.title}
                                    </h3>
                                    <div className="text-xs text-teal-700 font-medium mt-1">
                                        Kategori: {portfolio.iep_goal.category}
                                    </div>
                                </div>
                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                    Karya ini secara resmi memperkuat bukti pemenuhan kurikulum individual pada dokumen IEP siswa.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Edit Karya Portofolio */}
            <Modal show={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} maxWidth="2xl">
                <form onSubmit={handleUpdate} className="p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                            Edit Karya Portofolio Mandiri
                        </h3>
                        <button
                            type="button"
                            onClick={() => setIsEditModalOpen(false)}
                            className="text-slate-400 hover:text-slate-600 text-lg font-semibold"
                        >
                            ✕
                        </button>
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_p_title" value="Judul Karya / Nama Kegiatan Mandiri *" />
                        <TextInput
                            id="edit_p_title"
                            type="text"
                            required
                            value={editForm.data.title}
                            onChange={(e) => editForm.setData('title', e.target.value)}
                            className="mt-1 block w-full"
                        />
                        <InputError message={editForm.errors.title} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit_p_activity_date" value="Tanggal Aktivitas/Karya *" />
                            <TextInput
                                id="edit_p_activity_date"
                                type="date"
                                required
                                value={editForm.data.activity_date}
                                onChange={(e) => editForm.setData('activity_date', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_p_category" value="Kategori Proyek *" />
                            <select
                                id="edit_p_category"
                                value={editForm.data.category}
                                onChange={(e) =>
                                    editForm.setData('category', e.target.value as PortfolioCategory)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="proyek_sains">Proyek Sains</option>
                                <option value="karya_seni">Karya Seni</option>
                                <option value="literasi_menulis">Literasi Menulis</option>
                                <option value="kegiatan_sosial">Kegiatan Sosial</option>
                                <option value="teknologi_coding">Teknologi & Coding</option>
                                <option value="keterampilan_hidup">Life Skills</option>
                                <option value="olahraga_kesehatan">Olahraga</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit_p_subject_id" value="Mata Pelajaran Terkait" />
                            <select
                                id="edit_p_subject_id"
                                value={editForm.data.subject_id}
                                onChange={(e) => editForm.setData('subject_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Umum / Lintas Mapel --</option>
                                {subjects.map((sub) => (
                                    <option key={sub.id} value={sub.id}>
                                        {sub.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_p_iep_goal_id" value="Target Sasaran IEP" />
                            <select
                                id="edit_p_iep_goal_id"
                                value={editForm.data.iep_goal_id}
                                onChange={(e) => editForm.setData('iep_goal_id', e.target.value)}
                                className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Tidak Terikat Sasaran IEP --</option>
                                {iepGoals.map((g) => (
                                    <option key={g.id} value={g.id}>
                                        [{g.category}] {g.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_p_media_url" value="URL Video YouTube / Tautan Media" />
                        <TextInput
                            id="edit_p_media_url"
                            type="url"
                            value={editForm.data.media_url}
                            onChange={(e) => editForm.setData('media_url', e.target.value)}
                            className="mt-1 block w-full"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_p_description" value="Deskripsi Kegiatan & Langkah Pembuatan" />
                        <textarea
                            id="edit_p_description"
                            rows={3}
                            value={editForm.data.description}
                            onChange={(e) => editForm.setData('description', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_p_reflection" value="Refleksi Mandiri Siswa" />
                        <textarea
                            id="edit_p_reflection"
                            rows={2}
                            value={editForm.data.reflection}
                            onChange={(e) => editForm.setData('reflection', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-rose-500 focus:ring-rose-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsEditModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={editForm.processing}
                            className="bg-rose-600 hover:bg-rose-700"
                        >
                            {editForm.processing ? 'Menyimpan...' : 'Perbarui Portofolio'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Delete Confirmation */}
            <Modal show={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} maxWidth="md">
                <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3 text-rose-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <h3 className="text-lg font-bold text-slate-900">
                            Konfirmasi Hapus Portofolio
                        </h3>
                    </div>
                    <p className="text-sm text-slate-600">
                        Apakah Anda yakin ingin menghapus karya{' '}
                        <strong className="text-slate-900 font-semibold">
                            "{portfolio.title}"
                        </strong>
                        ? Data dan berkas media akan dihapus permanen dari server.
                    </p>
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsDeleteModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDelete}>
                            Ya, Hapus Karya
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}

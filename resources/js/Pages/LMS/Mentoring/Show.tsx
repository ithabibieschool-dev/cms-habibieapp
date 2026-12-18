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
    MentoringSessionItem,
    MentoringSessionStatus,
    MentoringSessionType,
    PageProps,
    User,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useState } from 'react';

interface Props {
    session: MentoringSessionItem;
    mentors: User[];
    academicYears: AcademicYear[];
}

export default function MentoringShow({
    session,
    mentors,
    academicYears,
}: Props) {
    const { flash } = usePage<PageProps>().props;
    const [dismissFlash, setDismissFlash] = useState(false);

    // Modal Edit Jadwal
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Form Edit Jadwal
    const editForm = useForm({
        mentor_id: session.mentor_id,
        academic_year_id: session.academic_year_id || '',
        title: session.title,
        session_date: session.session_date ? session.session_date.substring(0, 10) : '',
        start_time: session.start_time ? session.start_time.substring(0, 5) : '09:00',
        end_time: session.end_time ? session.end_time.substring(0, 5) : '10:00',
        session_type: session.session_type,
        meeting_link: session.meeting_link || '',
        location: session.location || '',
        status: session.status,
        student_notes: session.student_notes || '',
        mentor_notes: session.mentor_notes || '',
        action_items: session.action_items || '',
    });

    // Form Notula Mentor
    const notesForm = useForm({
        status: (session.status === 'dijadwalkan' ? 'selesai' : session.status) as MentoringSessionStatus,
        mentor_notes: session.mentor_notes || '',
        action_items: session.action_items || '',
    });

    const handleUpdateSchedule: FormEventHandler = (e) => {
        e.preventDefault();
        editForm.put(route('mentoring.update', session.id), {
            onSuccess: () => {
                setIsEditModalOpen(false);
                setDismissFlash(false);
            },
        });
    };

    const handleDelete = () => {
        router.delete(route('mentoring.destroy', session.id), {
            onSuccess: () => {
                setIsDeleteModalOpen(false);
            },
        });
    };

    const handleSaveNotes: FormEventHandler = (e) => {
        e.preventDefault();
        notesForm.post(route('mentoring.notes.save', session.id), {
            onSuccess: () => {
                setDismissFlash(false);
            },
        });
    };

    const getStatusBadge = (status: MentoringSessionStatus) => {
        switch (status) {
            case 'dijadwalkan':
                return { label: 'Dijadwalkan', color: 'bg-blue-100 text-blue-800 border-blue-200' };
            case 'berlangsung':
                return { label: 'Sedang Berlangsung', color: 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse' };
            case 'selesai':
                return { label: 'Selesai Tuntas', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
            case 'dibatalkan':
                return { label: 'Dibatalkan', color: 'bg-slate-100 text-slate-600 border-slate-200' };
            default:
                return { label: status, color: 'bg-slate-100 text-slate-800 border-slate-200' };
        }
    };

    const statBadge = getStatusBadge(session.status);

    return (
        <AuthenticatedLayout>
            <Head title={`Mentoring: ${session.title}`} />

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

                {/* Header Navigation & Info */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Link
                                href={route('mentoring.index')}
                                className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700 font-medium"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Jadwal Mentoring 1-on-1
                            </Link>
                            <span>/</span>
                            <span className="text-slate-700 font-semibold truncate max-w-md">
                                {session.title}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                                {session.title}
                            </h1>
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${statBadge.color}`}>
                                {statBadge.label}
                            </span>
                            <span
                                className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                                    session.session_type === 'daring'
                                        ? 'bg-sky-100 text-sky-800 border border-sky-200'
                                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}
                            >
                                {session.session_type === 'daring' ? '🌐 Daring (Online Meeting)' : '🏫 Tatap Muka Luring'}
                            </span>
                        </div>

                        <p className="text-sm text-slate-500">
                            Tanggal:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {session.session_date ? session.session_date.substring(0, 10) : '-'}
                            </strong>{' '}
                            • Waktu:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {session.start_time ? session.start_time.substring(0, 5) : ''} - {session.end_time ? session.end_time.substring(0, 5) : ''} WIB
                            </strong>
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <SecondaryButton onClick={() => setIsEditModalOpen(true)}>
                            Edit Jadwal
                        </SecondaryButton>
                        <DangerButton onClick={() => setIsDeleteModalOpen(true)}>
                            Batalkan Sesi
                        </DangerButton>
                    </div>
                </div>

                {/* Meeting Link Banner (Jika Daring) */}
                {session.session_type === 'daring' && (
                    <div className="bg-gradient-to-r from-sky-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Ruang Pertemuan Video Call Online
                            </div>
                            <h2 className="text-lg font-bold text-white">
                                {session.meeting_link ? 'Tautan Meeting Siap Digunakan' : 'Tautan Meeting Belum Ditentukan'}
                            </h2>
                            <p className="text-xs text-sky-200">
                                Klik tombol di samping untuk langsung bergabung ke Google Meet atau Zoom meeting.
                            </p>
                        </div>

                        {session.meeting_link ? (
                            <a
                                href={session.meeting_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm shadow-md transition whitespace-nowrap self-start sm:self-auto"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                Gabung Sesi Meeting Sekarang ↗
                            </a>
                        ) : (
                            <span className="text-xs bg-white/10 px-3 py-2 rounded-xl text-sky-200">
                                Harap masukkan tautan meeting di form edit jadwal.
                            </span>
                        )}
                    </div>
                )}

                {/* 2-Column Info Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left: Participant Cards & Pre-Session Notes (4 Kolom) */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Peserta Siswa & Mentor */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-2">
                                <svg className="w-4 h-4 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                                Peserta Sesi Mentoring
                            </h2>

                            <div className="space-y-3 text-xs">
                                <div>
                                    <span className="font-semibold text-slate-400 uppercase tracking-wider block text-[10px]">
                                        Siswa Homeschooling
                                    </span>
                                    <div className="font-bold text-slate-900 text-sm mt-0.5">
                                        {session.student?.name}
                                    </div>
                                    <div className="text-slate-500">
                                        NISN: {session.student?.nisn || '-'} • Jalur: {session.student?.learning_type}
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-slate-100">
                                    <span className="font-semibold text-slate-400 uppercase tracking-wider block text-[10px]">
                                        Guru Pembimbing (Mentor)
                                    </span>
                                    <div className="font-bold text-slate-900 text-sm mt-0.5">
                                        {session.mentor?.name}
                                    </div>
                                    <div className="text-slate-500">
                                        Email: {session.mentor?.email}
                                    </div>
                                </div>

                                {session.session_type === 'luring' && session.location && (
                                    <div className="pt-2 border-t border-slate-100">
                                        <span className="font-semibold text-slate-400 uppercase tracking-wider block text-[10px]">
                                            Ruangan Pertemuan
                                        </span>
                                        <div className="font-medium text-slate-800 mt-0.5">
                                            {session.location}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Persiapan Siswa */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-3">
                            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center gap-2">
                                <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Pertanyaan Siswa / Wali Murid
                            </h2>
                            <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl text-xs text-slate-700 leading-relaxed whitespace-pre-line font-normal italic">
                                "{session.student_notes || 'Belum ada catatan pertanyaan persiapan dari siswa.'}"
                            </div>
                        </div>
                    </div>

                    {/* Right: Mentor Consultation Minutes & Action Items (8 Kolom) */}
                    <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
                        <div className="border-b border-slate-100 pb-4">
                            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                                <svg className="w-5 h-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Notula Sesi Mentoring & Rencana Tindak Lanjut
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Catat rangkuman diskusi bimbingan, evaluasi kemajuan IEP, dan tugas mandiri berikutnya.
                            </p>
                        </div>

                        <form onSubmit={handleSaveNotes} className="space-y-5">
                            <div>
                                <InputLabel htmlFor="notes_status" value="Status Sesi Mentoring *" />
                                <select
                                    id="notes_status"
                                    value={notesForm.data.status}
                                    onChange={(e) =>
                                        notesForm.setData('status', e.target.value as MentoringSessionStatus)
                                    }
                                    className="mt-1 block w-full sm:w-64 border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                                >
                                    <option value="dijadwalkan">Dijadwalkan</option>
                                    <option value="berlangsung">Sedang Berlangsung</option>
                                    <option value="selesai">Selesai (Tuntas)</option>
                                    <option value="dibatalkan">Dibatalkan</option>
                                </select>
                            </div>

                            <div>
                                <InputLabel htmlFor="mentor_notes" value="Notula Evaluasi & Rangkuman Bimbingan Guru *" />
                                <textarea
                                    id="mentor_notes"
                                    rows={5}
                                    required
                                    value={notesForm.data.mentor_notes}
                                    onChange={(e) => notesForm.setData('mentor_notes', e.target.value)}
                                    placeholder="Tuliskan poin-poin yang dibahas: Siswa mampu mendemonstrasikan pemahaman konsep aljabar, namun masih butuh bimbingan pada pengelolaan ritme belajar harian..."
                                    className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                                />
                                <InputError message={notesForm.errors.mentor_notes} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="action_items" value="Rencana Tindak Lanjut (Action Items) / Tugas Mandiri Berikutnya" />
                                <textarea
                                    id="action_items"
                                    rows={4}
                                    value={notesForm.data.action_items}
                                    onChange={(e) => notesForm.setData('action_items', e.target.value)}
                                    placeholder="Contoh:&#10;1. Siswa menyelesaikan proyek portofolio hidroponik bab 2 sebelum tanggal 20 Oktober&#10;2. Orang tua mendampingi latihan soal cerita matematika 3 kali sepekan"
                                    className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm font-mono text-xs"
                                />
                            </div>

                            <div className="flex items-center justify-end pt-4 border-t border-slate-100">
                                <PrimaryButton
                                    disabled={notesForm.processing}
                                    className="bg-sky-600 hover:bg-sky-700"
                                >
                                    {notesForm.processing ? 'Menyimpan...' : 'Simpan Notula & Selesaikan Sesi'}
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Modal Edit Jadwal Sesi */}
            <Modal show={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} maxWidth="2xl">
                <form onSubmit={handleUpdateSchedule} className="p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                            Edit Jadwal Sesi Mentoring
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
                        <InputLabel htmlFor="edit_m_title" value="Topik / Agenda Konsultasi *" />
                        <TextInput
                            id="edit_m_title"
                            type="text"
                            required
                            value={editForm.data.title}
                            onChange={(e) => editForm.setData('title', e.target.value)}
                            className="mt-1 block w-full"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit_m_mentor_id" value="Guru Pembimbing *" />
                            <select
                                id="edit_m_mentor_id"
                                value={editForm.data.mentor_id}
                                onChange={(e) => editForm.setData('mentor_id', Number(e.target.value))}
                                className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                            >
                                {mentors.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_m_session_date" value="Tanggal Sesi *" />
                            <TextInput
                                id="edit_m_session_date"
                                type="date"
                                required
                                value={editForm.data.session_date}
                                onChange={(e) => editForm.setData('session_date', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit_m_start_time" value="Jam Mulai *" />
                            <TextInput
                                id="edit_m_start_time"
                                type="time"
                                required
                                value={editForm.data.start_time}
                                onChange={(e) => editForm.setData('start_time', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_m_end_time" value="Jam Selesai *" />
                            <TextInput
                                id="edit_m_end_time"
                                type="time"
                                required
                                value={editForm.data.end_time}
                                onChange={(e) => editForm.setData('end_time', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="edit_m_session_type" value="Metode Pertemuan *" />
                            <select
                                id="edit_m_session_type"
                                value={editForm.data.session_type}
                                onChange={(e) =>
                                    editForm.setData('session_type', e.target.value as MentoringSessionType)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="daring">Daring (Online Meeting)</option>
                                <option value="luring">Luring (Tatap Muka di Sekolah/Sentra)</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_m_status" value="Status Sesi *" />
                            <select
                                id="edit_m_status"
                                value={editForm.data.status}
                                onChange={(e) =>
                                    editForm.setData('status', e.target.value as MentoringSessionStatus)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="dijadwalkan">Dijadwalkan</option>
                                <option value="berlangsung">Sedang Berlangsung</option>
                                <option value="selesai">Selesai</option>
                                <option value="dibatalkan">Dibatalkan</option>
                            </select>
                        </div>
                    </div>

                    {editForm.data.session_type === 'daring' ? (
                        <div>
                            <InputLabel htmlFor="edit_m_meeting_link" value="Tautan Video Call (Google Meet / Zoom)" />
                            <TextInput
                                id="edit_m_meeting_link"
                                type="url"
                                value={editForm.data.meeting_link}
                                onChange={(e) => editForm.setData('meeting_link', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    ) : (
                        <div>
                            <InputLabel htmlFor="edit_m_location" value="Lokasi Ruang Pertemuan" />
                            <TextInput
                                id="edit_m_location"
                                type="text"
                                value={editForm.data.location}
                                onChange={(e) => editForm.setData('location', e.target.value)}
                                className="mt-1 block w-full"
                            />
                        </div>
                    )}

                    <div>
                        <InputLabel htmlFor="edit_m_student_notes" value="Catatan Persiapan Siswa / Wali" />
                        <textarea
                            id="edit_m_student_notes"
                            rows={3}
                            value={editForm.data.student_notes}
                            onChange={(e) => editForm.setData('student_notes', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-sky-500 focus:ring-sky-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsEditModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={editForm.processing}
                            className="bg-sky-600 hover:bg-sky-700"
                        >
                            {editForm.processing ? 'Menyimpan...' : 'Perbarui Jadwal Sesi'}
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
                            Konfirmasi Hapus Sesi Mentoring
                        </h3>
                    </div>
                    <p className="text-sm text-slate-600">
                        Apakah Anda yakin ingin membatalkan dan menghapus sesi konsultasi{' '}
                        <strong className="text-slate-900 font-semibold">
                            "{session.title}"
                        </strong>
                        ? Data riwayat pertemuan ini akan dihapus dari server.
                    </p>
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsDeleteModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDelete}>
                            Ya, Hapus Sesi
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}

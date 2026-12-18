import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    CourseTopicItem,
    CourseWithProgressData,
    PageProps,
    Student,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

interface Props {
    courseData: CourseWithProgressData;
    students: Student[];
    selectedStudentId: number | null;
}

export default function CourseShow({ courseData, students, selectedStudentId }: Props) {
    const { course, topics, progress } = courseData;
    const { flash } = usePage<PageProps>().props;
    const [dismissFlash, setDismissFlash] = useState(false);

    // Default topik aktif: bab pertama yang belum selesai dan tidak terkunci, atau bab pertama
    const initialTopic =
        topics.find((t) => !t.is_completed && !t.is_locked) ||
        topics[0] ||
        null;

    const [activeTopicId, setActiveTopicId] = useState<number | null>(
        initialTopic ? initialTopic.id : null
    );

    const activeTopic = topics.find((t) => t.id === activeTopicId) || topics[0] || null;

    // Modal Add / Edit Topic
    const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
    const [editingTopic, setEditingTopic] = useState<CourseTopicItem | null>(null);

    // Delete Confirmation Modal
    const [deletingTopic, setDeletingTopic] = useState<CourseTopicItem | null>(null);

    // Form Tambah / Edit Topic
    const topicForm = useForm({
        title: '',
        prerequisite_topic_id: '' as string | number,
        estimated_minutes: 45,
        summary: '',
        content: '',
        video_url: '',
        order: topics.length + 1,
    });

    // Form Catatan Refleksi & Selesai
    const [reflectionNotes, setReflectionNotes] = useState(
        activeTopic?.reflection_notes || ''
    );

    // Update reflectionNotes saat ganti topik aktif
    useEffect(() => {
        if (activeTopic) {
            setReflectionNotes(activeTopic.reflection_notes || '');
        }
    }, [activeTopicId]);

    const handleStudentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const studentId = e.target.value ? Number(e.target.value) : '';
        router.get(
            route('courses.show', course.id),
            { student_id: studentId },
            { preserveState: true }
        );
    };

    const openCreateTopicModal = () => {
        setEditingTopic(null);
        topicForm.clearErrors();
        topicForm.setData({
            title: '',
            prerequisite_topic_id: '',
            estimated_minutes: 45,
            summary: '',
            content: '',
            video_url: '',
            order: topics.length + 1,
        });
        setIsTopicModalOpen(true);
    };

    const openEditTopicModal = (topic: CourseTopicItem, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingTopic(topic);
        topicForm.clearErrors();
        topicForm.setData({
            title: topic.title,
            prerequisite_topic_id: topic.prerequisite_topic_id || '',
            estimated_minutes: topic.estimated_minutes,
            summary: topic.summary || '',
            content: topic.content || '',
            video_url: topic.video_url || '',
            order: topic.order,
        });
        setIsTopicModalOpen(true);
    };

    const handleSaveTopic: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingTopic) {
            topicForm.put(route('courses.topics.update', editingTopic.id), {
                onSuccess: () => {
                    setIsTopicModalOpen(false);
                    setEditingTopic(null);
                    setDismissFlash(false);
                },
            });
        } else {
            topicForm.post(route('courses.topics.store', course.id), {
                onSuccess: () => {
                    setIsTopicModalOpen(false);
                    setDismissFlash(false);
                },
            });
        }
    };

    const handleDeleteTopic = () => {
        if (!deletingTopic) return;
        router.delete(route('courses.topics.destroy', deletingTopic.id), {
            onSuccess: () => {
                setDeletingTopic(null);
                setDismissFlash(false);
                if (activeTopicId === deletingTopic.id) {
                    setActiveTopicId(topics[0]?.id || null);
                }
            },
        });
    };

    const handleToggleTopicCompletion = (topic: CourseTopicItem) => {
        if (!selectedStudentId) {
            alert('Silakan pilih akun siswa terlebih dahulu untuk mencatat progres pembelajaran.');
            return;
        }

        router.post(
            route('courses.topics.progress', topic.id),
            {
                student_id: selectedStudentId,
                reflection_notes: reflectionNotes,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDismissFlash(false);
                },
            }
        );
    };

    // Helper Youtube Embed URL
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

    const embedUrl = activeTopic ? getEmbedUrl(activeTopic.video_url) : null;
    const selectedStudent = students.find((s) => s.id === selectedStudentId);

    return (
        <AuthenticatedLayout>
            <Head title={`Jalur Belajar: ${course.title}`} />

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
                                href={route('courses.index')}
                                className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-medium"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Daftar Jalur Belajar
                            </Link>
                            <span>/</span>
                            <span className="text-slate-700 font-semibold truncate max-w-md">
                                {course.title}
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                            {course.title}
                            <span
                                className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                                    course.target_audience === 'homeschooling'
                                        ? 'bg-amber-100 text-amber-800'
                                        : course.target_audience === 'reguler'
                                        ? 'bg-blue-100 text-blue-800'
                                        : 'bg-emerald-100 text-emerald-800'
                                }`}
                            >
                                {course.target_audience === 'homeschooling'
                                    ? 'Khusus Homeschooling'
                                    : course.target_audience === 'reguler'
                                    ? 'Kelas Reguler'
                                    : 'Semua Siswa'}
                            </span>
                        </h1>
                        <p className="text-sm text-slate-500">
                            Mata Pelajaran:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {course.subject?.name || '-'}
                            </strong>{' '}
                            • Jenjang:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {course.grade_level?.name || 'Semua Jenjang'}
                            </strong>{' '}
                            • Total:{' '}
                            <strong className="text-slate-700 font-semibold">
                                {topics.length} Bab Terstruktur
                            </strong>
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <PrimaryButton
                            onClick={openCreateTopicModal}
                            className="bg-emerald-600 hover:bg-emerald-700 focus:bg-emerald-700 active:bg-emerald-800 inline-flex items-center gap-1.5"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Tambah Bab Materi
                        </PrimaryButton>
                    </div>
                </div>

                {/* Student Simulation / Progress Bar Card */}
                <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-2xl p-6 text-white shadow-md">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2 flex-1">
                            <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                Simulasi Akun Siswa & Evaluasi Gembok Prasyarat
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                <select
                                    value={selectedStudentId || ''}
                                    onChange={handleStudentChange}
                                    className="bg-emerald-950/70 border border-emerald-700/60 text-white text-sm rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-emerald-400 focus:outline-none min-w-[280px]"
                                >
                                    {students.map((st) => (
                                        <option key={st.id} value={st.id} className="text-slate-900">
                                            {st.name} ({st.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'}) - NISN: {st.nisn}
                                        </option>
                                    ))}
                                </select>
                                {selectedStudent && (
                                    <span className="text-xs text-emerald-200">
                                        Menampilkan status prasyarat untuk{' '}
                                        <strong className="text-white">{selectedStudent.name}</strong>
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Progress Metrix */}
                        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 min-w-[260px]">
                            <div className="flex items-center justify-between text-xs font-medium text-emerald-200 mb-1.5">
                                <span>Penyelesaian Jalur Belajar</span>
                                <span className="font-bold text-white text-sm">
                                    {progress.percentage}%
                                </span>
                            </div>
                            <div className="w-full bg-black/30 rounded-full h-3 overflow-hidden">
                                <div
                                    className="bg-emerald-400 h-3 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${progress.percentage}%` }}
                                />
                            </div>
                            <div className="mt-2 flex items-center justify-between text-[11px] text-emerald-300">
                                <span>
                                    {progress.completed_topics} dari {progress.total_topics} Bab Selesai
                                </span>
                                {progress.percentage === 100 ? (
                                    <span className="text-emerald-300 font-bold flex items-center gap-1">
                                        ★ Tuntas Sepenuhnya!
                                    </span>
                                ) : (
                                    <span>Sedang Berjalan</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2-Column Course Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Column: Topics Syllabus (4 Cols) */}
                    <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                                <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                                Silabus Bab Materi
                            </h2>
                            <span className="text-xs text-slate-500 font-medium">
                                Urutan Bertahap
                            </span>
                        </div>

                        {topics.length === 0 ? (
                            <div className="p-8 text-center text-slate-400 space-y-2">
                                <svg className="w-8 h-8 mx-auto text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-sm">Belum ada bab materi pada kursus ini.</p>
                                <button
                                    type="button"
                                    onClick={openCreateTopicModal}
                                    className="text-xs text-emerald-600 font-semibold hover:underline"
                                >
                                    + Tambah Bab Pertama
                                </button>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
                                {topics.map((t, idx) => {
                                    const isSelected = activeTopic?.id === t.id;
                                    return (
                                        <div
                                            key={t.id}
                                            onClick={() => setActiveTopicId(t.id)}
                                            className={`p-4 transition cursor-pointer relative group ${
                                                isSelected
                                                    ? 'bg-emerald-50/60 border-l-4 border-emerald-600'
                                                    : 'hover:bg-slate-50'
                                            } ${t.is_locked ? 'opacity-80 bg-slate-50/40' : ''}`}
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                                    {/* Status Icon */}
                                                    <div className="mt-0.5 flex-shrink-0">
                                                        {t.is_completed ? (
                                                            <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            </div>
                                                        ) : t.is_locked ? (
                                                            <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                                                </svg>
                                                            </div>
                                                        ) : (
                                                            <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                                                                </svg>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                                                            <span>Bab {idx + 1}</span>
                                                            <span>•</span>
                                                            <span className="flex items-center gap-1">
                                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                </svg>
                                                                {t.estimated_minutes} mnt
                                                            </span>
                                                        </div>
                                                        <h3
                                                            className={`text-sm font-semibold truncate mt-0.5 ${
                                                                isSelected
                                                                    ? 'text-emerald-950 font-bold'
                                                                    : 'text-slate-800'
                                                            }`}
                                                        >
                                                            {t.title}
                                                        </h3>

                                                        {/* Prerequisite Indicator */}
                                                        {t.prerequisite_title && (
                                                            <div className="mt-1 text-[11px] flex items-center gap-1 text-slate-500 truncate">
                                                                <span className="font-semibold text-slate-600">
                                                                    Prasyarat:
                                                                </span>{' '}
                                                                {t.prerequisite_title}
                                                            </div>
                                                        )}

                                                        {t.is_locked && (
                                                            <span className="mt-1 inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                                                                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                                                </svg>
                                                                Bab Terkunci
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Topic Actions */}
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => openEditTopicModal(t, e)}
                                                        className="p-1 rounded text-slate-400 hover:text-emerald-600 hover:bg-white"
                                                        title="Edit Bab"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setDeletingTopic(t);
                                                        }}
                                                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-white"
                                                        title="Hapus Bab"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Topic Detail Content & Progress Interaction (8 Cols) */}
                    <div className="lg:col-span-8 space-y-6">
                        {activeTopic ? (
                            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                                {activeTopic.is_locked ? (
                                    /* Locked Topic Notice */
                                    <div className="p-8 text-center space-y-4 bg-slate-50/60">
                                        <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
                                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                            </svg>
                                        </div>
                                        <div className="max-w-md mx-auto space-y-2">
                                            <h2 className="text-xl font-bold text-slate-800">
                                                Bab Ini Masih Terkunci
                                            </h2>
                                            <p className="text-sm text-slate-600">
                                                Untuk membuka modul pembelajaran{' '}
                                                <strong className="text-slate-900 font-semibold">
                                                    "{activeTopic.title}"
                                                </strong>
                                                , siswa harus menyelesaikan bab prasyarat terlebih dahulu:
                                            </p>
                                            <div className="inline-block bg-white border border-amber-200 px-4 py-2 rounded-xl text-amber-900 text-sm font-semibold shadow-sm">
                                                🔓 {activeTopic.prerequisite_title || 'Bab Prasyarat'}
                                            </div>
                                        </div>
                                        <p className="text-xs text-slate-400">
                                            Sistem ini menjaga agar siswa memahami fondasi materi secara mandiri sebelum melanjutkan ke materi yang lebih tinggi.
                                        </p>
                                    </div>
                                ) : (
                                    /* Unlocked Topic Content */
                                    <div className="p-6 md:p-8 space-y-6">
                                        {/* Topic Header */}
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                                                    <span>Modul Terbuka</span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        Estimasi {activeTopic.estimated_minutes} Menit
                                                    </span>
                                                </div>
                                                <h2 className="text-2xl font-bold text-slate-900">
                                                    {activeTopic.title}
                                                </h2>
                                                {activeTopic.summary && (
                                                    <p className="text-sm text-slate-600 italic">
                                                        "{activeTopic.summary}"
                                                    </p>
                                                )}
                                            </div>

                                            {/* Status Badge */}
                                            <div>
                                                {activeTopic.is_completed ? (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
                                                        <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                        Tuntas Dipelajari
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                                                        <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                                                        </svg>
                                                        Sedang Dipelajari
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Video Section (if any) */}
                                        {activeTopic.video_url && (
                                            <div className="space-y-2">
                                                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                                    <svg className="w-4 h-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    Video Pembelajaran Pendukung
                                                </h3>
                                                {embedUrl ? (
                                                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-black">
                                                        <iframe
                                                            src={embedUrl}
                                                            title={activeTopic.title}
                                                            className="w-full h-full"
                                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                            allowFullScreen
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                                                        <div className="flex items-center gap-2 text-sm text-slate-700">
                                                            <svg className="w-5 h-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                            <span>Tautan Video Modul: {activeTopic.video_url}</span>
                                                        </div>
                                                        <a
                                                            href={activeTopic.video_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
                                                        >
                                                            Buka Tautan
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                            </svg>
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Text Content */}
                                        <div className="space-y-3">
                                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                                <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                                </svg>
                                                Materi & Panduan Mandiri
                                            </h3>
                                            {activeTopic.content ? (
                                                <div className="p-5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-slate-700 text-sm leading-relaxed whitespace-pre-line font-normal">
                                                    {activeTopic.content}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-400 italic">
                                                    Belum ada penjelasan tertulis untuk bab ini.
                                                </p>
                                            )}
                                        </div>

                                        {/* Reflection & Student Action Section */}
                                        <div className="pt-6 border-t border-slate-100 space-y-4 bg-slate-50/40 p-5 rounded-2xl">
                                            <div className="space-y-1">
                                                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                                    <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path d="M12 14l9-5-9-5-9 5 9 5z" />
                                                        <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                                    </svg>
                                                    Refleksi & Catatan Belajar Siswa
                                                </h3>
                                                <p className="text-xs text-slate-500">
                                                    Tuliskan intisari yang kamu pelajari, ide proyek, atau pertanyaan yang ingin didiskusikan dengan tutor/orang tua.
                                                </p>
                                            </div>

                                            <textarea
                                                rows={3}
                                                value={reflectionNotes}
                                                onChange={(e) => setReflectionNotes(e.target.value)}
                                                placeholder="Contoh: Saya sudah memahami materi aljabar ini, namun masih butuh latihan pada soal cerita..."
                                                className="w-full text-sm rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 bg-white"
                                            />

                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                                                <div className="text-xs text-slate-500">
                                                    {activeTopic.completed_at ? (
                                                        <span>
                                                            Diselesaikan pada:{' '}
                                                            <strong className="text-slate-700 font-semibold">
                                                                {activeTopic.completed_at}
                                                            </strong>
                                                        </span>
                                                    ) : (
                                                        <span>
                                                            Menandai selesai akan membuka bab prasyarat berikutnya secara otomatis.
                                                        </span>
                                                    )}
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleTopicCompletion(activeTopic)}
                                                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm shadow-sm transition ${
                                                        activeTopic.is_completed
                                                            ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                                                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                                    }`}
                                                >
                                                    {activeTopic.is_completed ? (
                                                        <>
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                            </svg>
                                                            Batal Tuntas (Kaji Ulang)
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                                            </svg>
                                                            Tandai Bab Selesai & Lanjut
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
                                <svg className="w-12 h-12 mx-auto text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                                <p className="text-sm font-medium">Pilih bab materi untuk melihat isi panduan belajar.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Tambah / Edit Topic */}
            <Modal show={isTopicModalOpen} onClose={() => setIsTopicModalOpen(false)} maxWidth="2xl">
                <form onSubmit={handleSaveTopic} className="p-6 space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            {editingTopic ? 'Edit Bab Materi Pembelajaran' : 'Tambah Bab Materi Baru'}
                        </h3>
                        <button
                            type="button"
                            onClick={() => setIsTopicModalOpen(false)}
                            className="text-slate-400 hover:text-slate-600 text-lg font-semibold"
                        >
                            ✕
                        </button>
                    </div>

                    <div>
                        <InputLabel htmlFor="topic_title" value="Judul Bab / Topik *" />
                        <TextInput
                            id="topic_title"
                            type="text"
                            required
                            value={topicForm.data.title}
                            onChange={(e) => topicForm.setData('title', e.target.value)}
                            placeholder="Contoh: Bab 1: Pengenalan Ekosistem & Rantai Makanan"
                            className="mt-1 block w-full"
                        />
                        <InputError message={topicForm.errors.title} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="topic_prerequisite" value="Bab Prasyarat (Harus Tuntas Duluan)" />
                            <select
                                id="topic_prerequisite"
                                value={topicForm.data.prerequisite_topic_id || ''}
                                onChange={(e) =>
                                    topicForm.setData('prerequisite_topic_id', e.target.value)
                                }
                                className="mt-1 block w-full border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 rounded-md shadow-sm text-sm"
                            >
                                <option value="">-- Tanpa Prasyarat (Langsung Terbuka) --</option>
                                {topics
                                    .filter((t) => !editingTopic || t.id !== editingTopic.id)
                                    .map((t) => (
                                        <option key={t.id} value={t.id}>
                                            Bab {t.order}: {t.title}
                                        </option>
                                    ))}
                            </select>
                            <p className="text-[11px] text-slate-400 mt-1">
                                Siswa wajib menyelesaikan bab ini sebelum dapat membuka bab baru ini.
                            </p>
                        </div>

                        <div>
                            <InputLabel htmlFor="topic_estimated_minutes" value="Estimasi Waktu Belajar (Menit) *" />
                            <TextInput
                                id="topic_estimated_minutes"
                                type="number"
                                min={5}
                                max={300}
                                required
                                value={topicForm.data.estimated_minutes}
                                onChange={(e) =>
                                    topicForm.setData('estimated_minutes', Number(e.target.value))
                                }
                                className="mt-1 block w-full"
                            />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="topic_video_url" value="URL Video Edukasi (YouTube / Video Link)" />
                        <TextInput
                            id="topic_video_url"
                            type="url"
                            value={topicForm.data.video_url}
                            onChange={(e) => topicForm.setData('video_url', e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="mt-1 block w-full"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="topic_summary" value="Ringkasan Capaian Bab" />
                        <TextInput
                            id="topic_summary"
                            type="text"
                            value={topicForm.data.summary}
                            onChange={(e) => topicForm.setData('summary', e.target.value)}
                            placeholder="Poin penting atau tujuan pembelajaran bab ini"
                            className="mt-1 block w-full"
                        />
                    </div>

                    <div>
                        <InputLabel htmlFor="topic_content" value="Konten Materi & Panduan Mandiri Siswa" />
                        <textarea
                            id="topic_content"
                            rows={5}
                            value={topicForm.data.content}
                            onChange={(e) => topicForm.setData('content', e.target.value)}
                            placeholder="Tuliskan rangkuman teori, panduan eksperimen di rumah, atau petunjuk eksplorasi materi..."
                            className="mt-1 block w-full border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 rounded-md shadow-sm text-sm"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <SecondaryButton onClick={() => setIsTopicModalOpen(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={topicForm.processing}
                            className="bg-emerald-600 hover:bg-emerald-700"
                        >
                            {topicForm.processing
                                ? 'Menyimpan...'
                                : editingTopic
                                ? 'Perbarui Bab'
                                : 'Simpan Bab Baru'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Konfirmasi Hapus Topic */}
            <Modal show={!!deletingTopic} onClose={() => setDeletingTopic(null)} maxWidth="md">
                <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3 text-rose-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <h3 className="text-lg font-bold text-slate-900">
                            Konfirmasi Hapus Bab
                        </h3>
                    </div>
                    <p className="text-sm text-slate-600">
                        Apakah Anda yakin ingin menghapus bab{' '}
                        <strong className="text-slate-900 font-semibold">
                            "{deletingTopic?.title}"
                        </strong>
                        ? Semua riwayat catatan penyelesaian siswa pada bab ini juga akan dihapus.
                    </p>
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                        <SecondaryButton onClick={() => setDeletingTopic(null)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton onClick={handleDeleteTopic}>
                            Ya, Hapus Bab
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}

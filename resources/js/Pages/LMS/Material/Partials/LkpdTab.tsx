import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import LkpdDocumentPreview from '@/Components/LkpdDocumentPreview';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { PaginatedData } from '@/types';
import { router, useForm } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';

export interface LkpdTopicModule {
    id: number;
    subject_topic_id: number;
    name: string;
    code?: string | null;
}

export interface LkpdTopic {
    id: number;
    subject_id: number;
    name: string;
    code?: string | null;
    modules?: LkpdTopicModule[];
}

export interface LkpdSubjectOption {
    id: number;
    name: string;
    code?: string | null;
    topics?: LkpdTopic[];
}

export interface LkpdScheduleOption {
    id: number;
    school_class_id: number;
    subject_id: number;
    day_of_week: string;
    start_time: string;
    end_time: string;
    school_class?: { id: number; name: string } | null;
    subject?: { id: number; name: string; code?: string | null } | null;
}

export interface LearningLkpdItem {
    id: number;
    employee_id?: number | null;
    user_id: number;
    subject_id: number;
    subject_topic_id?: number | null;
    subject_topic_module_id?: number | null;
    teaching_schedule_id?: number | null;
    lesson_date?: string | null;
    title: string;
    description?: string | null;
    file_path: string;
    file_name: string;
    file_mime?: string | null;
    file_size: number;
    print_count: number;
    last_printed_at?: string | null;
    created_at: string;
    employee?: { id: number; name: string } | null;
    user?: { id: number; name: string } | null;
    subject?: { id: number; name: string; code?: string | null } | null;
    topic?: { id: number; name: string; code?: string | null } | null;
    module?: { id: number; name: string; code?: string | null } | null;
    schedule?: LkpdScheduleOption | null;
}

interface Props {
    lkpds: PaginatedData<LearningLkpdItem>;
    lkpdSubjects: LkpdSubjectOption[];
    teacherSchedules: LkpdScheduleOption[];
    lkpdFilters: {
        lkpd_search?: string;
        lkpd_subject_id?: string;
        lkpd_schedule_id?: string;
        lkpd_date?: string;
    };
    canManage: boolean;
}

const DAY_LABELS: Record<string, string> = {
    senin: 'Senin',
    selasa: 'Selasa',
    rabu: 'Rabu',
    kamis: 'Kamis',
    jumat: 'Jumat',
    sabtu: 'Sabtu',
    minggu: 'Minggu',
};

function formatDay(day?: string | null): string {
    if (!day) return '-';
    return DAY_LABELS[day.toLowerCase()] || day;
}

function formatFileSize(bytes?: number): string {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatScheduleLabel(s: LkpdScheduleOption): string {
    const day = formatDay(s.day_of_week);
    const time = `${String(s.start_time || '').slice(0, 5)}-${String(s.end_time || '').slice(0, 5)}`;
    const cls = s.school_class?.name || 'Kelas';
    const subj = s.subject?.name || '';
    return `${day} ${time} • ${cls}${subj ? ` (${subj})` : ''}`;
}

export default function LkpdTab({
    lkpds,
    lkpdSubjects = [],
    teacherSchedules = [],
    lkpdFilters = {},
    canManage,
}: Props) {
    const [search, setSearch] = useState(lkpdFilters?.lkpd_search || '');
    const [subjectId, setSubjectId] = useState(lkpdFilters?.lkpd_subject_id || '');
    const [scheduleId, setScheduleId] = useState(lkpdFilters?.lkpd_schedule_id || '');
    const [lessonDate, setLessonDate] = useState(lkpdFilters?.lkpd_date || '');

    const [showModal, setShowModal] = useState(false);
    const [editingLkpd, setEditingLkpd] = useState<LearningLkpdItem | null>(null);
    const [deletingLkpd, setDeletingLkpd] = useState<LearningLkpdItem | null>(null);
    const [previewingLkpd, setPreviewingLkpd] = useState<LearningLkpdItem | null>(null);

    const form = useForm<{
        _method: string;
        subject_id: string | number;
        subject_topic_id: string | number;
        subject_topic_module_id: string | number;
        teaching_schedule_id: string | number;
        lesson_date: string;
        title: string;
        description: string;
        file: File | null;
    }>({
        _method: 'POST',
        subject_id: lkpdSubjects[0]?.id || '',
        subject_topic_id: '',
        subject_topic_module_id: '',
        teaching_schedule_id: '',
        lesson_date: '',
        title: '',
        description: '',
        file: null,
    });

    const selectedSubjectObj = useMemo(
        () => lkpdSubjects.find((s) => String(s.id) === String(form.data.subject_id)),
        [lkpdSubjects, form.data.subject_id]
    );

    const availableTopics = useMemo(
        () => selectedSubjectObj?.topics || [],
        [selectedSubjectObj]
    );

    const selectedTopicObj = useMemo(
        () => availableTopics.find((t) => String(t.id) === String(form.data.subject_topic_id)),
        [availableTopics, form.data.subject_topic_id]
    );

    const availableModules = useMemo(
        () => selectedTopicObj?.modules || [],
        [selectedTopicObj]
    );

    const applyFilters = (
        nextSearch: string,
        nextSubject: string,
        nextSchedule: string,
        nextDate: string
    ) => {
        router.get(
            route('learning-materials.index'),
            {
                tab: 'lkpd',
                lkpd_search: nextSearch || undefined,
                lkpd_subject_id: nextSubject || undefined,
                lkpd_schedule_id: nextSchedule || undefined,
                lkpd_date: nextDate || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openCreateModal = () => {
        setEditingLkpd(null);
        form.clearErrors();
        form.setData({
            _method: 'POST',
            subject_id: lkpdSubjects[0]?.id || '',
            subject_topic_id: '',
            subject_topic_module_id: '',
            teaching_schedule_id: '',
            lesson_date: '',
            title: '',
            description: '',
            file: null,
        });
        setShowModal(true);
    };

    const openEditModal = (item: LearningLkpdItem) => {
        setEditingLkpd(item);
        form.clearErrors();
        form.setData({
            _method: 'PUT',
            subject_id: item.subject_id,
            subject_topic_id: item.subject_topic_id || '',
            subject_topic_module_id: item.subject_topic_module_id || '',
            teaching_schedule_id: item.teaching_schedule_id || '',
            lesson_date: item.lesson_date || '',
            title: item.title,
            description: item.description || '',
            file: null,
        });
        setShowModal(true);
    };

    const handleScheduleSelect = (val: string) => {
        const matched = teacherSchedules.find((s) => String(s.id) === val);
        if (matched && String(matched.subject_id) !== String(form.data.subject_id)) {
            form.setData((prev) => ({
                ...prev,
                teaching_schedule_id: val,
                subject_id: matched.subject_id,
                subject_topic_id: '',
                subject_topic_module_id: '',
            }));
        } else {
            form.setData('teaching_schedule_id', val);
        }
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        const url = editingLkpd
            ? route('learning-materials.lkpd.update', editingLkpd.id)
            : route('learning-materials.lkpd.store');

        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setShowModal(false);
                setEditingLkpd(null);
                form.reset();
            },
        });
    };

    const confirmDelete = () => {
        if (!deletingLkpd) return;
        router.delete(route('learning-materials.lkpd.destroy', deletingLkpd.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingLkpd(null),
        });
    };

    return (
        <div className="space-y-4">
            {/* Header & Tombol Upload LKPD */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <span>📝</span>
                        LKPD Guru (Lembar Kerja Peserta Didik)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Unggah LKPD berdasarkan mata pelajaran, materi, modul, dan jadwal mengajar agar siap dicetak sebelum pelajaran dimulai.
                    </p>
                </div>

                {canManage && (
                    <PrimaryButton type="button" onClick={openCreateModal} className="shrink-0">
                        + Upload LKPD
                    </PrimaryButton>
                )}
            </div>

            {/* Filter Toolbar */}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    applyFilters(search, subjectId, scheduleId, lessonDate);
                }}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
                <div>
                    <InputLabel value="Cari Judul / File" />
                    <TextInput
                        type="text"
                        className="mt-1 block w-full text-xs"
                        placeholder="Cari judul LKPD..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div>
                    <InputLabel value="Mata Pelajaran" />
                    <select
                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                        value={subjectId}
                        onChange={(e) => {
                            const val = e.target.value;
                            setSubjectId(val);
                            applyFilters(search, val, scheduleId, lessonDate);
                        }}
                    >
                        <option value="">Semua Mata Pelajaran</option>
                        {lkpdSubjects.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <InputLabel value="Jadwal Mengajar" />
                    <select
                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                        value={scheduleId}
                        onChange={(e) => {
                            const val = e.target.value;
                            setScheduleId(val);
                            applyFilters(search, subjectId, val, lessonDate);
                        }}
                    >
                        <option value="">Semua Jadwal</option>
                        {teacherSchedules.map((sch) => (
                            <option key={sch.id} value={sch.id}>
                                {formatScheduleLabel(sch)}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <InputLabel value="Tanggal Pelajaran" />
                    <TextInput
                        type="date"
                        className="mt-1 block w-full text-xs"
                        value={lessonDate}
                        onChange={(e) => {
                            const val = e.target.value;
                            setLessonDate(val);
                            applyFilters(search, subjectId, scheduleId, val);
                        }}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <PrimaryButton type="submit" className="text-xs">
                        Filter
                    </PrimaryButton>
                    {(search || subjectId || scheduleId || lessonDate) && (
                        <SecondaryButton
                            type="button"
                            onClick={() => {
                                setSearch('');
                                setSubjectId('');
                                setScheduleId('');
                                setLessonDate('');
                                applyFilters('', '', '', '');
                            }}
                            className="text-xs"
                        >
                            Reset
                        </SecondaryButton>
                    )}
                </div>
            </form>

            {/* Daftar LKPD */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                {lkpds.data.length === 0 ? (
                    <div className="p-10 text-center">
                        <div className="text-3xl mb-2">📄</div>
                        <p className="text-sm font-semibold text-slate-700">
                            Belum ada LKPD yang diunggah
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            Klik tombol <strong>+ Upload LKPD</strong> untuk menyiapkan lembar kerja berdasarkan mata pelajaran, materi, modul, dan jadwal Anda.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-xs">
                            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                                <tr>
                                    <th className="px-4 py-3 text-left">Judul &amp; File LKPD</th>
                                    <th className="px-4 py-3 text-left">Mapel / Materi / Modul</th>
                                    <th className="px-4 py-3 text-left">Jadwal &amp; Tanggal</th>
                                    <th className="px-4 py-3 text-left">Status Cetak</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {lkpds.data.map((item) => {
                                    const ext = (item.file_name.split('.').pop() || 'FILE').toUpperCase();
                                    return (
                                        <tr key={item.id} className="hover:bg-slate-50/70 transition">
                                            <td className="px-4 py-3.5 align-top">
                                                <div className="font-bold text-slate-900 text-sm">
                                                    {item.title}
                                                </div>
                                                {item.description && (
                                                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                                                        {item.description}
                                                    </p>
                                                )}
                                                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                                    <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                                                        {ext}
                                                    </span>
                                                    <span className="text-[11px] text-slate-500 truncate max-w-[200px]">
                                                        {item.file_name}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400">
                                                        ({formatFileSize(item.file_size)})
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3.5 align-top space-y-1">
                                                <div className="font-semibold text-slate-800">
                                                    {item.subject?.name || '-'}
                                                </div>
                                                {item.topic && (
                                                    <div className="text-[11px] text-slate-600">
                                                        Materi: <span className="font-medium">{item.topic.name}</span>
                                                    </div>
                                                )}
                                                {item.module && (
                                                    <div className="text-[11px] text-indigo-600 font-medium">
                                                        Modul: {item.module.name}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-4 py-3.5 align-top space-y-1">
                                                {item.schedule ? (
                                                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-50 text-sky-800 font-medium text-[11px]">
                                                        {formatScheduleLabel(item.schedule)}
                                                    </div>
                                                ) : (
                                                    <span className="text-slate-400">Semua jadwal</span>
                                                )}
                                                {item.lesson_date && (
                                                    <div className="text-[11px] text-slate-600 font-medium">
                                                        Tgl: {item.lesson_date}
                                                    </div>
                                                )}
                                                {item.employee && (
                                                    <div className="text-[10px] text-slate-400">
                                                        Guru: {item.employee.name}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-4 py-3.5 align-top">
                                                {item.print_count > 0 ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                                                        ✓ Dicetak {item.print_count}x
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-semibold text-[11px]">
                                                        Siap Cetak
                                                    </span>
                                                )}
                                            </td>

                                            <td className="px-4 py-3.5 align-top text-right">
                                                <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewingLkpd(item)}
                                                        className="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-semibold text-[11px] transition inline-flex items-center gap-1"
                                                    >
                                                        <span>👁️</span>
                                                        <span>Preview</span>
                                                    </button>
                                                    <a
                                                        href={route('learning-materials.lkpd.print', item.id)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px] transition inline-flex items-center gap-1"
                                                    >
                                                        <span>🖨️</span>
                                                        <span>Print</span>
                                                    </a>
                                                    <a
                                                        href={route('learning-materials.lkpd.download', item.id)}
                                                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition"
                                                    >
                                                        Unduh
                                                    </a>
                                                    {canManage && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditModal(item)}
                                                                className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold text-[11px] transition"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setDeletingLkpd(item)}
                                                                className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-[11px] transition"
                                                            >
                                                                Hapus
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {lkpds.links && lkpds.links.length > 3 && (
                    <div className="px-4 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500">
                            Menampilkan {lkpds.from || 0} - {lkpds.to || 0} dari {lkpds.total} LKPD
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {lkpds.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={!link.url || link.active}
                                    onClick={() => link.url && router.visit(link.url, { preserveScroll: true })}
                                    className={`px-2.5 py-1 rounded-lg border text-xs ${
                                        link.active
                                            ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                                            : link.url
                                            ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                            : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                                    }`}
                                >
                                    {link.label.replace('&laquo;', '«').replace('&raquo;', '»')}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Upload / Edit LKPD */}
            <Modal show={showModal} onClose={() => setShowModal(false)} maxWidth="2xl">
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-base font-bold text-slate-900">
                            {editingLkpd ? 'Perbarui LKPD Guru' : 'Upload LKPD Baru'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Tautkan LKPD dengan jadwal, mata pelajaran, materi, dan modul agar mudah dicetak sebelum kelas dimulai.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="lkpd_schedule" value="Jadwal Mengajar (Opsional)" />
                            <select
                                id="lkpd_schedule"
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                value={form.data.teaching_schedule_id}
                                onChange={(e) => handleScheduleSelect(e.target.value)}
                            >
                                <option value="">-- Pilih Jadwal --</option>
                                {teacherSchedules.map((sch) => (
                                    <option key={sch.id} value={sch.id}>
                                        {formatScheduleLabel(sch)}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.teaching_schedule_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="lkpd_lesson_date" value="Tanggal Pelajaran (Opsional)" />
                            <TextInput
                                id="lkpd_lesson_date"
                                type="date"
                                className="mt-1 block w-full text-xs"
                                value={form.data.lesson_date}
                                onChange={(e) => form.setData('lesson_date', e.target.value)}
                            />
                            <InputError message={form.errors.lesson_date} className="mt-1" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <InputLabel htmlFor="lkpd_subject" value="Mata Pelajaran *" />
                            <select
                                id="lkpd_subject"
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                value={form.data.subject_id}
                                onChange={(e) =>
                                    form.setData((prev) => ({
                                        ...prev,
                                        subject_id: e.target.value,
                                        subject_topic_id: '',
                                        subject_topic_module_id: '',
                                    }))
                                }
                                required
                            >
                                <option value="">-- Pilih Mapel --</option>
                                {lkpdSubjects.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.subject_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="lkpd_topic" value="Materi / Topik" />
                            <select
                                id="lkpd_topic"
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                value={form.data.subject_topic_id}
                                onChange={(e) =>
                                    form.setData((prev) => ({
                                        ...prev,
                                        subject_topic_id: e.target.value,
                                        subject_topic_module_id: '',
                                    }))
                                }
                                disabled={availableTopics.length === 0}
                            >
                                <option value="">
                                    {availableTopics.length === 0 ? 'Belum ada materi' : '-- Pilih Materi --'}
                                </option>
                                {availableTopics.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.subject_topic_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="lkpd_module" value="Modul" />
                            <select
                                id="lkpd_module"
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                value={form.data.subject_topic_module_id}
                                onChange={(e) => form.setData('subject_topic_module_id', e.target.value)}
                                disabled={availableModules.length === 0}
                            >
                                <option value="">
                                    {availableModules.length === 0 ? 'Belum ada modul' : '-- Pilih Modul --'}
                                </option>
                                {availableModules.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.subject_topic_module_id} className="mt-1" />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="lkpd_title" value="Judul LKPD *" />
                        <TextInput
                            id="lkpd_title"
                            type="text"
                            className="mt-1 block w-full text-xs"
                            placeholder="Contoh: LKPD Pertemuan 3 - Pecahan Senilai"
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            required
                        />
                        <InputError message={form.errors.title} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="lkpd_desc" value="Catatan / Instruksi Persiapan Cetak" />
                        <textarea
                            id="lkpd_desc"
                            rows={2}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            placeholder="Contoh: Cetak 20 rangkap sebelum jam ke-1, siapkan gunting/lem."
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                        />
                        <InputError message={form.errors.description} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="lkpd_file"
                            value={editingLkpd ? 'Ganti File LKPD (Opsional)' : 'Upload File LKPD *'}
                        />
                        <input
                            id="lkpd_file"
                            type="file"
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
                            onChange={(e) => form.setData('file', e.target.files?.[0] || null)}
                            className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                            required={!editingLkpd}
                        />
                        {editingLkpd && (
                            <p className="text-[11px] text-slate-500 mt-1">
                                File saat ini: <strong>{editingLkpd.file_name}</strong>
                            </p>
                        )}
                        <p className="text-[11px] text-slate-400 mt-1">
                            Format: PDF, DOCX, XLS/XLSX (bisa langsung preview), DOC, PNG, JPG, WEBP. Maks. 15 MB.
                        </p>
                        <InputError message={form.errors.file} className="mt-1" />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                        <SecondaryButton type="button" onClick={() => setShowModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan...' : editingLkpd ? 'Simpan Perubahan' : 'Upload LKPD'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Konfirmasi Hapus */}
            <Modal show={!!deletingLkpd} onClose={() => setDeletingLkpd(null)} maxWidth="md">
                <div className="p-6 space-y-4">
                    <h3 className="text-base font-bold text-slate-900">Hapus LKPD?</h3>
                    <p className="text-xs text-slate-600">
                        Apakah Anda yakin ingin menghapus LKPD <strong>"{deletingLkpd?.title}"</strong>? File lampiran juga akan dihapus dari server.
                    </p>
                    <div className="flex items-center justify-end gap-2">
                        <SecondaryButton type="button" onClick={() => setDeletingLkpd(null)}>
                            Batal
                        </SecondaryButton>
                        <DangerButton type="button" onClick={confirmDelete}>
                            Ya, Hapus
                        </DangerButton>
                    </div>
                </div>
            </Modal>

            {/* Modal Preview Dokumen LKPD */}
            <Modal show={!!previewingLkpd} onClose={() => setPreviewingLkpd(null)} maxWidth="4xl">
                {previewingLkpd && (() => {
                    const ext = (previewingLkpd.file_name.split('.').pop() || '').toLowerCase();
                    const isPdf = ext === 'pdf' || (previewingLkpd.file_mime || '').includes('pdf');
                    const isImage = ['png', 'jpg', 'jpeg', 'webp'].includes(ext) || (previewingLkpd.file_mime || '').startsWith('image/');
                    const previewUrl = route('learning-materials.lkpd.preview', previewingLkpd.id);
                    const downloadUrl = route('learning-materials.lkpd.download', previewingLkpd.id);
                    const printUrl = route('learning-materials.lkpd.print', previewingLkpd.id);

                    return (
                        <div className="p-5 sm:p-6 space-y-4">
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                                <div className="min-w-0">
                                    <h3 className="text-base font-bold text-slate-900 truncate">
                                        {previewingLkpd.title}
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {previewingLkpd.subject?.name || '-'}
                                        {previewingLkpd.topic ? ` • ${previewingLkpd.topic.name}` : ''}
                                        {previewingLkpd.module ? ` • ${previewingLkpd.module.name}` : ''}
                                        {' '}({previewingLkpd.file_name}, {formatFileSize(previewingLkpd.file_size)})
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setPreviewingLkpd(null)}
                                    className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                                    aria-label="Tutup preview"
                                >
                                    ✕
                                </button>
                            </div>

                            <LkpdDocumentPreview
                                title={previewingLkpd.title}
                                fileName={previewingLkpd.file_name}
                                fileMime={previewingLkpd.file_mime}
                                previewUrl={previewUrl}
                                downloadUrl={downloadUrl}
                            />

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                                <SecondaryButton type="button" onClick={() => setPreviewingLkpd(null)}>
                                    Tutup
                                </SecondaryButton>
                                <div className="flex flex-wrap items-center gap-2">
                                    {(isPdf || isImage) && (
                                        <a
                                            href={previewUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                                        >
                                            ↗️ Buka Tab Baru
                                        </a>
                                    )}
                                    <a
                                        href={downloadUrl}
                                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
                                    >
                                        ⬇️ Unduh
                                    </a>
                                    <a
                                        href={printUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
                                    >
                                        🖨️ Print LKPD
                                    </a>
                                </div>
                            </div>
                        </div>
                    );
                })()}
            </Modal>
        </div>
    );
}

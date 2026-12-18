import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { ScheduleWeekOption, SubjectTopicOption, TeachingScheduleItem } from '@/types';
import { router, useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect, useMemo, useState } from 'react';

interface Props {
    show: boolean;
    schedule: TeachingScheduleItem | null;
    weekOptions: ScheduleWeekOption[];
    subjectTopics: SubjectTopicOption[];
    onClose: () => void;
}

export default function WeeklyTopicModal({
    show,
    schedule,
    weekOptions,
    subjectTopics,
    onClose,
}: Props) {
    const defaultWeek = weekOptions[0]?.week_start_date || '';
    const [selectedWeekStart, setSelectedWeekStart] = useState<string>(defaultWeek);
    const [autoFilling, setAutoFilling] = useState(false);

    const form = useForm({
        teaching_schedule_id: 0,
        week_start_date: defaultWeek,
        subject_topic_id: '' as number | '',
        topic: '',
        notes: '',
    });

    const syncFormWithWeek = (targetSchedule: TeachingScheduleItem, weekStart: string) => {
        const existing = targetSchedule.weekly_topics?.find(
            (wt) => wt.week_start_date.substring(0, 10) === weekStart
        );
        form.clearErrors();
        form.setData({
            teaching_schedule_id: targetSchedule.id,
            week_start_date: weekStart,
            subject_topic_id: existing?.subject_topic_id || '',
            topic: existing?.topic || targetSchedule.topic || '',
            notes: existing?.notes || '',
        });
    };

    useEffect(() => {
        if (show && schedule) {
            const initialWeek = weekOptions[0]?.week_start_date || '';
            setSelectedWeekStart(initialWeek);
            syncFormWithWeek(schedule, initialWeek);
        }
    }, [show, schedule]);

    const availableTopics = useMemo(() => {
        if (!schedule) return [];
        const gradeLevelId = schedule.school_class?.grade_level_id;
        return subjectTopics.filter(
            (t) =>
                t.subject_id === schedule.subject_id &&
                (!t.grade_level_id || !gradeLevelId || t.grade_level_id === gradeLevelId)
        );
    }, [schedule, subjectTopics]);

    const existingForWeek = useMemo(() => {
        if (!schedule || !selectedWeekStart) return undefined;
        return schedule.weekly_topics?.find(
            (wt) => wt.week_start_date.substring(0, 10) === selectedWeekStart
        );
    }, [schedule, selectedWeekStart]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('schedule-weekly-topics.upsert'), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    const handleAutoFill = () => {
        if (!schedule || !selectedWeekStart) return;
        setAutoFilling(true);
        router.post(
            route('schedule-weekly-topics.auto-fill'),
            {
                teaching_schedule_id: schedule.id,
                week_start_date: selectedWeekStart,
                weeks_count: 4,
                overwrite: false,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setAutoFilling(false);
                    onClose();
                },
            }
        );
    };

    const handleDeleteWeekTopic = () => {
        if (!existingForWeek) return;
        router.delete(route('schedule-weekly-topics.destroy', existingForWeek.id), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                        Atur Topik Pembelajaran Mingguan
                    </h3>
                    {schedule && (
                        <p className="text-xs text-slate-500 mt-0.5">
                            <span className="font-semibold text-slate-700">{schedule.subject?.name || 'Mapel'}</span>
                            {' • '}Kelas {schedule.school_class?.name || '-'}
                            {schedule.employee?.name ? ` • Guru: ${schedule.employee.name}` : ''}
                            {' • '}{schedule.day_of_week} ({schedule.start_time.substring(0, 5)} - {schedule.end_time.substring(0, 5)})
                        </p>
                    )}
                </div>

                {/* Pemilih Minggu */}
                {weekOptions.length > 0 && (
                    <div>
                        <InputLabel value="Pilih Minggu *" className="text-xs mb-1.5" />
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {weekOptions.map((w) => {
                                const hasOverride = Boolean(
                                    schedule?.weekly_topics?.some(
                                        (wt) => wt.week_start_date.substring(0, 10) === w.week_start_date
                                    )
                                );
                                const isActive = selectedWeekStart === w.week_start_date;
                                return (
                                    <button
                                        key={w.week_start_date}
                                        type="button"
                                        onClick={() => {
                                            setSelectedWeekStart(w.week_start_date);
                                            if (schedule) {
                                                syncFormWithWeek(schedule, w.week_start_date);
                                            }
                                        }}
                                        className={`rounded-xl border px-2.5 py-2 text-left transition ${
                                            isActive
                                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-1">
                                            <span className="text-[11px] font-bold">{w.label}</span>
                                            {hasOverride && (
                                                <span
                                                    className={`h-2 w-2 rounded-full ${
                                                        isActive ? 'bg-emerald-300' : 'bg-emerald-500'
                                                    }`}
                                                    title="Sudah ada topik khusus minggu ini"
                                                />
                                            )}
                                        </div>
                                        <div className={`text-[10px] mt-0.5 ${isActive ? 'text-indigo-100' : 'text-slate-500'}`}>
                                            {w.range_label}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {availableTopics.length > 0 && (
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <InputLabel htmlFor="wt_subject_topic_id" value="Pilih dari Materi Kurikulum (Opsional)" className="text-xs" />
                            <button
                                type="button"
                                disabled={autoFilling}
                                onClick={handleAutoFill}
                                className="text-[11px] font-semibold text-indigo-600 hover:underline disabled:opacity-50"
                            >
                                {autoFilling ? 'Mengisi...' : 'Isi Otomatis 4 Minggu dari Kurikulum'}
                            </button>
                        </div>
                        <select
                            id="wt_subject_topic_id"
                            value={form.data.subject_topic_id}
                            onChange={(e) => {
                                const id = e.target.value ? Number(e.target.value) : '';
                                const picked = availableTopics.find((t) => t.id === id);
                                form.setData((prev) => ({
                                    ...prev,
                                    subject_topic_id: id,
                                    topic: picked ? picked.name : prev.topic,
                                    notes: picked?.description && !prev.notes ? picked.description : prev.notes,
                                }));
                            }}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">-- Ketik topik manual atau pilih dari Kurikulum --</option>
                            {availableTopics.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.code ? `[${t.code}] ` : ''}{t.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <div>
                    <InputLabel htmlFor="wt_topic" value="Topik / Materi Pertemuan *" className="text-xs" />
                    <TextInput
                        id="wt_topic"
                        type="text"
                        className="mt-1 block w-full text-xs"
                        placeholder="Contoh: Persamaan Linear Dua Variabel"
                        value={form.data.topic}
                        onChange={(e) => form.setData('topic', e.target.value)}
                        required
                    />
                    <InputError message={form.errors.topic} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor="wt_notes" value="Catatan / Sub-Materi (Opsional)" className="text-xs" />
                    <textarea
                        id="wt_notes"
                        rows={2}
                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                        placeholder="Catatan persiapan, halaman buku, atau alat peraga..."
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                    />
                    <InputError message={form.errors.notes} className="mt-1" />
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <div>
                        {existingForWeek && (
                            <button
                                type="button"
                                onClick={handleDeleteWeekTopic}
                                className="text-xs font-semibold text-rose-600 hover:underline"
                            >
                                Reset Topik Minggu Ini
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <SecondaryButton type="button" onClick={onClose} className="text-xs">
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={form.processing} className="text-xs">
                            {form.processing ? 'Menyimpan...' : 'Simpan Topik'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </Modal>
    );
}

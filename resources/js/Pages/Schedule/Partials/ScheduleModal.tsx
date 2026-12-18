import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AcademicYear, Employee, RoomItem, SchoolClass, Subject, TeachingScheduleItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useMemo, useState } from 'react';
import { DEFAULT_JP_SETTINGS, generateJpTimeSlots, JpSettings, JpTimeSlot } from './jpSlotUtils';

interface Props {
    show: boolean;
    editingSchedule: TeachingScheduleItem | null;
    schedules?: TeachingScheduleItem[];
    classes: SchoolClass[];
    teachers: Employee[];
    subjects: Subject[];
    rooms?: RoomItem[];
    academicYears: AcademicYear[];
    defaultYearId: number;
    defaultClassId?: number | '';
    defaultDay?: string;
    jpSettings?: JpSettings;
    onClose: () => void;
}

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

function mergeContiguousSlots(selectedIds: string[], timeSlots: JpTimeSlot[]) {
    const ordered = timeSlots.filter((s) => selectedIds.includes(s.id));
    if (ordered.length === 0) return [];
    const blocks: Array<{ start_time: string; end_time: string }> = [];
    let currentStart = ordered[0].start;
    let currentEnd = ordered[0].end;
    let prevIdx = timeSlots.findIndex((s) => s.id === ordered[0].id);

    for (let i = 1; i < ordered.length; i++) {
        const idx = timeSlots.findIndex((s) => s.id === ordered[i].id);
        if (idx === prevIdx + 1) {
            currentEnd = ordered[i].end;
        } else {
            blocks.push({ start_time: currentStart, end_time: currentEnd });
            currentStart = ordered[i].start;
            currentEnd = ordered[i].end;
        }
        prevIdx = idx;
    }
    blocks.push({ start_time: currentStart, end_time: currentEnd });
    return blocks;
}

export default function ScheduleModal({
    show,
    editingSchedule,
    schedules = [],
    classes,
    teachers,
    subjects,
    rooms = [],
    academicYears,
    defaultYearId,
    defaultClassId,
    defaultDay,
    jpSettings = DEFAULT_JP_SETTINGS,
    onClose,
}: Props) {
    const timeSlots = useMemo(
        () => generateJpTimeSlots(jpSettings),
        [jpSettings?.jp_duration_minutes, jpSettings?.schedule_start_time, jpSettings?.schedule_slot_count]
    );
    const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([timeSlots[0]?.id || '07:00']);
    const [manualTimeMode, setManualTimeMode] = useState(false);

    const form = useForm({
        academic_year_id: defaultYearId,
        school_class_id: defaultClassId || classes[0]?.id || 0,
        subject_id: subjects[0]?.id || 0,
        employee_id: '' as number | '',
        day_of_week: (defaultDay || 'Senin') as typeof DAYS_OF_WEEK[number],
        start_time: timeSlots[0]?.start || '07:00',
        end_time: timeSlots[0]?.end || '07:45',
        time_slots: [{ start_time: timeSlots[0]?.start || '07:00', end_time: timeSlots[0]?.end || '07:45' }] as Array<{ start_time: string; end_time: string }>,
        room_id: (rooms[0]?.id || '') as number | '',
        room: rooms[0]?.name || '',
        topic: '',
        notes: '',
        is_active: true,
    });

    const getSubjectsForClass = (classId: number): Subject[] => {
        const cls = classes.find((c) => c.id === classId);
        if (!cls || cls.class_subjects === undefined) {
            return subjects;
        }
        const allowedIds = new Set(
            cls.class_subjects.filter((cs) => cs.is_active !== false).map((cs) => cs.subject_id)
        );
        return subjects.filter((s) => allowedIds.has(s.id));
    };

    const classSubjects = useMemo(
        () => getSubjectsForClass(Number(form.data.school_class_id)),
        [classes, subjects, form.data.school_class_id]
    );

    const classSchedulesOnDay = useMemo(() => {
        return schedules.filter(
            (s) =>
                s.is_active !== false &&
                Number(s.school_class_id) === Number(form.data.school_class_id) &&
                s.day_of_week === form.data.day_of_week &&
                Number(s.academic_year_id) === Number(form.data.academic_year_id) &&
                (!editingSchedule || s.id !== editingSchedule.id)
        );
    }, [schedules, form.data.school_class_id, form.data.day_of_week, form.data.academic_year_id, editingSchedule]);

    const getOccupyingSchedule = (slot: JpTimeSlot): TeachingScheduleItem | undefined => {
        return classSchedulesOnDay.find(
            (s) => s.start_time.substring(0, 5) < slot.end && s.end_time.substring(0, 5) > slot.start
        );
    };

    const roomSchedulesOnDay = useMemo(() => {
        if (!form.data.room_id) return [];
        return schedules.filter(
            (s) =>
                s.is_active !== false &&
                Number(s.room_id) === Number(form.data.room_id) &&
                s.day_of_week === form.data.day_of_week &&
                Number(s.academic_year_id) === Number(form.data.academic_year_id) &&
                (!editingSchedule || s.id !== editingSchedule.id)
        );
    }, [schedules, form.data.room_id, form.data.day_of_week, form.data.academic_year_id, editingSchedule]);

    const getRoomOccupyingSchedule = (slot: JpTimeSlot): TeachingScheduleItem | undefined => {
        return roomSchedulesOnDay.find(
            (s) => s.start_time.substring(0, 5) < slot.end && s.end_time.substring(0, 5) > slot.start
        );
    };

    useEffect(() => {
        if (show) {
            form.clearErrors();
            setManualTimeMode(false);
            if (editingSchedule) {
                const start = editingSchedule.start_time.substring(0, 5);
                const end = editingSchedule.end_time.substring(0, 5);
                const matchedSlots = timeSlots.filter((s) => s.start >= start && s.end <= end).map((s) => s.id);
                const initialBlocks = mergeContiguousSlots(matchedSlots, timeSlots);
                setSelectedSlotIds(matchedSlots.length > 0 ? matchedSlots : []);
                form.setData({
                    academic_year_id: editingSchedule.academic_year_id,
                    school_class_id: editingSchedule.school_class_id,
                    subject_id: editingSchedule.subject_id,
                    employee_id: editingSchedule.employee_id || '',
                    day_of_week: editingSchedule.day_of_week as typeof DAYS_OF_WEEK[number],
                    start_time: start,
                    end_time: end,
                    time_slots: matchedSlots.length > 0 ? initialBlocks : [],
                    room_id: editingSchedule.room_id || '',
                    room: editingSchedule.room || '',
                    topic: editingSchedule.topic || '',
                    notes: editingSchedule.notes || '',
                    is_active: Boolean(editingSchedule.is_active),
                });
            } else {
                const initialClassId = Number(defaultClassId || classes[0]?.id || 0);
                const initialSubjects = getSubjectsForClass(initialClassId);
                const defaultSubjectId = initialSubjects[0]?.id || 0;
                const defaultEligibleTeachers = defaultSubjectId
                    ? teachers.filter((t) => (t.subjects || []).some((s) => s.id === defaultSubjectId))
                    : teachers;
                const initialDay = (defaultDay || 'Senin') as typeof DAYS_OF_WEEK[number];
                const initialOccupied = schedules.filter(
                    (s) =>
                        s.is_active !== false &&
                        Number(s.school_class_id) === initialClassId &&
                        s.day_of_week === initialDay &&
                        Number(s.academic_year_id) === Number(defaultYearId)
                );
                const firstFreeSlot =
                    timeSlots.find(
                        (slot) =>
                            !initialOccupied.some(
                                (s) =>
                                    s.start_time.substring(0, 5) < slot.end &&
                                    s.end_time.substring(0, 5) > slot.start
                            )
                    ) || timeSlots[0];
                setSelectedSlotIds(firstFreeSlot ? [firstFreeSlot.id] : []);
                form.setData({
                    academic_year_id: defaultYearId,
                    school_class_id: initialClassId,
                    subject_id: defaultSubjectId,
                    employee_id: defaultEligibleTeachers[0]?.id || '',
                    day_of_week: initialDay,
                    start_time: firstFreeSlot?.start || '07:00',
                    end_time: firstFreeSlot?.end || '07:45',
                    time_slots: firstFreeSlot ? [{ start_time: firstFreeSlot.start, end_time: firstFreeSlot.end }] : [],
                    room_id: '',
                    room: '',
                    topic: '',
                    notes: '',
                    is_active: true,
                });
            }
        }
    }, [show, editingSchedule, timeSlots]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!manualTimeMode && selectedSlotIds.length === 0) {
            form.setError('time_slots', 'Pilih minimal 1 slot jam belajar.');
            return;
        }
        if (editingSchedule) {
            form.put(route('schedules.update', editingSchedule.id), {
                onSuccess: () => {
                    onClose();
                },
            });
        } else {
            form.post(route('schedules.store'), {
                onSuccess: () => {
                    onClose();
                    form.reset();
                },
            });
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                        {editingSchedule ? 'Perbarui Jadwal Mengajar KBM' : 'Tambah Jadwal Mengajar KBM Baru'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Tentukan rombel kelas, guru pengampu, mata pelajaran, serta alokasi hari & jam belajar.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Tahun Ajaran */}
                    <div>
                        <InputLabel htmlFor="academic_year_id" value="Tahun Ajaran *" className="text-xs" />
                        <select
                            id="academic_year_id"
                            value={form.data.academic_year_id}
                            onChange={(e) => form.setData('academic_year_id', Number(e.target.value))}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                            required
                        >
                            {academicYears.map((ay) => (
                                <option key={ay.id} value={ay.id}>
                                    {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.academic_year_id} className="mt-1" />
                    </div>

                    {/* Kelas Rombel */}
                    <div>
                        <InputLabel htmlFor="school_class_id" value="Rombongan Belajar (Kelas) *" className="text-xs" />
                        <select
                            id="school_class_id"
                            value={form.data.school_class_id}
                            onChange={(e) => {
                                const nextClassId = Number(e.target.value);
                                const nextClassSubjects = getSubjectsForClass(nextClassId);
                                const keepSubject = nextClassSubjects.some(
                                    (s) => s.id === Number(form.data.subject_id)
                                );
                                const nextSubjectId = keepSubject
                                    ? Number(form.data.subject_id)
                                    : nextClassSubjects[0]?.id || 0;
                                const nextEligible = nextSubjectId
                                    ? teachers.filter((t) =>
                                          (t.subjects || []).some((s) => s.id === nextSubjectId)
                                      )
                                    : teachers;
                                const keepTeacher = nextEligible.some(
                                    (t) => t.id === Number(form.data.employee_id)
                                );

                                form.setData((prev) => ({
                                    ...prev,
                                    school_class_id: nextClassId,
                                    subject_id: nextSubjectId,
                                    employee_id: keepTeacher
                                        ? prev.employee_id
                                        : nextEligible[0]?.id || '',
                                }));
                            }}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-bold"
                            required
                        >
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                    {cls.name} {cls.grade_level ? `(Tingkat ${cls.grade_level.name})` : ''}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.school_class_id} className="mt-1" />
                    </div>

                    {/* Mata Pelajaran */}
                    <div>
                        <InputLabel htmlFor="subject_id" value="Mata Pelajaran *" className="text-xs" />
                        <select
                            id="subject_id"
                            value={form.data.subject_id}
                            onChange={(e) => {
                                const nextSubjectId = Number(e.target.value);
                                const nextEligible = nextSubjectId
                                    ? teachers.filter((t) => (t.subjects || []).some((s) => s.id === nextSubjectId))
                                    : teachers;
                                const keepCurrent = nextEligible.some((t) => t.id === Number(form.data.employee_id));
                                form.setData((prev) => ({
                                    ...prev,
                                    subject_id: nextSubjectId,
                                    employee_id: keepCurrent ? prev.employee_id : (nextEligible[0]?.id || ''),
                                }));
                            }}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-bold"
                            required
                        >
                            {classSubjects.length === 0 ? (
                                <option value={0}>
                                    Belum ada mata pelajaran diatur untuk kelas ini
                                </option>
                            ) : (
                                classSubjects.map((sub) => (
                                    <option key={sub.id} value={sub.id}>
                                        [{sub.code}] {sub.name}
                                    </option>
                                ))
                            )}
                            {editingSchedule &&
                                editingSchedule.subject_id &&
                                !classSubjects.some((sub) => sub.id === editingSchedule.subject_id) &&
                                subjects
                                    .filter((sub) => sub.id === editingSchedule.subject_id)
                                    .map((sub) => (
                                        <option key={sub.id} value={sub.id}>
                                            [{sub.code}] {sub.name}
                                        </option>
                                    ))}
                        </select>
                        <InputError message={form.errors.subject_id} className="mt-1" />
                    </div>

                    {/* Guru Pengampu */}
                    <div>
                        <InputLabel htmlFor="employee_id" value="Guru Pengampu (Opsional)" className="text-xs" />
                        {(() => {
                            const eligibleTeachers = form.data.subject_id
                                ? teachers.filter((t) => (t.subjects || []).some((s) => s.id === Number(form.data.subject_id)))
                                : teachers;
                            return (
                                <>
                                    <select
                                        id="employee_id"
                                        value={form.data.employee_id || ''}
                                        onChange={(e) =>
                                            form.setData('employee_id', e.target.value ? Number(e.target.value) : '')
                                        }
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-bold"
                                    >
                                        <option value="">-- Belum ditentukan (Opsional) --</option>
                                        {eligibleTeachers.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name} {t.nip ? `(${t.nip})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    {eligibleTeachers.length === 0 && (
                                        <p className="mt-1 text-[11px] text-amber-700">
                                            Belum ada guru yang dipetakan untuk mata pelajaran ini. Jadwal tetap bisa disimpan tanpa guru, atau atur di Kurikulum → 6. Kompetensi Guru.
                                        </p>
                                    )}
                                </>
                            );
                        })()}
                        <InputError message={form.errors.employee_id} className="mt-1" />
                    </div>

                    {/* Hari */}
                    <div>
                        <InputLabel htmlFor="day_of_week" value="Hari Belajar *" className="text-xs" />
                        <select
                            id="day_of_week"
                            value={form.data.day_of_week}
                            onChange={(e) =>
                                form.setData('day_of_week', e.target.value as typeof DAYS_OF_WEEK[number])
                            }
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-bold"
                            required
                        >
                            {DAYS_OF_WEEK.map((day) => (
                                <option key={day} value={day}>
                                    {day}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.day_of_week} className="mt-1" />
                    </div>

                    {/* Ruangan */}
                    <div>
                        <InputLabel htmlFor="room_id" value="Ruang / Laboratorium (Opsional)" className="text-xs" />
                        <select
                            id="room_id"
                            value={form.data.room_id}
                            onChange={(e) => {
                                const selected = rooms.find((r) => r.id === Number(e.target.value));
                                form.setData({
                                    ...form.data,
                                    room_id: e.target.value ? Number(e.target.value) : '',
                                    room: selected ? selected.name : '',
                                });
                            }}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">-- Belum ditentukan (Opsional) --</option>
                            {rooms.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name} ({r.type.toUpperCase()})
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.room_id} className="mt-1" />
                    </div>

                    {/* Pilihan Jam Belajar (Multi-Opsi) */}
                    <div className="sm:col-span-2">
                        <div className="flex items-center justify-between mb-1.5">
                            <InputLabel value={`Jam Pelajaran (${jpSettings.jp_duration_minutes} menit/JP) *`} className="text-xs" />
                            <button
                                type="button"
                                onClick={() => setManualTimeMode(!manualTimeMode)}
                                className="text-[11px] font-semibold text-indigo-600 hover:underline"
                            >
                                {manualTimeMode ? 'Gunakan Pilihan Slot Jam' : 'Atur Jam Manual'}
                            </button>
                        </div>

                        {!manualTimeMode ? (
                            <div className="space-y-2">
                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1">
                                    {timeSlots.map((slot) => {
                                        const isSelected = selectedSlotIds.includes(slot.id);
                                        const occupying = getOccupyingSchedule(slot);
                                        const roomOccupying = getRoomOccupyingSchedule(slot);
                                        const isClassOccupied = Boolean(occupying) && !isSelected;
                                        const isRoomOccupied = !isClassOccupied && Boolean(roomOccupying) && !isSelected;
                                        const isOccupied = isClassOccupied || isRoomOccupied;
                                        return (
                                            <button
                                                key={slot.id}
                                                type="button"
                                                disabled={isOccupied}
                                                title={
                                                    occupying
                                                        ? `Kelas sudah terisi: ${occupying.subject?.name || 'Mapel'} (${occupying.start_time.substring(0, 5)}-${occupying.end_time.substring(0, 5)})`
                                                        : roomOccupying
                                                        ? `Ruangan terpakai oleh Kelas ${roomOccupying.school_class?.name || '-'} (${roomOccupying.subject?.name || 'Mapel'}, ${roomOccupying.start_time.substring(0, 5)}-${roomOccupying.end_time.substring(0, 5)})`
                                                        : slot.label
                                                }
                                                onClick={() => {
                                                    if (isOccupied) return;
                                                    const next = isSelected
                                                        ? selectedSlotIds.filter((id) => id !== slot.id)
                                                        : [...selectedSlotIds, slot.id];
                                                    setSelectedSlotIds(next);
                                                    const blocks = mergeContiguousSlots(next, timeSlots);
                                                    form.setData((prev) => ({
                                                        ...prev,
                                                        start_time: blocks[0]?.start_time || '',
                                                        end_time: blocks[blocks.length - 1]?.end_time || '',
                                                        time_slots: blocks,
                                                    }));
                                                }}
                                                className={`rounded-xl border px-2.5 py-2 text-center transition ${
                                                    isSelected
                                                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                                                        : isClassOccupied
                                                        ? 'border-rose-200 bg-rose-50/90 text-rose-700 cursor-not-allowed opacity-85'
                                                        : isRoomOccupied
                                                        ? 'border-amber-200 bg-amber-50/90 text-amber-800 cursor-not-allowed opacity-90'
                                                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40'
                                                }`}
                                            >
                                                <div
                                                    className={`text-[10px] font-bold ${
                                                        isSelected
                                                            ? 'text-indigo-100'
                                                            : isClassOccupied
                                                            ? 'text-rose-600'
                                                            : isRoomOccupied
                                                            ? 'text-amber-700'
                                                            : 'text-indigo-600'
                                                    }`}
                                                >
                                                    {slot.shortLabel}{' '}
                                                    {isClassOccupied
                                                        ? '• Terisi'
                                                        : isRoomOccupied
                                                        ? '• Ruang Terpakai'
                                                        : ''}
                                                </div>
                                                <div className="text-xs font-mono font-semibold">{slot.label}</div>
                                                {isClassOccupied && occupying?.subject?.name && (
                                                    <div className="mt-0.5 truncate text-[9px] font-medium text-rose-600">
                                                        {occupying.subject.name}
                                                    </div>
                                                )}
                                                {isRoomOccupied && roomOccupying && (
                                                    <div className="mt-0.5 truncate text-[9px] font-medium text-amber-700">
                                                        {roomOccupying.school_class?.name
                                                            ? `Kls ${roomOccupying.school_class.name}`
                                                            : 'Terpakai'}{' '}
                                                        {roomOccupying.subject?.name
                                                            ? `• ${roomOccupying.subject.name}`
                                                            : ''}
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                                {(classSchedulesOnDay.length > 0 || roomSchedulesOnDay.length > 0) && (
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium">
                                        {classSchedulesOnDay.length > 0 && (
                                            <span className="text-rose-600">
                                                • Merah: sudah terisi di kelas &amp; hari ini
                                            </span>
                                        )}
                                        {roomSchedulesOnDay.length > 0 && (
                                            <span className="text-amber-700">
                                                • Kuning: ruangan terpilih sudah dipakai di hari &amp; jam ini
                                            </span>
                                        )}
                                    </div>
                                )}
                                {selectedSlotIds.length > 0 ? (
                                    <p className="text-[11px] text-emerald-700 font-medium">
                                        {selectedSlotIds.length} JP terpilih ({selectedSlotIds.length * jpSettings.jp_duration_minutes} menit):{' '}
                                        {mergeContiguousSlots(selectedSlotIds, timeSlots)
                                            .map((b) => `${b.start_time} - ${b.end_time}`)
                                            .join(', ')}
                                    </p>
                                ) : (
                                    <p className="text-[11px] text-rose-600">Pilih minimal 1 slot jam belajar.</p>
                                )}
                                <InputError message={form.errors.start_time || form.errors.end_time || form.errors.time_slots} className="mt-1" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="start_time" value="Jam Mulai *" className="text-xs" />
                                    <TextInput
                                        id="start_time"
                                        type="time"
                                        className="mt-1 block w-full text-xs font-mono"
                                        value={form.data.start_time}
                                        onChange={(e) =>
                                            form.setData((prev) => ({ ...prev, start_time: e.target.value, time_slots: [] }))
                                        }
                                        required
                                    />
                                    <InputError message={form.errors.start_time} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="end_time" value="Jam Selesai *" className="text-xs" />
                                    <TextInput
                                        id="end_time"
                                        type="time"
                                        className="mt-1 block w-full text-xs font-mono"
                                        value={form.data.end_time}
                                        onChange={(e) =>
                                            form.setData((prev) => ({ ...prev, end_time: e.target.value, time_slots: [] }))
                                        }
                                        required
                                    />
                                    <InputError message={form.errors.end_time} className="mt-1" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Topik / Silabus Bahasan */}
                <div>
                    <InputLabel htmlFor="topic" value="Topik Bahasan / Bab Materi (Opsional)" className="text-xs" />
                    <TextInput
                        id="topic"
                        type="text"
                        placeholder="Contoh: Pengenalan Aljabar Linear / Bab 3"
                        className="mt-1 block w-full text-xs"
                        value={form.data.topic}
                        onChange={(e) => form.setData('topic', e.target.value)}
                    />
                    <InputError message={form.errors.topic} className="mt-1" />
                </div>

                {/* Status Aktif */}
                <div className="flex items-center gap-2 pt-1">
                    <Checkbox
                        id="is_active"
                        checked={form.data.is_active}
                        onChange={(e) => form.setData('is_active', e.target.checked)}
                    />
                    <label htmlFor="is_active" className="text-xs text-slate-700 cursor-pointer select-none">
                        Jadwal aktif & dihitung dalam beban KBM mingguan
                    </label>
                </div>

                {/* Ringkasan Error Validasi / Bentrok */}
                {Object.keys(form.errors).length > 0 && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 space-y-0.5">
                        {Object.values(form.errors).map((err, idx) => (
                            <p key={idx} className="font-medium">
                                • {err}
                            </p>
                        ))}
                    </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={form.processing} className="text-xs">
                        {form.processing ? 'Menyimpan...' : 'Simpan Jadwal'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

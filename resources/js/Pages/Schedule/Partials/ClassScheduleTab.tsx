import PrimaryButton from '@/Components/PrimaryButton';
import { SchoolBranch, SchoolClass, TeachingScheduleItem } from '@/types';
import React, { useState } from 'react';

interface Props {
    classes: SchoolClass[];
    branches?: SchoolBranch[];
    selectedClassId: number | '';
    selectedDay: string;
    daysOfWeek: readonly string[];
    schedulesByDay: Record<string, TeachingScheduleItem[]>;
    currentClass: SchoolClass | null;
    onSelectClass: (id: number | '') => void;
    onSelectDay: (day: string) => void;
    onOpenAddModal: (classId?: number, day?: string) => void;
    onOpenEditModal: (schedule: TeachingScheduleItem) => void;
    onOpenDeleteModal: (schedule: TeachingScheduleItem) => void;
    onOpenHomeroomModal: (cls: SchoolClass) => void;
    onOpenWeeklyTopicModal?: (schedule: TeachingScheduleItem) => void;
    currentWeekStart?: string;
}

export default function ClassScheduleTab({
    classes,
    branches = [],
    selectedClassId,
    selectedDay,
    daysOfWeek,
    schedulesByDay,
    currentClass,
    onSelectClass,
    onSelectDay,
    onOpenAddModal,
    onOpenEditModal,
    onOpenDeleteModal,
    onOpenHomeroomModal,
    onOpenWeeklyTopicModal,
    currentWeekStart,
}: Props) {
    const [viewMode, setViewMode] = useState<'cards' | 'matrix'>('cards');

    return (
        <div className="space-y-5">
            {/* Filter & Selector Toolbar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Pilih Kelas:
                    </label>
                    <select
                        value={selectedClassId}
                        onChange={(e) => {
                            const newId = e.target.value ? Number(e.target.value) : '';
                            onSelectClass(newId);
                        }}
                        className="text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 font-bold py-1.5"
                    >
                        {classes.map((c) => (
                            <option key={c.id} value={c.id}>
                                {branches.length > 1 && c.branch ? `[${c.branch.code}] ` : ''}
                                {c.name} {c.grade_level ? `(Tingkat ${c.grade_level.name})` : ''}
                            </option>
                        ))}
                    </select>

                    <span className="text-slate-300">|</span>

                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Hari:
                    </label>
                    <select
                        value={selectedDay}
                        onChange={(e) => onSelectDay(e.target.value)}
                        className="text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 py-1.5 font-medium"
                    >
                        <option value="semua">Semua Hari (Senin - Sabtu)</option>
                        {daysOfWeek.map((day) => (
                            <option key={day} value={day}>
                                {day}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-3">
                    {/* View Mode Toggle */}
                    <div className="flex items-center rounded-xl bg-slate-100 p-1 text-xs">
                        <button
                            type="button"
                            onClick={() => setViewMode('cards')}
                            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                                viewMode === 'cards'
                                    ? 'bg-white text-indigo-700 shadow-2xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Kartu Harian
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('matrix')}
                            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                                viewMode === 'matrix'
                                    ? 'bg-white text-indigo-700 shadow-2xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Matriks Mingguan
                        </button>
                    </div>

                    {currentClass && (
                        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                            <span className="text-slate-400">Wali:</span>
                            <span className="font-semibold text-slate-900">
                                {currentClass.homeroom_teacher?.name || 'Belum Ditentukan'}
                            </span>
                            <button
                                type="button"
                                onClick={() => onOpenHomeroomModal(currentClass)}
                                className="text-indigo-600 hover:text-indigo-800 font-bold underline text-[11px]"
                            >
                                Ganti
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Class Info Header Card */}
            {currentClass && (
                <div className="bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/50 p-5 rounded-2xl border border-indigo-100/90 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-base shadow-xs">
                            {currentClass.name.substring(0, 3)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-bold text-slate-900">{currentClass.name}</h2>
                                {currentClass.branch && (
                                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                        {currentClass.branch.name} ({currentClass.branch.code})
                                    </span>
                                )}
                                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-100 text-indigo-700">
                                    Tingkat {currentClass.grade_level?.name || '-'}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Kapasitas: {currentClass.capacity} siswa &bull; Wali Kelas:{' '}
                                <strong className="text-slate-700">
                                    {currentClass.homeroom_teacher?.name || 'Belum Ditentukan'}
                                </strong>
                            </p>
                        </div>
                    </div>

                    <PrimaryButton
                        onClick={() => onOpenAddModal(currentClass.id)}
                        className="text-xs py-2 px-3.5 flex items-center gap-1.5 shadow-xs"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        <span>Tambah Jadwal di Kelas Ini</span>
                    </PrimaryButton>
                </div>
            )}

            {/* View Mode: Cards */}
            {viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {daysOfWeek
                        .filter((day) => selectedDay === 'semua' || selectedDay === day)
                        .map((day) => {
                            const dayItems = schedulesByDay[day] || [];
                            return (
                                <div
                                    key={day}
                                    className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col"
                                >
                                    {/* Day Header */}
                                    <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                                            <h3 className="font-bold text-slate-800 text-sm">{day}</h3>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
                                                {dayItems.length} Sesi
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => onOpenAddModal(currentClass?.id, day)}
                                                title={`Tambah jadwal di hari ${day}`}
                                                className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Sessions List */}
                                    <div className="p-3 divide-y divide-slate-100 flex-1">
                                        {dayItems.length === 0 ? (
                                            <div className="py-10 text-center text-slate-400 text-xs">
                                                Belum ada jadwal KBM pada hari {day}.
                                            </div>
                                        ) : (
                                            dayItems.map((item) => {
                                                const wt = currentWeekStart
                                                    ? item.weekly_topics?.find((w) => w.week_start_date.substring(0, 10) === currentWeekStart)
                                                    : undefined;
                                                const topicText = wt?.topic || item.topic;
                                                return (
                                                    <div
                                                        key={item.id}
                                                        className="py-3 first:pt-1 last:pb-1 group space-y-2"
                                                    >
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="min-w-0 flex-1 space-y-1">
                                                                <div className="flex flex-wrap items-center gap-1.5">
                                                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-100 font-mono">
                                                                        {item.start_time.substring(0, 5)} - {item.end_time.substring(0, 5)}
                                                                    </span>
                                                                    {item.room && (
                                                                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 truncate max-w-[140px]">
                                                                            📍 {item.room}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition leading-snug">
                                                                    {item.subject?.name}
                                                                </h4>
                                                                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                                    <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                                    </svg>
                                                                    <span className="truncate">{item.employee?.name || 'Guru Pengampu'}</span>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition shrink-0">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => onOpenEditModal(item)}
                                                                    className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100"
                                                                    title="Edit Jadwal"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                                    </svg>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => onOpenDeleteModal(item)}
                                                                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                                                    title="Hapus Jadwal"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {(topicText || onOpenWeeklyTopicModal) && (
                                                            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 border border-slate-200/70 px-2.5 py-1.5">
                                                                <p className={`text-[11px] truncate ${wt ? 'text-indigo-700 font-medium' : topicText ? 'text-slate-500 italic' : 'text-slate-400 italic'}`}>
                                                                    {topicText ? `${wt ? 'Topik Minggu Ini' : 'Topik'}: ${topicText}` : 'Topik minggu ini belum diatur'}
                                                                </p>
                                                                {onOpenWeeklyTopicModal && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => onOpenWeeklyTopicModal(item)}
                                                                        className="shrink-0 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                                                                    >
                                                                        {wt ? 'Ubah' : '+ Topik'}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                </div>
            ) : (
                /* View Mode: Matrix Timetable Grid */
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50/90 text-slate-700 font-bold uppercase text-[11px]">
                                    {daysOfWeek.map((day) => (
                                        <th key={day} className="py-3 px-3 min-w-[170px] border-r border-slate-200 last:border-r-0">
                                            <div className="flex items-center justify-between">
                                                <span>{day}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => onOpenAddModal(currentClass?.id, day)}
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                    title={`Tambah di ${day}`}
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="align-top divide-x divide-slate-200">
                                <tr>
                                    {daysOfWeek.map((day) => {
                                        const dayItems = schedulesByDay[day] || [];
                                        return (
                                            <td key={day} className="p-2 space-y-2.5 bg-slate-50/30">
                                                {dayItems.length === 0 ? (
                                                    <div className="py-8 text-center text-slate-400 text-[11px]">
                                                        Kosong
                                                    </div>
                                                ) : (
                                                    dayItems.map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className="rounded-xl border border-indigo-100 bg-white p-2.5 shadow-2xs hover:shadow-xs transition space-y-1"
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <span className="font-mono text-[10px] font-extrabold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                                                                    {item.start_time.substring(0, 5)} - {item.end_time.substring(0, 5)}
                                                                </span>
                                                                <div className="flex items-center gap-0.5">
                                                                    {onOpenWeeklyTopicModal && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => onOpenWeeklyTopicModal(item)}
                                                                            className="p-0.5 text-slate-400 hover:text-indigo-600"
                                                                            title="Atur Topik Mingguan"
                                                                        >
                                                                            📖
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => onOpenEditModal(item)}
                                                                        className="p-0.5 text-slate-400 hover:text-indigo-600"
                                                                        title="Edit"
                                                                    >
                                                                        ✏️
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => onOpenDeleteModal(item)}
                                                                        className="p-0.5 text-slate-400 hover:text-rose-600"
                                                                        title="Hapus"
                                                                    >
                                                                        🗑️
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <h5 className="font-bold text-slate-900 text-xs">
                                                                {item.subject?.name}
                                                            </h5>
                                                            <p className="text-[11px] text-slate-600 truncate">
                                                                👤 {item.employee?.name}
                                                            </p>
                                                            {item.room && (
                                                                <p className="text-[10px] text-slate-400">
                                                                    📍 {item.room}
                                                                </p>
                                                            )}
                                                        </div>
                                                    ))
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

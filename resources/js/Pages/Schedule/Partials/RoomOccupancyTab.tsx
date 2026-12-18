import { RoomItem, TeachingScheduleItem } from '@/types';
import React, { useMemo } from 'react';

interface Props {
    rooms?: RoomItem[];
    selectedRoomId: number | '';
    daysOfWeek: readonly string[];
    schedulesByDay: Record<string, TeachingScheduleItem[]>;
    activeRoom: RoomItem | null;
    roomOccupancy?: any;
    onSelectRoom: (id: number | '') => void;
    onOpenEditModal: (schedule: TeachingScheduleItem) => void;
    onOpenDeleteModal: (schedule: TeachingScheduleItem) => void;
}

export default function RoomOccupancyTab({
    rooms = [],
    selectedRoomId,
    daysOfWeek,
    schedulesByDay,
    activeRoom,
    onSelectRoom,
    onOpenEditModal,
    onOpenDeleteModal,
}: Props) {
    const totalWeeklySessions = useMemo(() => {
        let count = 0;
        daysOfWeek.forEach((day) => {
            count += (schedulesByDay[day] || []).length;
        });
        return count;
    }, [daysOfWeek, schedulesByDay]);

    return (
        <div className="space-y-5">
            {/* Toolbar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Pilih Ruangan / Fasilitas:
                    </label>
                    <select
                        value={selectedRoomId}
                        onChange={(e) => onSelectRoom(e.target.value ? Number(e.target.value) : '')}
                        className="text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 font-bold py-1.5"
                    >
                        {rooms.map((r) => (
                            <option key={r.id} value={r.id}>
                                {r.name} ({r.type.toUpperCase()}) - Kapasitas {r.capacity} Kursi
                            </option>
                        ))}
                    </select>
                </div>

                <div className="text-xs text-slate-500">
                    Total Pemakaian: <strong className="text-slate-900 font-bold">{totalWeeklySessions} Sesi / Pekan</strong>
                </div>
            </div>

            {/* Room Info Header */}
            {activeRoom && (
                <div className="bg-gradient-to-r from-sky-50/70 via-white to-indigo-50/50 p-5 rounded-2xl border border-sky-100 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center font-extrabold text-base shadow-xs">
                            📍
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-bold text-slate-900">{activeRoom.name}</h2>
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800 uppercase">
                                    {activeRoom.type}
                                </span>
                                {activeRoom.branch && (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                        {activeRoom.branch.name}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Kapasitas: <strong>{activeRoom.capacity} Orang</strong> &bull; Gedung:{' '}
                                {activeRoom.building || 'Utama'}
                            </p>
                        </div>
                    </div>

                    {/* Facilities badges */}
                    <div className="flex flex-wrap items-center gap-2">
                        {Array.isArray(activeRoom.facilities) &&
                            activeRoom.facilities.map((facility, idx) => (
                                <span
                                    key={idx}
                                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold shadow-2xs"
                                >
                                    ✨ {facility}
                                </span>
                            ))}
                    </div>
                </div>
            )}

            {/* Room Timetable Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {daysOfWeek.map((day) => {
                    const dayItems = schedulesByDay[day] || [];
                    return (
                        <div
                            key={day}
                            className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col"
                        >
                            <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                                    <h3 className="font-bold text-slate-800 text-sm">{day}</h3>
                                </div>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
                                    {dayItems.length} Sesi Terisi
                                </span>
                            </div>

                            <div className="p-3 divide-y divide-slate-100 flex-1">
                                {dayItems.length === 0 ? (
                                    <div className="py-10 text-center text-slate-400 text-xs">
                                        Ruangan kosong pada hari {day}.
                                    </div>
                                ) : (
                                    dayItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="py-3 first:pt-1 last:pb-1 group flex items-start justify-between gap-3"
                                        >
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-sky-50 text-sky-700 border border-sky-100 font-mono">
                                                        {item.start_time.substring(0, 5)} - {item.end_time.substring(0, 5)}
                                                    </span>
                                                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700">
                                                        Kelas {item.school_class?.name}
                                                    </span>
                                                </div>
                                                <h4 className="text-sm font-bold text-slate-900 group-hover:text-sky-600 transition">
                                                    {item.subject?.name}
                                                </h4>
                                                <p className="text-xs text-slate-500">
                                                    👤 Guru: {item.employee?.name}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => onOpenEditModal(item)}
                                                    className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-slate-50"
                                                    title="Edit Jadwal"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onOpenDeleteModal(item)}
                                                    className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                                    title="Hapus Jadwal"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

import InputLabel from '@/Components/InputLabel';
import { SchoolClass, Subject } from '@/types';
import React from 'react';

interface Props {
    classes: Array<SchoolClass & { grade_level?: { name: string }; homeroom_teacher?: { name: string } }>;
    subjects: Subject[];
    selectedClassId: number;
    selectedSubjectId: number | null;
    attendanceType: 'harian' | 'mapel';
    formattedDate: string;
    onNavigate: (params: {
        class_id?: number;
        subject_id?: number | null;
        attendance_type?: 'harian' | 'mapel';
    }) => void;
}

export default function AttendanceFilterBar({
    classes,
    subjects,
    selectedClassId,
    selectedSubjectId,
    attendanceType,
    formattedDate,
    onNavigate,
}: Props) {
    const activeClass = classes.find((c) => c.id === selectedClassId);

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
            {/* Top row: Mode Tabs & Current Date */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-3.5">
                <div className="inline-flex rounded-xl bg-gray-100 p-1 w-fit">
                    <button
                        type="button"
                        onClick={() => onNavigate({ attendance_type: 'harian' })}
                        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                            attendanceType === 'harian'
                                ? 'bg-white text-brand-primary shadow-xs'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <span>🏫</span> Presensi Harian Kelas (Wali Kelas)
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            onNavigate({
                                attendance_type: 'mapel',
                                subject_id: selectedSubjectId || subjects[0]?.id || null,
                            })
                        }
                        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                            attendanceType === 'mapel'
                                ? 'bg-white text-brand-primary shadow-xs'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <span>📚</span> Presensi Sesi Mata Pelajaran
                    </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Jadwal:</span>
                    <strong className="text-gray-900 font-semibold">{formattedDate}</strong>
                </div>
            </div>

            {/* Bottom row: Class & Subject Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-end">
                {/* Class Selector */}
                <div className={attendanceType === 'mapel' ? 'md:col-span-5' : 'md:col-span-7'}>
                    <InputLabel htmlFor="select_class" value="Pilih Kelas Rombel" className="text-xs font-semibold text-gray-700" />
                    <select
                        id="select_class"
                        value={selectedClassId}
                        onChange={(e) =>
                            onNavigate({ class_id: parseInt(e.target.value, 10) })
                        }
                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light font-semibold py-2"
                    >
                        {classes.map((cls) => (
                            <option key={cls.id} value={cls.id}>
                                {cls.name} {cls.grade_level ? `(${cls.grade_level.name})` : ''}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Subject Selector (If Mode is Mapel) */}
                {attendanceType === 'mapel' && (
                    <div className="md:col-span-4">
                        <InputLabel htmlFor="select_subject" value="Mata Pelajaran" className="text-xs font-semibold text-gray-700" />
                        <select
                            id="select_subject"
                            value={selectedSubjectId || ''}
                            onChange={(e) =>
                                onNavigate({
                                    subject_id: e.target.value ? parseInt(e.target.value, 10) : null,
                                })
                            }
                            className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light font-semibold py-2"
                        >
                            <option value="">-- Pilih Mata Pelajaran --</option>
                            {subjects.map((sub) => (
                                <option key={sub.id} value={sub.id}>
                                    [{sub.code}] {sub.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Active Class & Homeroom Info Pill */}
                {activeClass && (
                    <div className={attendanceType === 'mapel' ? 'md:col-span-3' : 'md:col-span-5'}>
                        <div className="rounded-xl bg-gray-50/80 p-2.5 border border-gray-200 text-[11px] text-gray-600 flex items-center justify-between">
                            <div>
                                <span className="text-gray-400 block text-[10px]">Wali Kelas</span>
                                <strong className="text-gray-900 font-semibold truncate block">
                                    {activeClass.homeroom_teacher?.name || 'Belum Ditetapkan'}
                                </strong>
                            </div>
                            <div className="text-right shrink-0 pl-2">
                                <span className="text-gray-400 block text-[10px]">Kapasitas</span>
                                <span className="font-bold text-gray-800">{activeClass.capacity} Kursi</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

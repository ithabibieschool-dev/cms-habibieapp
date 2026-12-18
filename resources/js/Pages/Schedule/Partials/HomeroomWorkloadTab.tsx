import TextInput from '@/Components/TextInput';
import { Employee, SchoolClass, TeacherWorkloadItem } from '@/types';
import React, { useMemo, useState } from 'react';

interface Props {
    teachers: Employee[];
    classes: SchoolClass[];
    workloadSummary: TeacherWorkloadItem[];
    targetJpPerWeek?: number;
    onOpenHomeroomModal: (cls: SchoolClass) => void;
    onOpenTeacherHomeroomModal?: (teacher: Employee) => void;
    onOpenSubjectsModal: (teacher: Employee) => void;
}

export default function HomeroomWorkloadTab({
    teachers,
    classes,
    workloadSummary,
    targetJpPerWeek = 24,
    onOpenHomeroomModal,
    onOpenTeacherHomeroomModal,
    onOpenSubjectsModal,
}: Props) {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterTarget, setFilterTarget] = useState<'all' | 'fulfilled' | 'unfulfilled'>('all');

    const teacherMap = useMemo(() => {
        const map = new Map<number, Employee>();
        teachers.forEach((t) => map.set(t.id, t));
        return map;
    }, [teachers]);

    const filteredWorkload = useMemo(() => {
        return workloadSummary.filter((item) => {
            const teacher = teacherMap.get(item.employee_id);
            const name = teacher?.name?.toLowerCase() || item.name?.toLowerCase() || '';
            const nip = teacher?.nip?.toLowerCase() || '';
            const matchesSearch = !searchQuery || name.includes(searchQuery.toLowerCase()) || nip.includes(searchQuery.toLowerCase());

            if (!matchesSearch) return false;

            if (filterTarget === 'fulfilled') return item.target_fulfilled;
            if (filterTarget === 'unfulfilled') return !item.target_fulfilled;
            return true;
        });
    }, [workloadSummary, teacherMap, searchQuery, filterTarget]);

    return (
        <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setFilterTarget('all')}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            filterTarget === 'all'
                                ? 'bg-indigo-600 text-white shadow-2xs'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        Semua Guru ({workloadSummary.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilterTarget('fulfilled')}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            filterTarget === 'fulfilled'
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        Memenuhi {targetJpPerWeek} JP ({workloadSummary.filter((w) => w.target_fulfilled).length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilterTarget('unfulfilled')}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            filterTarget === 'unfulfilled'
                                ? 'bg-amber-600 text-white shadow-2xs'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        Kurang dari {targetJpPerWeek} JP ({workloadSummary.filter((w) => !w.target_fulfilled).length})
                    </button>
                </div>

                <div className="relative w-full sm:w-64">
                    <TextInput
                        type="text"
                        placeholder="Cari nama atau NIP guru..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full text-xs py-1.5 pl-8 pr-3"
                    />
                    <svg
                        className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                    </svg>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                            <tr>
                                <th className="py-3.5 pl-4 pr-3 min-w-[200px]">Nama Guru & NIP</th>
                                <th className="py-3.5 px-3 min-w-[150px]">Penugasan Wali Kelas</th>
                                <th className="py-3.5 px-3 min-w-[180px]">Mata Pelajaran Binaan</th>
                                <th className="py-3.5 px-3 text-center min-w-[120px]">Beban Ajar Mingguan</th>
                                <th className="py-3.5 px-3 text-center min-w-[130px]">Status Sertifikasi</th>
                                <th className="py-3.5 pr-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredWorkload.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-slate-400">
                                        Tidak ada guru yang cocok dengan filter pencarian.
                                    </td>
                                </tr>
                            ) : (
                                filteredWorkload.map((item) => {
                                    const teacher = teacherMap.get(item.employee_id);
                                    const homeroomClasses =
                                        teacher?.homeroom_classes && teacher.homeroom_classes.length > 0
                                            ? teacher.homeroom_classes
                                            : teacher?.homeroom_class
                                            ? [teacher.homeroom_class]
                                            : [];
                                    const totalHours = item.total_jp;
                                    const isFulfilled = item.target_fulfilled;

                                    return (
                                        <tr key={item.employee_id} className="transition hover:bg-slate-50/70">
                                            {/* Guru Info */}
                                            <td className="py-3.5 pl-4 pr-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                                                        {(item.name || 'G').charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-slate-900">{item.name}</h4>
                                                        <p className="text-[10px] text-slate-400 font-mono">
                                                            {teacher?.nip ? `NIP: ${teacher.nip}` : 'Non-NIP'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Wali Kelas */}
                                            <td className="py-3.5 px-3">
                                                {homeroomClasses.length > 0 ? (
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        {homeroomClasses.map((hc) => (
                                                            <span
                                                                key={hc.id}
                                                                className="inline-flex items-center gap-1 font-semibold text-slate-900 bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-lg text-xs"
                                                            >
                                                                <span>Kelas {hc.name}</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => onOpenHomeroomModal(hc)}
                                                                    className="text-indigo-400 hover:text-indigo-700 text-[10px] underline"
                                                                >
                                                                    Ubah
                                                                </button>
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-[11px] text-slate-400 italic">
                                                        Bukan Wali Kelas
                                                    </span>
                                                )}
                                            </td>

                                            {/* Mapel Binaan */}
                                            <td className="py-3.5 px-3">
                                                {teacher?.subjects && teacher.subjects.length > 0 ? (
                                                    <div className="flex flex-wrap items-center gap-1">
                                                        {teacher.subjects.map((sub) => (
                                                            <span
                                                                key={sub.id}
                                                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700"
                                                            >
                                                                {sub.name}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-[11px] text-amber-600">Belum diatur</span>
                                                )}
                                            </td>

                                            {/* Total Beban JP */}
                                            <td className="py-3.5 px-3 text-center">
                                                <span className="font-mono text-sm font-bold text-slate-900">
                                                    {totalHours}
                                                </span>{' '}
                                                <span className="text-[10px] text-slate-400">JP / pekan</span>
                                            </td>

                                            {/* Status Target 24 JP */}
                                            <td className="py-3.5 px-3 text-center">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                                        isFulfilled
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-amber-100 text-amber-800'
                                                    }`}
                                                >
                                                    {isFulfilled ? '✓ 24 JP Terpenuhi' : `Kurang ${24 - totalHours} JP`}
                                                </span>
                                            </td>

                                            {/* Aksi */}
                                            <td className="py-3.5 pr-4 text-right">
                                                {teacher && (
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        {onOpenTeacherHomeroomModal && (
                                                            <button
                                                                type="button"
                                                                onClick={() => onOpenTeacherHomeroomModal(teacher)}
                                                                className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 shadow-2xs"
                                                            >
                                                                Atur Wali Kelas
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => onOpenSubjectsModal(teacher)}
                                                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs"
                                                        >
                                                            Atur Mapel
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

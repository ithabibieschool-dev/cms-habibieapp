import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ClassSubjectsModal from '@/Pages/Academic/Partials/ClassSubjectsModal';
import { AcademicYear, PageProps, SchoolBranch, SchoolClass, SchoolClassSubject, Subject } from '@/types';
import { can, hasRole } from '@/Utils/authorization';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';

interface ClassStudentItem {
    id: number;
    current_class_id: number;
    name: string;
    nis?: string | null;
    nisn?: string | null;
    gender?: string | null;
    learning_type?: string | null;
    phone?: string | null;
    email?: string | null;
    father_name?: string | null;
    father_phone?: string | null;
    mother_name?: string | null;
    mother_phone?: string | null;
    guardian_name?: string | null;
    guardian_phone?: string | null;
}

interface ClassScheduleItem {
    id: number;
    day_of_week: string;
    start_time: string;
    end_time: string;
    room?: string | null;
    topic?: string | null;
    subject?: { id: number; code?: string | null; name: string } | null;
    employee?: { id: number; name: string } | null;
    room_detail?: { id: number; name: string } | null;
}

interface ClassDetailItem {
    id: number;
    academic_year_id?: number;
    school_branch_id?: number | null;
    grade_level_id?: number | null;
    name: string;
    capacity: number;
    academic_year?: { id: number; name: string; is_active?: boolean } | null;
    branch?: { id: number; name: string } | null;
    grade_level?: { id: number; name: string } | null;
    grade_levels?: Array<{ id: number; name: string }>;
    homeroom_teacher?: {
        id: number;
        name: string;
        nip?: string | null;
        phone?: string | null;
        email?: string | null;
    } | null;
    subjects?: Array<{ id: number; code?: string | null; name: string }>;
    class_subjects?: SchoolClassSubject[];
    students?: ClassStudentItem[];
    schedules?: ClassScheduleItem[];
}

interface Props {
    classes: ClassDetailItem[];
    allSubjects?: Subject[];
    academicYears: AcademicYear[];
    activeAcademicYear: AcademicYear | null;
    branches: SchoolBranch[];
    filters: {
        academic_year_id?: number | null;
        branch_id?: string | null;
    };
}

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

export default function ClassesIndex({
    classes,
    allSubjects = [],
    academicYears,
    activeAcademicYear,
    branches = [],
    filters,
}: Props) {
    const { auth } = usePage<PageProps>().props;
    const canManageClassSubjects =
        can(auth?.user, 'academic.manage') ||
        can(auth?.user, 'classes.subjects.manage') ||
        can(auth?.user, 'governance.operations') ||
        hasRole(auth?.user, 'Superadmin') ||
        hasRole(auth?.user, 'Admin');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedClassId, setSelectedClassId] = useState<number | null>(classes[0]?.id ?? null);
    const [detailTab, setDetailTab] = useState<'students' | 'schedules' | 'subjects'>('students');
    const [subjectsModalClass, setSubjectsModalClass] = useState<SchoolClass | null>(null);
    const [selectedYearId, setSelectedYearId] = useState<number>(
        filters.academic_year_id || activeAcademicYear?.id || academicYears[0]?.id || 0
    );
    const [selectedBranchId, setSelectedBranchId] = useState<string>(filters.branch_id || '');

    const filteredClasses = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return classes;
        return classes.filter((cls) => {
            const nameMatch = cls.name.toLowerCase().includes(q);
            const homeroomMatch = (cls.homeroom_teacher?.name || '').toLowerCase().includes(q);
            const gradeMatch = (cls.grade_level?.name || '').toLowerCase().includes(q);
            return nameMatch || homeroomMatch || gradeMatch;
        });
    }, [classes, searchQuery]);

    const activeClass = useMemo(() => {
        return (
            filteredClasses.find((c) => c.id === selectedClassId) ||
            classes.find((c) => c.id === selectedClassId) ||
            filteredClasses[0] ||
            null
        );
    }, [classes, filteredClasses, selectedClassId]);

    const handleFilterChange = (yearId: number, branchId: string) => {
        router.get(
            route('classes.index'),
            {
                academic_year_id: yearId,
                branch_id: branchId || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const getParentDisplay = (st: ClassStudentItem) => {
        const parts: Array<{ role: string; name: string; phone?: string | null }> = [];
        if (st.father_name) parts.push({ role: 'Ayah', name: st.father_name, phone: st.father_phone });
        if (st.mother_name) parts.push({ role: 'Ibu', name: st.mother_name, phone: st.mother_phone });
        if (st.guardian_name) parts.push({ role: 'Wali', name: st.guardian_name, phone: st.guardian_phone });
        return parts;
    };

    const schedulesByDay = useMemo(() => {
        const grouped: Record<string, ClassScheduleItem[]> = {};
        DAYS_OF_WEEK.forEach((d) => (grouped[d] = []));
        (activeClass?.schedules || []).forEach((s) => {
            if (!grouped[s.day_of_week]) grouped[s.day_of_week] = [];
            grouped[s.day_of_week].push(s);
        });
        return grouped;
    }, [activeClass]);

    return (
        <AuthenticatedLayout>
            <Head title="Direktori & Detail Kelas" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
                    <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                            <Link href={route('dashboard')} className="hover:text-indigo-600 font-semibold">
                                Dashboard
                            </Link>
                            <span>/</span>
                            <span className="text-slate-700 font-semibold">Direktori Kelas</span>
                        </div>
                        <h1 className="text-xl font-extrabold text-slate-900">
                            Direktori &amp; Detail Kelas (Rombel)
                        </h1>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Pilih kelas untuk melihat wali kelas, daftar murid beserta wali murid, mata pelajaran, dan jadwal kelas.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={selectedYearId}
                            onChange={(e) => {
                                const nextId = Number(e.target.value);
                                setSelectedYearId(nextId);
                                handleFilterChange(nextId, selectedBranchId);
                            }}
                            className="rounded-xl border-slate-300 text-xs py-2"
                        >
                            {academicYears.map((ay) => (
                                <option key={ay.id} value={ay.id}>
                                    TA {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                </option>
                            ))}
                        </select>

                        {branches.length > 0 && (
                            <select
                                value={selectedBranchId}
                                onChange={(e) => {
                                    setSelectedBranchId(e.target.value);
                                    handleFilterChange(selectedYearId, e.target.value);
                                }}
                                className="rounded-xl border-slate-300 text-xs py-2"
                            >
                                <option value="">Semua Cabang</option>
                                {branches.map((b) => (
                                    <option key={b.id} value={String(b.id)}>
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        )}

                        <Link
                            href={route('learning-preparation.index')}
                            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition"
                        >
                            Atur Kelas &amp; Jadwal &rarr;
                        </Link>
                    </div>
                </div>

                {/* 2-Column Layout: List Kelas + Detail Kelas */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Section List Kelas */}
                    <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                        <div className="p-4 border-b border-slate-100 space-y-3">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-bold text-slate-900">
                                    Daftar Kelas ({filteredClasses.length})
                                </h2>
                            </div>
                            <TextInput
                                type="text"
                                placeholder="Cari kelas atau wali kelas..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full text-xs py-1.5"
                            />
                        </div>

                        <div className="divide-y divide-slate-100 max-h-[650px] overflow-y-auto">
                            {filteredClasses.length === 0 ? (
                                <div className="p-8 text-center text-xs text-slate-400">
                                    Tidak ada kelas ditemukan.
                                </div>
                            ) : (
                                filteredClasses.map((cls) => {
                                    const isSelected = activeClass?.id === cls.id;
                                    const studentCount = cls.students?.length || 0;
                                    const scheduleCount = cls.schedules?.length || 0;
                                    const gradeLabel =
                                        cls.grade_levels && cls.grade_levels.length > 0
                                            ? cls.grade_levels.map((g) => g.name).join(', ')
                                            : cls.grade_level?.name || '-';

                                    return (
                                        <button
                                            key={cls.id}
                                            type="button"
                                            onClick={() => setSelectedClassId(cls.id)}
                                            className={`w-full text-left p-4 transition ${
                                                isSelected
                                                    ? 'bg-indigo-50/70 border-l-4 border-l-indigo-600'
                                                    : 'hover:bg-slate-50/80'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <div className="font-bold text-sm text-slate-900">{cls.name}</div>
                                                    <div className="text-[11px] text-slate-500 mt-0.5">
                                                        Jenjang: {gradeLabel} {cls.branch ? `• ${cls.branch.name}` : ''}
                                                    </div>
                                                </div>
                                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                                    {studentCount}/{cls.capacity} murid
                                                </span>
                                            </div>
                                            <div className="mt-2 flex items-center justify-between text-[11px]">
                                                <span className="text-slate-600 truncate">
                                                    Wali: <strong className="text-slate-800">{cls.homeroom_teacher?.name || 'Belum diatur'}</strong>
                                                </span>
                                                <span className="text-indigo-600 font-semibold shrink-0 ml-2">
                                                    {scheduleCount} sesi
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Section Detail Kelas Terpilih */}
                    <div className="lg:col-span-8 space-y-4">
                        {!activeClass ? (
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-xs text-slate-400">
                                Pilih salah satu kelas di sebelah kiri untuk melihat detailnya.
                            </div>
                        ) : (
                            <>
                                {/* Ringkasan Kelas & Wali Kelas */}
                                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                                                    TA {activeClass.academic_year?.name || '-'}
                                                </span>
                                                {activeClass.branch && (
                                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                                        {activeClass.branch.name}
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="text-lg font-extrabold text-slate-900 mt-1.5">
                                                Kelas {activeClass.name}
                                            </h2>
                                            <p className="text-xs text-slate-500">
                                                Kapasitas: {activeClass.students?.length || 0} / {activeClass.capacity} murid &bull;{' '}
                                                {activeClass.schedules?.length || 0} sesi jadwal &bull;{' '}
                                                {activeClass.subjects?.length || 0} mata pelajaran
                                            </p>
                                        </div>

                                        <div className="flex flex-col items-end gap-2.5">
                                            {canManageClassSubjects && (
                                                <button
                                                    type="button"
                                                    onClick={() => setSubjectsModalClass(activeClass as unknown as SchoolClass)}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                                                >
                                                    <span>Atur Mata Pelajaran</span>
                                                </button>
                                            )}
                                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 min-w-[240px]">
                                            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                                Wali Kelas
                                            </div>
                                            {activeClass.homeroom_teacher ? (
                                                <div className="mt-1 space-y-0.5">
                                                    <div className="text-xs font-bold text-slate-900">
                                                        {activeClass.homeroom_teacher.name}
                                                    </div>
                                                    <div className="text-[11px] text-slate-600 font-mono">
                                                        NIP: {activeClass.homeroom_teacher.nip || '-'}
                                                    </div>
                                                    {activeClass.homeroom_teacher.phone && (
                                                        <div className="text-[11px] text-slate-600">
                                                            HP: {activeClass.homeroom_teacher.phone}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="mt-1 text-xs font-semibold text-amber-700">
                                                    Belum ditetapkan
                                                </div>
                                            )}
                                        </div>
                                        </div>
                                    </div>

                                    {/* Sub-Tab Detail */}
                                    <div className="border-t border-slate-100 pt-3 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setDetailTab('students')}
                                            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                                                detailTab === 'students'
                                                    ? 'bg-indigo-600 text-white shadow-2xs'
                                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                            }`}
                                        >
                                            🎒 Murid &amp; Wali Murid ({activeClass.students?.length || 0})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDetailTab('schedules')}
                                            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                                                detailTab === 'schedules'
                                                    ? 'bg-indigo-600 text-white shadow-2xs'
                                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                            }`}
                                        >
                                            🗓️ Jadwal Kelas ({activeClass.schedules?.length || 0})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDetailTab('subjects')}
                                            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                                                detailTab === 'subjects'
                                                    ? 'bg-indigo-600 text-white shadow-2xs'
                                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                            }`}
                                        >
                                            📚 Mata Pelajaran ({activeClass.subjects?.length || 0})
                                        </button>
                                    </div>
                                </div>

                                {/* Konten Tab Murid & Wali Murid */}
                                {detailTab === 'students' && (
                                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left text-xs">
                                                <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                                                    <tr>
                                                        <th className="py-3 pl-4 pr-3">Murid</th>
                                                        <th className="py-3 px-3">Jalur</th>
                                                        <th className="py-3 px-3">Orang Tua / Wali Murid</th>
                                                        <th className="py-3 pr-4 pl-3 text-right">Profil</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {!activeClass.students || activeClass.students.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={4} className="py-12 text-center text-slate-400">
                                                                Belum ada murid yang ditempatkan di kelas ini.
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        activeClass.students.map((st) => {
                                                            const parents = getParentDisplay(st);
                                                            return (
                                                                <tr key={st.id} className="hover:bg-slate-50/70">
                                                                    <td className="py-3 pl-4 pr-3">
                                                                        <div className="font-bold text-slate-900">{st.name}</div>
                                                                        <div className="text-[11px] font-mono text-slate-500">
                                                                            NIS: {st.nis || '-'} {st.nisn ? `• NISN: ${st.nisn}` : ''}
                                                                        </div>
                                                                        {st.phone && (
                                                                            <div className="text-[10px] text-slate-400 mt-0.5">
                                                                                HP Murid: {st.phone}
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                    <td className="py-3 px-3">
                                                                        <span className="inline-block rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold capitalize text-blue-800">
                                                                            {st.learning_type || 'Reguler'}
                                                                        </span>
                                                                    </td>
                                                                    <td className="py-3 px-3">
                                                                        {parents.length > 0 ? (
                                                                            <div className="space-y-1">
                                                                                {parents.map((p, idx) => (
                                                                                    <div key={idx} className="text-[11px] text-slate-700">
                                                                                        <span className="font-semibold text-slate-500">{p.role}:</span>{' '}
                                                                                        <span className="font-bold text-slate-900">{p.name}</span>
                                                                                        {p.phone && (
                                                                                            <span className="text-slate-500 font-mono ml-1.5">
                                                                                                ({p.phone})
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        ) : (
                                                                            <span className="text-[11px] text-slate-400 italic">
                                                                                Data wali murid belum diisi
                                                                            </span>
                                                                        )}
                                                                    </td>
                                                                    <td className="py-3 pr-4 pl-3 text-right">
                                                                        <Link
                                                                            href={route('students.show', st.id)}
                                                                            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50"
                                                                        >
                                                                            Buku Induk &rarr;
                                                                        </Link>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* Konten Tab Jadwal Kelas */}
                                {detailTab === 'schedules' && (
                                    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
                                        {!activeClass.schedules || activeClass.schedules.length === 0 ? (
                                            <div className="py-10 text-center text-xs text-slate-400 space-y-2">
                                                <div>Belum ada jadwal pelajaran untuk kelas ini.</div>
                                                <Link
                                                    href={route('learning-preparation.index')}
                                                    className="inline-block text-indigo-600 font-bold hover:underline"
                                                >
                                                    Tambah jadwal di Persiapan Pembelajaran &rarr;
                                                </Link>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {DAYS_OF_WEEK.map((day) => {
                                                    const items = schedulesByDay[day] || [];
                                                    if (items.length === 0) return null;
                                                    return (
                                                        <div key={day} className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                                                            <div className="text-xs font-extrabold text-indigo-700 uppercase tracking-wide border-b border-slate-100 pb-1.5">
                                                                {day} ({items.length} Sesi)
                                                            </div>
                                                            <div className="space-y-2">
                                                                {items.map((item) => (
                                                                    <div
                                                                        key={item.id}
                                                                        className="rounded-lg bg-slate-50 border border-slate-200/70 p-2.5 text-xs"
                                                                    >
                                                                        <div className="flex items-center justify-between">
                                                                            <span className="font-mono font-bold text-indigo-700">
                                                                                {item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}
                                                                            </span>
                                                                            <span className="text-[10px] text-slate-500">
                                                                                {item.room_detail?.name || item.room || 'Ruang Kelas'}
                                                                            </span>
                                                                        </div>
                                                                        <div className="font-bold text-slate-900 mt-1">
                                                                            {item.subject?.name || 'Mata Pelajaran'}
                                                                        </div>
                                                                        <div className="text-[11px] text-slate-600">
                                                                            Guru: {item.employee?.name || '-'}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Konten Tab Mata Pelajaran */}
                                {detailTab === 'subjects' && (
                                    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
                                        {!activeClass.subjects || activeClass.subjects.length === 0 ? (
                                            <div className="py-10 text-center text-xs text-slate-400">
                                                Belum ada mata pelajaran yang dipetakan ke kelas ini.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                                                {activeClass.subjects.map((sb) => (
                                                    <div
                                                        key={sb.id}
                                                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                                                    >
                                                        <div className="text-[10px] font-mono font-bold text-indigo-600">
                                                            {sb.code || '-'}
                                                        </div>
                                                        <div className="text-xs font-bold text-slate-900 mt-0.5">
                                                            {sb.name}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            <ClassSubjectsModal
                show={Boolean(subjectsModalClass)}
                onClose={() => setSubjectsModalClass(null)}
                schoolClass={subjectsModalClass}
                subjects={allSubjects}
            />
        </AuthenticatedLayout>
    );
}

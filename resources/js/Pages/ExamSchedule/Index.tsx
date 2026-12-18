import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AcademicYear, Employee, PageProps, RoomItem, SchoolBranch, SchoolClass, Subject } from '@/types';
import { canAny, hasRole } from '@/Utils/authorization';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';
import ExamParticipantsModal from './Partials/ExamParticipantsModal';
import ExamScheduleModal, { ExamScheduleItem, ExamTypeItem } from './Partials/ExamScheduleModal';

interface Props {
    examSchedules: ExamScheduleItem[];
    examTypes: ExamTypeItem[];
    academicYears: AcademicYear[];
    activeAcademicYear: AcademicYear | null;
    semesters: Array<{ id: number; name: string; academic_year_id: number; is_active: boolean }>;
    branches: SchoolBranch[];
    classes: SchoolClass[];
    students: Array<{
        id: number;
        name: string;
        nis?: string | null;
        learning_type?: string | null;
        current_class?: { id: number; name: string } | null;
    }>;
    subjects: Subject[];
    supervisors: Employee[];
    rooms: RoomItem[];
    cbtExams: Array<{ id: number; title: string; subject_id: number; school_class_id?: number | null; status: string }>;
    filters: {
        academic_year_id?: number | null;
        branch_id?: string;
        exam_type_id?: string;
        target_type?: string;
        status?: string;
    };
}

export default function ExamScheduleIndex({
    examSchedules,
    examTypes,
    academicYears,
    activeAcademicYear,
    semesters,
    branches,
    classes,
    students,
    subjects,
    supervisors,
    rooms,
    cbtExams,
    filters,
}: Props) {
    const { auth, flash } = usePage<PageProps>().props;
    const user = auth?.user;
    const canManage =
        hasRole(user, 'Superadmin') ||
        hasRole(user, 'Admin') ||
        canAny(user, ['schedules.manage', 'academic.manage', 'staff.manage']);

    const [activeTab, setActiveTab] = useState<'schedules' | 'types'>('schedules');
    const [targetFilter, setTargetFilter] = useState<string>(filters.target_type || '');
    const [typeFilter, setTypeFilter] = useState<string>(filters.exam_type_id || '');
    const [searchQuery, setSearchQuery] = useState('');

    // Modals
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<ExamScheduleItem | null>(null);
    const [participantsScheduleId, setParticipantsScheduleId] = useState<number | null>(null);

    const [showTypeModal, setShowTypeModal] = useState(false);
    const [editingType, setEditingType] = useState<ExamTypeItem | null>(null);

    const typeForm = useForm({
        name: '',
        code: '',
        scope_default: 'both' as 'class' | 'student' | 'both',
        requires_financial_clearance: false,
        description: '',
        is_active: true,
    });

    const filteredSchedules = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return examSchedules.filter((es) => {
            if (targetFilter && es.target_type !== targetFilter) return false;
            if (typeFilter && String(es.exam_type_id) !== typeFilter) return false;
            if (!q) return true;
            return (
                (es.subject?.name || '').toLowerCase().includes(q) ||
                (es.school_class?.name || '').toLowerCase().includes(q) ||
                (es.student?.name || '').toLowerCase().includes(q) ||
                (es.exam_type?.name || '').toLowerCase().includes(q)
            );
        });
    }, [examSchedules, targetFilter, typeFilter, searchQuery]);

    const summary = useMemo(() => {
        let classCount = 0;
        let studentCount = 0;
        let blockedParticipants = 0;
        let dispensationParticipants = 0;

        examSchedules.forEach((es) => {
            if (es.target_type === 'class') classCount++;
            else studentCount++;
            (es.participants || []).forEach((p) => {
                if (!p.is_eligible) blockedParticipants++;
                if (p.financial_status === 'dispensasi') dispensationParticipants++;
            });
        });

        return {
            total: examSchedules.length,
            classCount,
            studentCount,
            blockedParticipants,
            dispensationParticipants,
        };
    }, [examSchedules]);

    const participantsSchedule = useMemo(
        () => examSchedules.find((s) => s.id === participantsScheduleId) || null,
        [examSchedules, participantsScheduleId]
    );

    const openCreateType = () => {
        setEditingType(null);
        typeForm.clearErrors();
        typeForm.setData({
            name: '',
            code: '',
            scope_default: 'both',
            requires_financial_clearance: false,
            description: '',
            is_active: true,
        });
        setShowTypeModal(true);
    };

    const openEditType = (et: ExamTypeItem) => {
        setEditingType(et);
        typeForm.clearErrors();
        typeForm.setData({
            name: et.name,
            code: et.code,
            scope_default: et.scope_default,
            requires_financial_clearance: Boolean(et.requires_financial_clearance),
            description: et.description || '',
            is_active: Boolean(et.is_active),
        });
        setShowTypeModal(true);
    };

    const handleSubmitType: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingType) {
            typeForm.put(route('exam-schedules.types.update', editingType.id), {
                preserveScroll: true,
                onSuccess: () => setShowTypeModal(false),
            });
        } else {
            typeForm.post(route('exam-schedules.types.store'), {
                preserveScroll: true,
                onSuccess: () => setShowTypeModal(false),
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Jadwal Ujian &amp; Validasi Kelayakan Peserta
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Kelola jadwal ujian per kelas maupun per siswa individual, syarat pelunasan SPP, serta dispensasi ujian.
                        </p>
                    </div>
                    {canManage && (
                        <div className="flex items-center gap-2">
                            <SecondaryButton type="button" onClick={openCreateType} className="text-xs">
                                + Jenis Ujian
                            </SecondaryButton>
                            <PrimaryButton
                                type="button"
                                onClick={() => {
                                    setEditingSchedule(null);
                                    setShowScheduleModal(true);
                                }}
                                className="text-xs"
                            >
                                + Buat Jadwal Ujian
                            </PrimaryButton>
                        </div>
                    )}
                </div>
            }
        >
            <Head title="Jadwal Ujian" />

            <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
                {flash?.success && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
                        {flash.error}
                    </div>
                )}

                {/* Ringkasan KPI */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                        <div className="text-[11px] font-bold uppercase text-slate-500">Total Jadwal Ujian</div>
                        <div className="mt-1 text-2xl font-black text-slate-900">{summary.total}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            {summary.classCount} per kelas • {summary.studentCount} per siswa
                        </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                        <div className="text-[11px] font-bold uppercase text-slate-500">Jenis Ujian Aktif</div>
                        <div className="mt-1 text-2xl font-black text-indigo-700">
                            {examTypes.filter((t) => t.is_active).length}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            {examTypes.filter((t) => t.requires_financial_clearance).length} wajib lunas SPP
                        </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                        <div className="text-[11px] font-bold uppercase text-slate-500">Peserta Terkunci Tunggakan</div>
                        <div className="mt-1 text-2xl font-black text-rose-600">{summary.blockedParticipants}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            Menunggu pelunasan / dispensasi
                        </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                        <div className="text-[11px] font-bold uppercase text-slate-500">Dispensasi Aktif</div>
                        <div className="mt-1 text-2xl font-black text-amber-600">{summary.dispensationParticipants}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                            Diizinkan ujian dengan catatan
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveTab('schedules')}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                activeTab === 'schedules'
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            Daftar Jadwal Ujian ({filteredSchedules.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('types')}
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                activeTab === 'types'
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            Master Jenis Ujian ({examTypes.length})
                        </button>
                    </div>

                    {branches.length > 1 && (
                        <select
                            value={filters.branch_id || ''}
                            onChange={(e) =>
                                router.get(route('exam-schedules.index'), {
                                    academic_year_id: activeAcademicYear?.id,
                                    branch_id: e.target.value,
                                })
                            }
                            className="rounded-xl border-slate-300 text-xs py-1.5"
                        >
                            <option value="">Semua Cabang</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {/* TAB 1: JADWAL UJIAN */}
                {activeTab === 'schedules' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                            <div className="flex flex-wrap items-center gap-2">
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="rounded-xl border-slate-300 text-xs py-1.5"
                                >
                                    <option value="">Semua Jenis Ujian</option>
                                    {examTypes.map((et) => (
                                        <option key={et.id} value={String(et.id)}>
                                            [{et.code}] {et.name}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    value={targetFilter}
                                    onChange={(e) => setTargetFilter(e.target.value)}
                                    className="rounded-xl border-slate-300 text-xs py-1.5"
                                >
                                    <option value="">Semua Target (Kelas &amp; Siswa)</option>
                                    <option value="class">Per Kelas (Rombel)</option>
                                    <option value="student">Per Siswa Individual</option>
                                </select>
                            </div>
                            <div className="w-full sm:w-64">
                                <TextInput
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari mapel, kelas, atau siswa..."
                                    className="w-full text-xs py-1.5"
                                />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase text-slate-500">
                                        <tr>
                                            <th className="px-4 py-3">Tanggal &amp; Jam</th>
                                            <th className="px-4 py-3">Jenis &amp; Mata Pelajaran</th>
                                            <th className="px-4 py-3">Target Peserta</th>
                                            <th className="px-4 py-3">Ruang &amp; Pengawas</th>
                                            <th className="px-4 py-3">Kelayakan Peserta</th>
                                            <th className="px-4 py-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredSchedules.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="py-12 text-center text-slate-400">
                                                    Belum ada jadwal ujian yang sesuai dengan filter.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredSchedules.map((es) => {
                                                const parts = es.participants || [];
                                                const eligible = parts.filter((p) => p.is_eligible).length;
                                                const blocked = parts.length - eligible;
                                                return (
                                                    <tr key={es.id} className="hover:bg-slate-50/60">
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <div className="font-bold text-slate-900">{es.exam_date}</div>
                                                            <div className="font-mono text-[11px] text-indigo-600">
                                                                {es.start_time.substring(0, 5)} - {es.end_time.substring(0, 5)}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                                                                    {es.exam_type?.code || 'UJIAN'}
                                                                </span>
                                                                {es.requires_financial_clearance && (
                                                                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200">
                                                                        Syarat Lunas SPP
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="mt-1 font-bold text-slate-900">
                                                                {es.subject?.name}
                                                            </div>
                                                            <div className="text-[11px] text-slate-500 capitalize">
                                                                Mode: {es.delivery_mode.replace('_', ' ')}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            {es.target_type === 'class' ? (
                                                                <span className="inline-flex rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                                                    Kelas {es.school_class?.name || '-'}
                                                                </span>
                                                            ) : (
                                                                <div>
                                                                    <span className="inline-flex rounded-lg bg-purple-50 border border-purple-200 px-2 py-0.5 text-[11px] font-bold text-purple-800">
                                                                        Individual: {es.student?.name || '-'}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="font-medium text-slate-800">
                                                                📍 {es.room || '-'}
                                                            </div>
                                                            <div className="text-[11px] text-slate-500">
                                                                Pengawas: {es.supervisor?.name || 'Belum ditentukan'}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                                                    {eligible}/{parts.length} Boleh Ikut
                                                                </span>
                                                                {blocked > 0 && (
                                                                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                                                                        {blocked} Terkunci
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-right whitespace-nowrap">
                                                            <div className="inline-flex items-center gap-1.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setParticipantsScheduleId(es.id)}
                                                                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                                                                >
                                                                    Peserta &amp; Validasi
                                                                </button>
                                                                {canManage && (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                setEditingSchedule(es);
                                                                                setShowScheduleModal(true);
                                                                            }}
                                                                            className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                                                                        >
                                                                            Edit
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                if (confirm('Hapus jadwal ujian ini?')) {
                                                                                    router.delete(route('exam-schedules.destroy', es.id), {
                                                                                        preserveScroll: true,
                                                                                    });
                                                                                }
                                                                            }}
                                                                            className="rounded-lg border border-rose-200 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                                                                        >
                                                                            Hapus
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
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
                )}

                {/* TAB 2: MASTER JENIS UJIAN */}
                {activeTab === 'types' && (
                    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3">Kode &amp; Nama Jenis Ujian</th>
                                        <th className="px-4 py-3">Target Default</th>
                                        <th className="px-4 py-3">Syarat Lunas SPP/Tagihan</th>
                                        <th className="px-4 py-3">Status</th>
                                        {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {examTypes.map((et) => (
                                        <tr key={et.id}>
                                            <td className="px-4 py-3">
                                                <div className="font-bold text-slate-900">
                                                    <span className="font-mono text-indigo-600 mr-1.5">[{et.code}]</span>
                                                    {et.name}
                                                </div>
                                                {et.description && (
                                                    <p className="text-[11px] text-slate-500 mt-0.5">{et.description}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 capitalize font-medium text-slate-700">
                                                {et.scope_default === 'class'
                                                    ? 'Per Kelas'
                                                    : et.scope_default === 'student'
                                                    ? 'Per Siswa'
                                                    : 'Kelas & Siswa'}
                                            </td>
                                            <td className="px-4 py-3">
                                                {et.requires_financial_clearance ? (
                                                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                                                        Wajib Lunas (Bisa Dispensasi)
                                                    </span>
                                                ) : (
                                                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                                        Tidak Wajib
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                        et.is_active
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-slate-100 text-slate-500'
                                                    }`}
                                                >
                                                    {et.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            {canManage && (
                                                <td className="px-4 py-3 text-right space-x-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditType(et)}
                                                        className="text-xs font-semibold text-indigo-600 hover:underline"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (confirm(`Hapus jenis ujian "${et.name}"?`)) {
                                                                router.delete(route('exam-schedules.types.destroy', et.id), {
                                                                    preserveScroll: true,
                                                                });
                                                            }
                                                        }}
                                                        className="text-xs font-semibold text-rose-600 hover:underline"
                                                    >
                                                        Hapus
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            <ExamScheduleModal
                show={showScheduleModal}
                editingSchedule={editingSchedule}
                examTypes={examTypes}
                academicYears={academicYears}
                semesters={semesters}
                classes={classes}
                students={students}
                subjects={subjects}
                supervisors={supervisors}
                rooms={rooms}
                cbtExams={cbtExams}
                defaultYearId={activeAcademicYear?.id || academicYears[0]?.id || 0}
                onClose={() => {
                    setShowScheduleModal(false);
                    setEditingSchedule(null);
                }}
            />

            <ExamParticipantsModal
                show={Boolean(participantsSchedule)}
                schedule={participantsSchedule}
                canManage={canManage}
                onClose={() => setParticipantsScheduleId(null)}
            />

            {/* Modal Jenis Ujian */}
            <Modal show={showTypeModal} onClose={() => setShowTypeModal(false)} maxWidth="lg">
                <form onSubmit={handleSubmitType} className="p-6 space-y-4">
                    <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                        {editingType ? 'Edit Jenis Ujian' : 'Tambah Jenis Ujian'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="et_name" value="Nama Jenis Ujian *" className="text-xs" />
                            <TextInput
                                id="et_name"
                                type="text"
                                value={typeForm.data.name}
                                onChange={(e) => typeForm.setData('name', e.target.value)}
                                className="mt-1 block w-full text-xs"
                                required
                            />
                            <InputError message={typeForm.errors.name} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="et_code" value="Kode *" className="text-xs" />
                            <TextInput
                                id="et_code"
                                type="text"
                                value={typeForm.data.code}
                                onChange={(e) => typeForm.setData('code', e.target.value.toUpperCase())}
                                className="mt-1 block w-full text-xs font-mono"
                                required
                            />
                            <InputError message={typeForm.errors.code} className="mt-1" />
                        </div>
                    </div>
                    <div>
                        <InputLabel htmlFor="et_scope" value="Target Default *" className="text-xs" />
                        <select
                            id="et_scope"
                            value={typeForm.data.scope_default}
                            onChange={(e) => typeForm.setData('scope_default', e.target.value as any)}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs"
                        >
                            <option value="both">Bisa Per Kelas maupun Per Siswa</option>
                            <option value="class">Utamanya Per Kelas (Rombel)</option>
                            <option value="student">Utamanya Per Siswa Individual</option>
                        </select>
                    </div>
                    <div>
                        <InputLabel htmlFor="et_desc" value="Deskripsi (Opsional)" className="text-xs" />
                        <TextInput
                            id="et_desc"
                            type="text"
                            value={typeForm.data.description}
                            onChange={(e) => typeForm.setData('description', e.target.value)}
                            className="mt-1 block w-full text-xs"
                        />
                    </div>
                    <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={typeForm.data.requires_financial_clearance}
                            onChange={(e) => typeForm.setData('requires_financial_clearance', e.target.checked)}
                            className="mt-0.5 rounded text-indigo-600"
                        />
                        <span>Wajib bebas tunggakan SPP / kewajiban pembayaran untuk mengikuti ujian jenis ini</span>
                    </label>
                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowTypeModal(false)} className="text-xs">
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={typeForm.processing} className="text-xs">
                            {typeForm.processing ? 'Menyimpan...' : 'Simpan'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}

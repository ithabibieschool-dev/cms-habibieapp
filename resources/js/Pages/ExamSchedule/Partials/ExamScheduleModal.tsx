import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AcademicYear, Employee, RoomItem, SchoolClass, Subject } from '@/types';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect, useState } from 'react';

export interface ExamTypeItem {
    id: number;
    name: string;
    code: string;
    scope_default: 'class' | 'student' | 'both';
    requires_financial_clearance: boolean;
    description?: string | null;
    is_active: boolean;
}

export interface ExamParticipantItem {
    id: number;
    exam_schedule_id: number;
    student_id: number;
    financial_status: 'lunas' | 'belum_lunas' | 'dispensasi';
    unpaid_amount: number;
    is_eligible: boolean;
    dispensation_reason?: string | null;
    dispensation_target_date?: string | null;
    dispensation_approved_at?: string | null;
    attendance_status: 'belum' | 'hadir' | 'izin' | 'sakit' | 'alpa';
    seat_number?: string | null;
    notes?: string | null;
    student?: {
        id: number;
        name: string;
        nis?: string | null;
        learning_type?: string | null;
    } | null;
    approver?: {
        id: number;
        name: string;
    } | null;
}

export interface ExamScheduleItem {
    id: number;
    academic_year_id: number;
    semester_id?: number | null;
    school_branch_id?: number | null;
    exam_type_id: number;
    target_type: 'class' | 'student';
    school_class_id?: number | null;
    student_id?: number | null;
    subject_id: number;
    supervisor_id?: number | null;
    room_id?: number | null;
    room?: string | null;
    cbt_exam_id?: number | null;
    title?: string | null;
    exam_date: string;
    start_time: string;
    end_time: string;
    delivery_mode: 'tatap_muka' | 'cbt' | 'praktik' | 'online';
    requires_financial_clearance: boolean;
    status: 'terjadwal' | 'berlangsung' | 'selesai' | 'dibatalkan';
    notes?: string | null;
    exam_type?: ExamTypeItem | null;
    school_class?: { id: number; name: string; grade_level?: { id: number; name: string } | null } | null;
    student?: { id: number; name: string; nis?: string | null; learning_type?: string | null } | null;
    subject?: { id: number; name: string; code: string } | null;
    supervisor?: { id: number; name: string; nip?: string | null } | null;
    room_detail?: { id: number; name: string; code?: string | null; type?: string | null } | null;
    participants?: ExamParticipantItem[];
}

interface StudentOption {
    id: number;
    name: string;
    nis?: string | null;
    learning_type?: string | null;
    current_class?: { id: number; name: string } | null;
}

interface SemesterOption {
    id: number;
    name: string;
    academic_year_id: number;
    is_active: boolean;
}

interface CbtExamOption {
    id: number;
    title: string;
    subject_id: number;
    school_class_id?: number | null;
    status: string;
}

interface Props {
    show: boolean;
    editingSchedule: ExamScheduleItem | null;
    examTypes: ExamTypeItem[];
    academicYears: AcademicYear[];
    semesters: SemesterOption[];
    classes: SchoolClass[];
    students: StudentOption[];
    subjects: Subject[];
    supervisors: Employee[];
    rooms: RoomItem[];
    cbtExams: CbtExamOption[];
    defaultYearId: number;
    onClose: () => void;
}

export default function ExamScheduleModal({
    show,
    editingSchedule,
    examTypes,
    academicYears,
    semesters,
    classes,
    students,
    subjects,
    supervisors,
    rooms,
    cbtExams,
    defaultYearId,
    onClose,
}: Props) {
    const [studentSearch, setStudentSearch] = useState('');

    const form = useForm({
        academic_year_id: defaultYearId,
        semester_id: '' as number | '',
        exam_type_id: examTypes[0]?.id || 0,
        target_type: 'class' as 'class' | 'student',
        school_class_id: (classes[0]?.id || '') as number | '',
        student_id: '' as number | '',
        subject_id: subjects[0]?.id || 0,
        supervisor_id: '' as number | '',
        room_id: '' as number | '',
        cbt_exam_id: '' as number | '',
        title: '',
        exam_date: new Date().toISOString().slice(0, 10),
        start_time: '08:00',
        end_time: '09:30',
        delivery_mode: 'tatap_muka' as 'tatap_muka' | 'cbt' | 'praktik' | 'online',
        requires_financial_clearance: Boolean(examTypes[0]?.requires_financial_clearance),
        status: 'terjadwal' as 'terjadwal' | 'berlangsung' | 'selesai' | 'dibatalkan',
        notes: '',
    });

    useEffect(() => {
        if (!show) return;
        form.clearErrors();
        setStudentSearch('');
        if (editingSchedule) {
            form.setData({
                academic_year_id: editingSchedule.academic_year_id,
                semester_id: editingSchedule.semester_id || '',
                exam_type_id: editingSchedule.exam_type_id,
                target_type: editingSchedule.target_type,
                school_class_id: editingSchedule.school_class_id || '',
                student_id: editingSchedule.student_id || '',
                subject_id: editingSchedule.subject_id,
                supervisor_id: editingSchedule.supervisor_id || '',
                room_id: editingSchedule.room_id || '',
                cbt_exam_id: editingSchedule.cbt_exam_id || '',
                title: editingSchedule.title || '',
                exam_date: editingSchedule.exam_date.substring(0, 10),
                start_time: editingSchedule.start_time.substring(0, 5),
                end_time: editingSchedule.end_time.substring(0, 5),
                delivery_mode: editingSchedule.delivery_mode,
                requires_financial_clearance: Boolean(editingSchedule.requires_financial_clearance),
                status: editingSchedule.status,
                notes: editingSchedule.notes || '',
            });
        } else {
            const firstType = examTypes.find((t) => t.is_active) || examTypes[0];
            const defaultScope: 'class' | 'student' =
                firstType?.scope_default === 'student' ? 'student' : 'class';
            const activeSem = semesters.find(
                (s) => s.academic_year_id === defaultYearId && s.is_active
            );
            form.setData({
                academic_year_id: defaultYearId,
                semester_id: activeSem?.id || '',
                exam_type_id: firstType?.id || 0,
                target_type: defaultScope,
                school_class_id: classes[0]?.id || '',
                student_id: students[0]?.id || '',
                subject_id: subjects[0]?.id || 0,
                supervisor_id: '',
                room_id: '',
                cbt_exam_id: '',
                title: '',
                exam_date: new Date().toISOString().slice(0, 10),
                start_time: '08:00',
                end_time: '09:30',
                delivery_mode: 'tatap_muka',
                requires_financial_clearance: Boolean(firstType?.requires_financial_clearance),
                status: 'terjadwal',
                notes: '',
            });
        }
    }, [show, editingSchedule]);

    const filteredStudents = studentSearch.trim()
        ? students.filter(
              (s) =>
                  s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
                  (s.nis || '').toLowerCase().includes(studentSearch.toLowerCase())
          )
        : students;

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingSchedule) {
            form.put(route('exam-schedules.update', editingSchedule.id), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        } else {
            form.post(route('exam-schedules.store'), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                        {editingSchedule ? 'Perbarui Jadwal Ujian' : 'Buat Jadwal Ujian Baru'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Jadwalkan ujian per kelas atau per siswa individual, lengkap dengan validasi syarat pembayaran &amp; bentrok ruang.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <InputLabel htmlFor="ex_type" value="Jenis Ujian *" className="text-xs" />
                        <select
                            id="ex_type"
                            value={form.data.exam_type_id}
                            onChange={(e) => {
                                const nextId = Number(e.target.value);
                                const picked = examTypes.find((t) => t.id === nextId);
                                form.setData((prev) => ({
                                    ...prev,
                                    exam_type_id: nextId,
                                    requires_financial_clearance: picked
                                        ? Boolean(picked.requires_financial_clearance)
                                        : prev.requires_financial_clearance,
                                    target_type:
                                        picked?.scope_default === 'student'
                                            ? 'student'
                                            : picked?.scope_default === 'class'
                                            ? 'class'
                                            : prev.target_type,
                                }));
                            }}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs font-semibold shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                            required
                        >
                            {examTypes.map((et) => (
                                <option key={et.id} value={et.id}>
                                    [{et.code}] {et.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.exam_type_id} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Target Peserta Ujian *" className="text-xs mb-1" />
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => form.setData('target_type', 'class')}
                                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                                    form.data.target_type === 'class'
                                        ? 'border-indigo-600 bg-indigo-600 text-white'
                                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                Per Kelas (Rombel)
                            </button>
                            <button
                                type="button"
                                onClick={() => form.setData('target_type', 'student')}
                                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                                    form.data.target_type === 'student'
                                        ? 'border-indigo-600 bg-indigo-600 text-white'
                                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                Per Siswa Individual
                            </button>
                        </div>
                    </div>

                    {form.data.target_type === 'class' ? (
                        <div>
                            <InputLabel htmlFor="ex_class" value="Kelas Rombel *" className="text-xs" />
                            <select
                                id="ex_class"
                                value={form.data.school_class_id}
                                onChange={(e) =>
                                    form.setData('school_class_id', e.target.value ? Number(e.target.value) : '')
                                }
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs font-semibold shadow-2xs"
                                required
                            >
                                <option value="">-- Pilih Kelas --</option>
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} {c.grade_level ? `(${c.grade_level.name})` : ''}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.school_class_id} className="mt-1" />
                        </div>
                    ) : (
                        <div>
                            <InputLabel htmlFor="ex_student" value="Siswa Individual *" className="text-xs" />
                            <input
                                type="text"
                                value={studentSearch}
                                onChange={(e) => setStudentSearch(e.target.value)}
                                placeholder="Cari nama / NIS siswa..."
                                className="mt-1 mb-1 block w-full rounded-lg border-slate-200 text-[11px] py-1 px-2.5"
                            />
                            <select
                                id="ex_student"
                                value={form.data.student_id}
                                onChange={(e) =>
                                    form.setData('student_id', e.target.value ? Number(e.target.value) : '')
                                }
                                className="block w-full rounded-xl border-slate-300 text-xs font-semibold shadow-2xs"
                                required
                            >
                                <option value="">-- Pilih Siswa --</option>
                                {filteredStudents.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name} {s.nis ? `(${s.nis})` : ''}{' '}
                                        {s.current_class ? `- Kls ${s.current_class.name}` : ''}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.student_id} className="mt-1" />
                        </div>
                    )}

                    <div>
                        <InputLabel htmlFor="ex_subject" value="Mata Pelajaran *" className="text-xs" />
                        <select
                            id="ex_subject"
                            value={form.data.subject_id}
                            onChange={(e) => form.setData('subject_id', Number(e.target.value))}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs font-semibold shadow-2xs"
                            required
                        >
                            {subjects.map((sub) => (
                                <option key={sub.id} value={sub.id}>
                                    [{sub.code}] {sub.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.subject_id} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="ex_date" value="Tanggal Ujian *" className="text-xs" />
                        <TextInput
                            id="ex_date"
                            type="date"
                            value={form.data.exam_date}
                            onChange={(e) => form.setData('exam_date', e.target.value)}
                            className="mt-1 block w-full text-xs"
                            required
                        />
                        <InputError message={form.errors.exam_date} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <InputLabel htmlFor="ex_start" value="Jam Mulai *" className="text-xs" />
                            <TextInput
                                id="ex_start"
                                type="time"
                                value={form.data.start_time}
                                onChange={(e) => form.setData('start_time', e.target.value)}
                                className="mt-1 block w-full text-xs font-mono"
                                required
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="ex_end" value="Jam Selesai *" className="text-xs" />
                            <TextInput
                                id="ex_end"
                                type="time"
                                value={form.data.end_time}
                                onChange={(e) => form.setData('end_time', e.target.value)}
                                className="mt-1 block w-full text-xs font-mono"
                                required
                            />
                            <InputError message={form.errors.end_time} className="mt-1" />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="ex_room" value="Ruangan Ujian (Opsional)" className="text-xs" />
                        <select
                            id="ex_room"
                            value={form.data.room_id}
                            onChange={(e) =>
                                form.setData('room_id', e.target.value ? Number(e.target.value) : '')
                            }
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs"
                        >
                            <option value="">-- Belum ditentukan / Online --</option>
                            {rooms.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name} ({r.type?.toUpperCase()})
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.room_id} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="ex_supervisor" value="Pengawas / Penguji (Opsional)" className="text-xs" />
                        <select
                            id="ex_supervisor"
                            value={form.data.supervisor_id}
                            onChange={(e) =>
                                form.setData('supervisor_id', e.target.value ? Number(e.target.value) : '')
                            }
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs"
                        >
                            <option value="">-- Belum ditentukan --</option>
                            {supervisors.map((sp) => (
                                <option key={sp.id} value={sp.id}>
                                    {sp.name} {sp.nip ? `(${sp.nip})` : ''}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.supervisor_id} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="ex_mode" value="Mode Pelaksanaan *" className="text-xs" />
                        <select
                            id="ex_mode"
                            value={form.data.delivery_mode}
                            onChange={(e) =>
                                form.setData('delivery_mode', e.target.value as any)
                            }
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs"
                        >
                            <option value="tatap_muka">Tatap Muka / Kertas</option>
                            <option value="cbt">CBT Online Sekolah</option>
                            <option value="praktik">Ujian Praktik / Lisan</option>
                            <option value="online">Daring / Online Rumah</option>
                        </select>
                    </div>

                    <div>
                        <InputLabel htmlFor="ex_status" value="Status Jadwal *" className="text-xs" />
                        <select
                            id="ex_status"
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value as any)}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs"
                        >
                            <option value="terjadwal">Terjadwal</option>
                            <option value="berlangsung">Sedang Berlangsung</option>
                            <option value="selesai">Selesai</option>
                            <option value="dibatalkan">Dibatalkan</option>
                        </select>
                    </div>

                    {form.data.delivery_mode === 'cbt' && cbtExams.length > 0 && (
                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="ex_cbt" value="Tautkan ke Paket Soal CBT (Opsional)" className="text-xs" />
                            <select
                                id="ex_cbt"
                                value={form.data.cbt_exam_id}
                                onChange={(e) =>
                                    form.setData('cbt_exam_id', e.target.value ? Number(e.target.value) : '')
                                }
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs"
                            >
                                <option value="">-- Tidak ditautkan --</option>
                                {cbtExams.map((ce) => (
                                    <option key={ce.id} value={ce.id}>
                                        {ce.title} ({ce.status})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <InputLabel htmlFor="ex_year" value="Tahun Ajaran *" className="text-xs" />
                        <select
                            id="ex_year"
                            value={form.data.academic_year_id}
                            onChange={(e) => form.setData('academic_year_id', Number(e.target.value))}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs"
                        >
                            {academicYears.map((ay) => (
                                <option key={ay.id} value={ay.id}>
                                    {ay.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <InputLabel htmlFor="ex_notes" value="Catatan / Keterangan (Opsional)" className="text-xs" />
                        <TextInput
                            id="ex_notes"
                            type="text"
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            placeholder="Mis: Bawa kalkulator / Kartu Ujian"
                            className="mt-1 block w-full text-xs"
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                    <label className="flex items-start gap-2.5 text-xs text-amber-900 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.data.requires_financial_clearance}
                            onChange={(e) => form.setData('requires_financial_clearance', e.target.checked)}
                            className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                        />
                        <span>
                            <strong>Wajibkan bebas tunggakan SPP / kewajiban pembayaran</strong> untuk mengikuti ujian ini (siswa yang belum lunas akan terkunci kecuali diberi dispensasi).
                        </span>
                    </label>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={form.processing} className="text-xs">
                        {form.processing ? 'Menyimpan...' : 'Simpan Jadwal Ujian'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

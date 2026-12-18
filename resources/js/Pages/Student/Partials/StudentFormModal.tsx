import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { GradeLevel, LearningType, SchoolBranch, SchoolClass, Student, StudentStatus } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

interface Props {
    show: boolean;
    student: Student | null;
    classes: Array<SchoolClass & { grade_level?: { name: string } }>;
    gradeLevels?: GradeLevel[];
    branches?: SchoolBranch[];
    onClose: () => void;
}

export default function StudentFormModal({
    show,
    student,
    classes,
    gradeLevels = [],
    branches = [],
    onClose,
}: Props) {
    const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

    const form = useForm<{
        name: string;
        gender: 'L' | 'P';
        nisn: string;
        nis: string;
        nik: string;
        birth_place: string;
        birth_date: string;
        religion: string;
        blood_type: string;
        address: string;
        phone: string;
        email: string;
        learning_type: LearningType;
        school_branch_id: number | null;
        status: StudentStatus;
        current_class_id: number | null;
        grade_level_id: number | null;
        admission_date: string;
        medical_history: string;
        father_name: string;
        father_phone: string;
        mother_name: string;
        mother_phone: string;
        guardian_name: string;
        guardian_phone: string;
        emergency_contact_name: string;
        emergency_contact_phone: string;
    }>({
        name: '',
        gender: 'L',
        nisn: '',
        nis: '',
        nik: '',
        birth_place: '',
        birth_date: '',
        religion: 'Islam',
        blood_type: '',
        address: '',
        phone: '',
        email: '',
        learning_type: 'reguler',
        school_branch_id: branches[0]?.id || null,
        status: 'belum_ada_kelas',
        current_class_id: null,
        grade_level_id: null,
        admission_date: new Date().toISOString().split('T')[0],
        medical_history: '',
        father_name: '',
        father_phone: '',
        mother_name: '',
        mother_phone: '',
        guardian_name: '',
        guardian_phone: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
    });

    useEffect(() => {
        if (show) {
            setStep(1);
            form.clearErrors();
            if (student) {
                form.setData({
                    name: student.name,
                    gender: student.gender,
                    nisn: student.nisn || '',
                    nis: student.nis || '',
                    nik: student.nik || '',
                    birth_place: student.birth_place || '',
                    birth_date: student.birth_date || '',
                    religion: student.religion || 'Islam',
                    blood_type: student.blood_type || '',
                    address: student.address || '',
                    phone: student.phone || '',
                    email: student.email || '',
                    learning_type: student.learning_type,
                    school_branch_id: student.school_branch_id || null,
                    status: student.status,
                    current_class_id: student.current_class_id || null,
                    grade_level_id: student.grade_level_id || null,
                    admission_date: student.admission_date || '',
                    medical_history: student.medical_history || '',
                    father_name: student.father_name || '',
                    father_phone: student.father_phone || '',
                    mother_name: student.mother_name || '',
                    mother_phone: student.mother_phone || '',
                    guardian_name: student.guardian_name || '',
                    guardian_phone: student.guardian_phone || '',
                    emergency_contact_name: student.emergency_contact_name || '',
                    emergency_contact_phone: student.emergency_contact_phone || '',
                });
            } else {
                form.reset();
                form.setData({
                    name: '',
                    gender: 'L',
                    nisn: '',
                    nis: '',
                    nik: '',
                    birth_place: '',
                    birth_date: '',
                    religion: 'Islam',
                    blood_type: '',
                    address: '',
                    phone: '',
                    email: '',
                    learning_type: 'reguler',
                    school_branch_id: branches[0]?.id || null,
                    status: 'belum_ada_kelas',
                    current_class_id: null,
                    grade_level_id: null,
                    admission_date: new Date().toISOString().split('T')[0],
                    medical_history: '',
                    father_name: '',
                    father_phone: '',
                    mother_name: '',
                    mother_phone: '',
                    guardian_name: '',
                    guardian_phone: '',
                    emergency_contact_name: '',
                    emergency_contact_phone: '',
                });
            }
        }
    }, [show, student]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();

        if (student) {
            form.put(route('students.update', student.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });
        } else {
            form.post(route('students.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                    form.reset();
                },
            });
        }
    };

    const steps = [
        { num: 1, title: 'Biodata', desc: 'Identitas Pribadi' },
        { num: 2, title: 'Akademik', desc: 'Jalur & Rombel' },
        { num: 3, title: 'Orang Tua', desc: 'Kontak Wali' },
        { num: 4, title: 'Kesehatan', desc: 'Catatan Khusus' },
    ];

    return (
        <Modal show={show} onClose={onClose} maxWidth="3xl">
            <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl bg-white">
                {/* Header */}
                <div className="border-b border-gray-100 bg-gray-50/70 p-6 pb-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">
                                {student ? 'Perbarui Buku Induk Siswa' : 'Registrasi Siswa Baru (Buku Induk & PPDB)'}
                            </h3>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Lengkapi formulir pendaftaran peserta didik secara bertahap.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-200 transition"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Step Wizard Progress Bar */}
                    <div className="mt-5 grid grid-cols-4 gap-2">
                        {steps.map((s) => {
                            const isCurrent = step === s.num;
                            const isCompleted = step > s.num;

                            return (
                                <button
                                    key={s.num}
                                    type="button"
                                    onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
                                    className={`text-left rounded-xl p-2.5 transition border ${
                                        isCurrent
                                            ? 'border-brand-primary bg-white shadow-xs ring-2 ring-brand-sky'
                                            : isCompleted
                                            ? 'border-emerald-200 bg-emerald-50/60'
                                            : 'border-gray-200 bg-gray-100/70'
                                    }`}
                                >
                                    <div className="flex items-center gap-1.5">
                                        <span
                                            className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                                                isCurrent
                                                    ? 'bg-brand-primary text-white'
                                                    : isCompleted
                                                    ? 'bg-emerald-600 text-white'
                                                    : 'bg-gray-300 text-gray-700'
                                            }`}
                                        >
                                            {isCompleted ? '✓' : s.num}
                                        </span>
                                        <span
                                            className={`text-xs font-bold truncate ${
                                                isCurrent
                                                    ? 'text-brand-primary'
                                                    : isCompleted
                                                    ? 'text-emerald-800'
                                                    : 'text-gray-500'
                                            }`}
                                        >
                                            {s.title}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-0.5 truncate hidden sm:block">
                                        {s.desc}
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Form Step Body */}
                <div className="p-6">
                    {/* Step 1: Biodata */}
                    {step === 1 && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="sm:col-span-2">
                                    <InputLabel htmlFor="name" value="Nama Lengkap Siswa *" />
                                    <TextInput
                                        id="name"
                                        type="text"
                                        className="mt-1 block w-full text-xs"
                                        placeholder="Contoh: Muhammad Farhan Al-Fatih"
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.name} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="gender" value="Jenis Kelamin *" />
                                    <select
                                        id="gender"
                                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                        value={form.data.gender}
                                        onChange={(e) =>
                                            form.setData('gender', e.target.value as 'L' | 'P')
                                        }
                                        required
                                    >
                                        <option value="L">Laki-laki (L)</option>
                                        <option value="P">Perempuan (P)</option>
                                    </select>
                                    <InputError message={form.errors.gender} className="mt-1" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <InputLabel htmlFor="nisn" value="NISN (10 Digit)" />
                                    <TextInput
                                        id="nisn"
                                        type="text"
                                        maxLength={20}
                                        className="mt-1 block w-full text-xs font-mono"
                                        placeholder="0078129381"
                                        value={form.data.nisn}
                                        onChange={(e) => form.setData('nisn', e.target.value)}
                                    />
                                    <InputError message={form.errors.nisn} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="nis" value="NIS Sekolah" />
                                    <TextInput
                                        id="nis"
                                        type="text"
                                        maxLength={20}
                                        className="mt-1 block w-full text-xs font-mono"
                                        placeholder="202601001"
                                        value={form.data.nis}
                                        onChange={(e) => form.setData('nis', e.target.value)}
                                    />
                                    <InputError message={form.errors.nis} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="nik" value="NIK / No. Identitas" />
                                    <TextInput
                                        id="nik"
                                        type="text"
                                        maxLength={20}
                                        className="mt-1 block w-full text-xs font-mono"
                                        placeholder="3201..."
                                        value={form.data.nik}
                                        onChange={(e) => form.setData('nik', e.target.value)}
                                    />
                                    <InputError message={form.errors.nik} className="mt-1" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                <div className="sm:col-span-2">
                                    <InputLabel htmlFor="birth_place" value="Tempat Lahir" />
                                    <TextInput
                                        id="birth_place"
                                        type="text"
                                        className="mt-1 block w-full text-xs"
                                        placeholder="Jakarta"
                                        value={form.data.birth_place}
                                        onChange={(e) => form.setData('birth_place', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <InputLabel htmlFor="birth_date" value="Tanggal Lahir" />
                                    <TextInput
                                        id="birth_date"
                                        type="date"
                                        className="mt-1 block w-full text-xs"
                                        value={form.data.birth_date}
                                        onChange={(e) => form.setData('birth_date', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <InputLabel htmlFor="blood_type" value="Gol. Darah" />
                                    <select
                                        id="blood_type"
                                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                        value={form.data.blood_type}
                                        onChange={(e) => form.setData('blood_type', e.target.value)}
                                    >
                                        <option value="">-</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="AB">AB</option>
                                        <option value="O">O</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <InputLabel htmlFor="religion" value="Agama" />
                                    <select
                                        id="religion"
                                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                        value={form.data.religion}
                                        onChange={(e) => form.setData('religion', e.target.value)}
                                    >
                                        <option value="Islam">Islam</option>
                                        <option value="Kristen">Kristen</option>
                                        <option value="Katolik">Katolik</option>
                                        <option value="Hindu">Hindu</option>
                                        <option value="Buddha">Buddha</option>
                                        <option value="Konghucu">Konghucu</option>
                                    </select>
                                </div>

                                <div>
                                    <InputLabel htmlFor="phone" value="No. Telepon / WA Siswa" />
                                    <TextInput
                                        id="phone"
                                        type="text"
                                        className="mt-1 block w-full text-xs"
                                        placeholder="081..."
                                        value={form.data.phone}
                                        onChange={(e) => form.setData('phone', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <InputLabel htmlFor="email" value="Email Siswa" />
                                    <TextInput
                                        id="email"
                                        type="email"
                                        className="mt-1 block w-full text-xs"
                                        placeholder="siswa@sekolah.sch.id"
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="address" value="Alamat Lengkap Tempat Tinggal" />
                                <textarea
                                    id="address"
                                    rows={2}
                                    className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                    placeholder="Jalan, RT/RW, Kelurahan, Kecamatan, Kota/Kabupaten..."
                                    value={form.data.address}
                                    onChange={(e) => form.setData('address', e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 2: Akademik */}
                    {step === 2 && (
                        <div className="space-y-4">
                            {branches.length > 1 && (
                                <div>
                                    <InputLabel htmlFor="school_branch_id" value="Cabang Sekolah *" />
                                    <select
                                        id="school_branch_id"
                                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                        value={form.data.school_branch_id || ''}
                                        onChange={(e) =>
                                            form.setData(
                                                'school_branch_id',
                                                e.target.value ? parseInt(e.target.value, 10) : null
                                            )
                                        }
                                        required
                                    >
                                        {branches.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.name} ({b.code})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="rounded-2xl border p-4 bg-gray-50/50 space-y-2">
                                    <InputLabel htmlFor="learning_type" value="Jalur Pembelajaran *" />
                                    <select
                                        id="learning_type"
                                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light font-bold"
                                        value={form.data.learning_type}
                                        onChange={(e) =>
                                            form.setData('learning_type', e.target.value as LearningType)
                                        }
                                        required
                                    >
                                        <option value="reguler">Kelas Reguler (Tatap Muka di Sekolah)</option>
                                        <option value="homeschooling">★ Homeschooling (Mandiri / Modul Fleksibel)</option>
                                    </select>
                                    <p className="text-[11px] text-gray-500">
                                        Siswa Homeschooling memiliki kurikulum materi bertingkat mandiri (*Mastery Tracking*).
                                    </p>
                                </div>

                                <div className="rounded-2xl border p-4 bg-gray-50/50 space-y-2">
                                    <InputLabel htmlFor="status" value="Status Siswa *" />
                                    <select
                                        id="status"
                                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light font-bold"
                                        value={form.data.status}
                                        onChange={(e) =>
                                            form.setData('status', e.target.value as StudentStatus)
                                        }
                                        required
                                    >
                                        <option value="aktif">Siswa Aktif</option>
                                        <option value="belum_ada_kelas">Belum Ada Kelas</option>
                                        <option value="calon_siswa">Calon Siswa (PPDB / Observasi)</option>
                                        <option value="mutasi">Mutasi Keluar</option>
                                        <option value="lulus">Lulus / Alumni</option>
                                        <option value="dropout">Keluar / DO</option>
                                    </select>
                                    <p className="text-[11px] text-gray-500">
                                        Jika rombel kelas belum dipilih, status otomatis diset ke <em>Belum Ada Kelas</em>.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="current_class_id" value="Rombongan Belajar (Kelas)" />
                                    <select
                                        id="current_class_id"
                                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                        value={form.data.current_class_id || ''}
                                        onChange={(e) => {
                                            const nextClassId = e.target.value ? parseInt(e.target.value, 10) : null;
                                            form.setData((prev) => ({
                                                ...prev,
                                                current_class_id: nextClassId,
                                                status:
                                                    !nextClassId && prev.status === 'aktif'
                                                        ? 'belum_ada_kelas'
                                                        : nextClassId && prev.status === 'belum_ada_kelas'
                                                        ? 'aktif'
                                                        : prev.status,
                                            }));
                                        }}
                                    >
                                        <option value="">-- Belum Dialokasikan ke Kelas --</option>
                                        {classes.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name} {c.grade_level ? `(${c.grade_level.name})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <InputLabel htmlFor="grade_level_id" value="Tingkatan Akademik (Standar Nasional)" />
                                    <select
                                        id="grade_level_id"
                                        className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                        value={form.data.grade_level_id || ''}
                                        onChange={(e) =>
                                            form.setData(
                                                'grade_level_id',
                                                e.target.value ? parseInt(e.target.value, 10) : null
                                            )
                                        }
                                    >
                                        <option value="">-- Belum Ditentukan --</option>
                                        {gradeLevels.map((gl) => (
                                            <option key={gl.id} value={gl.id}>
                                                {gl.name}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="mt-1 text-[10px] text-gray-500">
                                        Penyeragaman jenjang standar nasional (terpisah dari rombongan belajar).
                                    </p>
                                </div>

                                <div>
                                    <InputLabel htmlFor="admission_date" value="Tanggal Diterima / Masuk" />
                                    <TextInput
                                        id="admission_date"
                                        type="date"
                                        className="mt-1 block w-full text-xs"
                                        value={form.data.admission_date}
                                        onChange={(e) => form.setData('admission_date', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Orang Tua & Wali */}
                    {step === 3 && (
                        <div className="space-y-4">
                            {/* Ayah */}
                            <div className="rounded-2xl border border-gray-200 bg-gray-50/50 p-4 space-y-3">
                                <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                                    Data Ayah Kandung
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <InputLabel htmlFor="father_name" value="Nama Ayah" />
                                        <TextInput
                                            id="father_name"
                                            type="text"
                                            className="mt-1 block w-full text-xs"
                                            placeholder="Nama lengkap ayah..."
                                            value={form.data.father_name}
                                            onChange={(e) => form.setData('father_name', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="father_phone" value="No. Telepon / WhatsApp Ayah" />
                                        <TextInput
                                            id="father_phone"
                                            type="text"
                                            className="mt-1 block w-full text-xs font-mono"
                                            placeholder="0812..."
                                            value={form.data.father_phone}
                                            onChange={(e) => form.setData('father_phone', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Ibu */}
                            <div className="rounded-2xl border border-gray-200 bg-gray-50/50 p-4 space-y-3">
                                <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider">
                                    Data Ibu Kandung
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <InputLabel htmlFor="mother_name" value="Nama Ibu" />
                                        <TextInput
                                            id="mother_name"
                                            type="text"
                                            className="mt-1 block w-full text-xs"
                                            placeholder="Nama lengkap ibu..."
                                            value={form.data.mother_name}
                                            onChange={(e) => form.setData('mother_name', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="mother_phone" value="No. Telepon / WhatsApp Ibu" />
                                        <TextInput
                                            id="mother_phone"
                                            type="text"
                                            className="mt-1 block w-full text-xs font-mono"
                                            placeholder="0813..."
                                            value={form.data.mother_phone}
                                            onChange={(e) => form.setData('mother_phone', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Wali & Kontak Darurat */}
                            <div className="rounded-2xl border border-amber-200 bg-amber-50/30 p-4 space-y-3">
                                <h4 className="font-bold text-amber-900 text-xs uppercase tracking-wider">
                                    Wali & Kontak Darurat
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <InputLabel htmlFor="emergency_contact_name" value="Nama Kontak Darurat" />
                                        <TextInput
                                            id="emergency_contact_name"
                                            type="text"
                                            className="mt-1 block w-full text-xs"
                                            placeholder="Nama keluarga terdekat..."
                                            value={form.data.emergency_contact_name}
                                            onChange={(e) =>
                                                form.setData('emergency_contact_name', e.target.value)
                                            }
                                        />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="emergency_contact_phone" value="Nomor Telepon Darurat" />
                                        <TextInput
                                            id="emergency_contact_phone"
                                            type="text"
                                            className="mt-1 block w-full text-xs font-mono"
                                            placeholder="081..."
                                            value={form.data.emergency_contact_phone}
                                            onChange={(e) =>
                                                form.setData('emergency_contact_phone', e.target.value)
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Kesehatan & Khusus */}
                    {step === 4 && (
                        <div className="space-y-4">
                            <div>
                                <InputLabel
                                    htmlFor="medical_history"
                                    value="Riwayat Kesehatan, Alergi, atau Catatan Khusus IEP"
                                />
                                <p className="text-[11px] text-gray-500 mb-1.5">
                                    Catat informasi penting seperti riwayat asma, alergi makanan/obat, kacamata, atau gaya belajar khusus siswa.
                                </p>
                                <textarea
                                    id="medical_history"
                                    rows={5}
                                    className="mt-1 block w-full rounded-2xl border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                                    placeholder="Contoh: Alergi kacang tanah; Membutuhkan materi visual grafis; Riwayat asma kambuh bila dingin."
                                    value={form.data.medical_history}
                                    onChange={(e) => form.setData('medical_history', e.target.value)}
                                />
                                <InputError message={form.errors.medical_history} className="mt-1" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/80 px-6 py-4">
                    <div className="flex items-center gap-2">
                        {step > 1 && (
                            <SecondaryButton
                                type="button"
                                onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
                                className="text-xs"
                            >
                                ← Sebelumnya
                            </SecondaryButton>
                        )}
                        {step < 4 && (
                            <SecondaryButton
                                type="button"
                                onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4)}
                                className="text-xs"
                            >
                                Selanjutnya →
                            </SecondaryButton>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <SecondaryButton type="button" onClick={onClose} className="text-xs">
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={form.processing} className="text-xs">
                            {form.processing ? 'Menyimpan...' : 'Simpan Data Siswa'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </Modal>
    );
}

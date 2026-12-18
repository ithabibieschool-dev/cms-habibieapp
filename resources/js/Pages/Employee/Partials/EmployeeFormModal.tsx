import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { Employee, Subject } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    editingEmployee: Employee | null;
    subjects: Subject[];
}

export default function EmployeeFormModal({
    show,
    onClose,
    editingEmployee,
    subjects,
}: Props) {
    const [activeSection, setActiveSection] = useState<'biodata' | 'employment' | 'subjects'>('biodata');

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm<{
        nip: string;
        nuptk: string;
        nik: string;
        name: string;
        gender: 'L' | 'P';
        type: 'guru' | 'staf' | 'kepala_sekolah' | 'konselor_bk';
        employment_status: 'tetap' | 'kontrak' | 'honorer';
        phone: string;
        email: string;
        address: string;
        join_date: string;
        is_active: boolean;
        create_user_account: boolean;
        subject_ids: number[];
    }>({
        nip: '',
        nuptk: '',
        nik: '',
        name: '',
        gender: 'L',
        type: 'guru',
        employment_status: 'tetap',
        phone: '',
        email: '',
        address: '',
        join_date: new Date().toISOString().split('T')[0],
        is_active: true,
        create_user_account: true,
        subject_ids: [],
    });

    useEffect(() => {
        if (editingEmployee) {
            setData({
                nip: editingEmployee.nip || '',
                nuptk: editingEmployee.nuptk || '',
                nik: editingEmployee.nik || '',
                name: editingEmployee.name,
                gender: editingEmployee.gender,
                type: editingEmployee.type,
                employment_status: editingEmployee.employment_status,
                phone: editingEmployee.phone || '',
                email: editingEmployee.email || '',
                address: editingEmployee.address || '',
                join_date: editingEmployee.join_date || '',
                is_active: editingEmployee.is_active,
                create_user_account: Boolean(editingEmployee.user_id),
                subject_ids: editingEmployee.subjects?.map((s) => s.id) || [],
            });
        } else {
            reset();
            setData({
                nip: '',
                nuptk: '',
                nik: '',
                name: '',
                gender: 'L',
                type: 'guru',
                employment_status: 'tetap',
                phone: '',
                email: '',
                address: '',
                join_date: new Date().toISOString().split('T')[0],
                is_active: true,
                create_user_account: true,
                subject_ids: [],
            });
        }
        clearErrors();
        setActiveSection('biodata');
    }, [editingEmployee, show]);

    const toggleSubject = (subjectId: number) => {
        const current = [...data.subject_ids];
        const index = current.indexOf(subjectId);
        if (index > -1) {
            current.splice(index, 1);
        } else {
            current.push(subjectId);
        }
        setData('subject_ids', current);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingEmployee) {
            put(route('employees.update', editingEmployee.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });
        } else {
            post(route('employees.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={handleSubmit} className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shadow-2xs">
                            {editingEmployee ? '✏️' : '👤'}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-900 leading-tight">
                                {editingEmployee ? 'Edit Data Pegawai' : 'Tambah Pegawai Baru'}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {editingEmployee ? `Memperbarui data ${editingEmployee.name}` : 'Masukkan data biodata, peran kepegawaian, dan akun login'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                    >
                        ✕
                    </button>
                </div>

                {/* Section Navigation Tabs */}
                <div className="flex items-center gap-2 mt-4 p-1 bg-slate-100/80 rounded-xl">
                    <button
                        type="button"
                        onClick={() => setActiveSection('biodata')}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                            activeSection === 'biodata'
                                ? 'bg-white text-indigo-700 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        1. Biodata & Identitas
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveSection('employment')}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                            activeSection === 'employment'
                                ? 'bg-white text-indigo-700 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        2. Kepegawaian & Akun
                    </button>
                    {data.type === 'guru' && (
                        <button
                            type="button"
                            onClick={() => setActiveSection('subjects')}
                            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                                activeSection === 'subjects'
                                    ? 'bg-white text-indigo-700 shadow-2xs'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            3. Mata Pelajaran ({data.subject_ids.length})
                        </button>
                    )}
                </div>

                {/* Form Sections */}
                <div className="mt-5 space-y-4">
                    {/* Section 1: Biodata */}
                    {activeSection === 'biodata' && (
                        <div className="space-y-4 animate-in fade-in duration-200">
                            <div>
                                <InputLabel htmlFor="name" value="Nama Lengkap & Gelar *" className="text-xs font-semibold" />
                                <TextInput
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="Contoh: Dra. Hj. Siti Aminah, M.Pd"
                                    className="mt-1 block w-full text-xs rounded-xl"
                                    required
                                />
                                <InputError message={errors.name} className="mt-1" />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <InputLabel htmlFor="nip" value="NIP (Nomor Induk Pegawai)" className="text-xs font-semibold" />
                                    <TextInput
                                        id="nip"
                                        type="text"
                                        value={data.nip}
                                        onChange={(e) => setData('nip', e.target.value)}
                                        placeholder="19800101..."
                                        className="mt-1 block w-full text-xs rounded-xl"
                                    />
                                    <InputError message={errors.nip} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="nuptk" value="NUPTK" className="text-xs font-semibold" />
                                    <TextInput
                                        id="nuptk"
                                        type="text"
                                        value={data.nuptk}
                                        onChange={(e) => setData('nuptk', e.target.value)}
                                        placeholder="16 digit NUPTK"
                                        className="mt-1 block w-full text-xs rounded-xl"
                                    />
                                    <InputError message={errors.nuptk} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="nik" value="NIK (KTP)" className="text-xs font-semibold" />
                                    <TextInput
                                        id="nik"
                                        type="text"
                                        value={data.nik}
                                        onChange={(e) => setData('nik', e.target.value)}
                                        placeholder="16 digit NIK"
                                        className="mt-1 block w-full text-xs rounded-xl"
                                    />
                                    <InputError message={errors.nik} className="mt-1" />
                                </div>
                            </div>

                            <div>
                                <InputLabel value="Jenis Kelamin *" className="text-xs font-semibold mb-1.5" />
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                                        <input
                                            type="radio"
                                            name="gender"
                                            value="L"
                                            checked={data.gender === 'L'}
                                            onChange={() => setData('gender', 'L')}
                                            className="text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <span>Laki-laki (L)</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                                        <input
                                            type="radio"
                                            name="gender"
                                            value="P"
                                            checked={data.gender === 'P'}
                                            onChange={() => setData('gender', 'P')}
                                            className="text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <span>Perempuan (P)</span>
                                    </label>
                                </div>
                                <InputError message={errors.gender} className="mt-1" />
                            </div>
                        </div>
                    )}

                    {/* Section 2: Kepegawaian & Akun */}
                    {activeSection === 'employment' && (
                        <div className="space-y-4 animate-in fade-in duration-200">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <InputLabel htmlFor="type" value="Tipe / Peran Pegawai *" className="text-xs font-semibold" />
                                    <select
                                        id="type"
                                        value={data.type}
                                        onChange={(e: any) => setData('type', e.target.value)}
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                    >
                                        <option value="guru">Guru / Pendidik</option>
                                        <option value="staf">Staf Karyawan</option>
                                        <option value="kepala_sekolah">Kepala Sekolah</option>
                                        <option value="konselor_bk">Konselor BK</option>
                                    </select>
                                    <InputError message={errors.type} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="employment_status" value="Status Kepegawaian *" className="text-xs font-semibold" />
                                    <select
                                        id="employment_status"
                                        value={data.employment_status}
                                        onChange={(e: any) => setData('employment_status', e.target.value)}
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                    >
                                        <option value="tetap">Pegawai Tetap</option>
                                        <option value="kontrak">Pegawai Kontrak</option>
                                        <option value="honorer">Guru Honorer / Paruh Waktu</option>
                                    </select>
                                    <InputError message={errors.employment_status} className="mt-1" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <InputLabel htmlFor="join_date" value="Tanggal Bergabung" className="text-xs font-semibold" />
                                    <TextInput
                                        id="join_date"
                                        type="date"
                                        value={data.join_date}
                                        onChange={(e) => setData('join_date', e.target.value)}
                                        className="mt-1 block w-full text-xs rounded-xl"
                                    />
                                    <InputError message={errors.join_date} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="phone" value="No. WhatsApp / HP" className="text-xs font-semibold" />
                                    <TextInput
                                        id="phone"
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="08xxxxxxxxxx"
                                        className="mt-1 block w-full text-xs rounded-xl"
                                    />
                                    <InputError message={errors.phone} className="mt-1" />
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="email" value="Alamat Email (Digunakan untuk Akun Login)" className="text-xs font-semibold" />
                                <TextInput
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="nama@sekolah.sch.id"
                                    className="mt-1 block w-full text-xs rounded-xl"
                                />
                                <InputError message={errors.email} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="address" value="Alamat Lengkap Tempat Tinggal" className="text-xs font-semibold" />
                                <textarea
                                    id="address"
                                    rows={2}
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    placeholder="Alamat domisili lengkap..."
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                <InputError message={errors.address} className="mt-1" />
                            </div>

                            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <Checkbox
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                    />
                                    <span className="text-xs font-bold text-slate-800">
                                        Status Pegawai Aktif
                                    </span>
                                </label>

                                <label className="flex items-center gap-2.5 cursor-pointer">
                                    <Checkbox
                                        checked={data.create_user_account}
                                        onChange={(e) => setData('create_user_account', e.target.checked)}
                                    />
                                    <div>
                                        <span className="text-xs font-bold text-indigo-700 block">
                                            {editingEmployee ? 'Sinkronkan Akun Pengguna Sistem' : 'Buat Akun Pengguna Otomatis untuk Login'}
                                        </span>
                                        <span className="text-[11px] text-slate-500">
                                            Pegawai akan memiliki akun login dengan email di atas dan sandi bawaan sistem.
                                        </span>
                                    </div>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Section 3: Mata Pelajaran */}
                    {activeSection === 'subjects' && data.type === 'guru' && (
                        <div className="space-y-3 animate-in fade-in duration-200">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                <span className="text-xs font-bold text-slate-800">
                                    Pilih Mata Pelajaran Binaan Guru ({data.subject_ids.length} dipilih)
                                </span>
                                <span className="text-[10px] text-slate-400">
                                    Centang mata pelajaran yang diampu oleh pendidik ini
                                </span>
                            </div>

                            <div className="max-h-60 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 p-1">
                                {subjects.map((sub) => {
                                    const isChecked = data.subject_ids.includes(sub.id);
                                    return (
                                        <label
                                            key={sub.id}
                                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                                                isChecked
                                                    ? 'border-indigo-400 bg-indigo-50/70 text-indigo-900 shadow-2xs font-bold'
                                                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => toggleSubject(sub.id)}
                                                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                            />
                                            <div className="text-xs truncate">
                                                <span>{sub.name}</span>
                                                <span className="text-[10px] text-slate-400 font-mono ml-1.5">
                                                    ({sub.code})
                                                </span>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2">
                        {activeSection !== 'biodata' && (
                            <SecondaryButton
                                type="button"
                                onClick={() => setActiveSection(activeSection === 'subjects' ? 'employment' : 'biodata')}
                                className="text-xs rounded-xl"
                            >
                                &larr; Kembali
                            </SecondaryButton>
                        )}
                        {activeSection === 'biodata' && (
                            <SecondaryButton
                                type="button"
                                onClick={() => setActiveSection('employment')}
                                className="text-xs rounded-xl text-indigo-600 font-bold"
                            >
                                Lanjut ke Kepegawaian &rarr;
                            </SecondaryButton>
                        )}
                        {activeSection === 'employment' && data.type === 'guru' && (
                            <SecondaryButton
                                type="button"
                                onClick={() => setActiveSection('subjects')}
                                className="text-xs rounded-xl text-indigo-600 font-bold"
                            >
                                Pilih Mata Pelajaran &rarr;
                            </SecondaryButton>
                        )}
                    </div>

                    <div className="flex items-center gap-2.5">
                        <SecondaryButton type="button" onClick={onClose} className="text-xs rounded-xl">
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={processing}
                            className="text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs font-bold"
                        >
                            {processing ? 'Menyimpan...' : editingEmployee ? 'Perbarui Pegawai' : 'Simpan Pegawai'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </Modal>
    );
}

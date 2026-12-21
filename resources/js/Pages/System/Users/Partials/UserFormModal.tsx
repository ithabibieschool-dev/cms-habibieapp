import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { LinkableEmployeeOption, LinkableStudentOption, UserItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { useEffect, useMemo, useState } from 'react';

interface Props {
    show: boolean;
    editingUser: UserItem | null;
    roles: string[];
    linkableEmployees?: LinkableEmployeeOption[];
    linkableStudents?: LinkableStudentOption[];
    onClose: () => void;
}

export default function UserFormModal({
    show,
    editingUser,
    roles,
    linkableEmployees = [],
    linkableStudents = [],
    onClose,
}: Props) {
    const [childSearch, setChildSearch] = useState('');

    const form = useForm<{
        name: string;
        email: string;
        password: string;
        role: string;
        employee_id: string | number;
        student_id: string | number;
        child_student_ids: number[];
    }>({
        name: '',
        email: '',
        password: '',
        role: roles[0] || 'Guru',
        employee_id: '',
        student_id: '',
        child_student_ids: [],
    });

    useEffect(() => {
        if (show) {
            form.clearErrors();
            setChildSearch('');
            if (editingUser) {
                form.setData({
                    name: editingUser.name,
                    email: editingUser.email,
                    password: '',
                    role:
                        editingUser.roles && editingUser.roles.length > 0
                            ? editingUser.roles[0].name
                            : roles[0] || 'Guru',
                    employee_id: editingUser.employee?.id || '',
                    student_id: editingUser.student?.id || '',
                    child_student_ids: editingUser.children?.map((c) => c.id) || [],
                });
            } else {
                form.reset();
                form.setData({
                    name: '',
                    email: '',
                    password: '',
                    role: roles[0] || 'Guru',
                    employee_id: '',
                    student_id: '',
                    child_student_ids: [],
                });
            }
        }
    }, [show, editingUser]);

    const isStudentRole = form.data.role === 'Siswa';
    const isParentRole = form.data.role === 'Orang Tua';

    const filteredChildrenOptions = useMemo(() => {
        const term = childSearch.trim().toLowerCase();
        if (!term) return linkableStudents;
        return linkableStudents.filter(
            (s) =>
                s.name.toLowerCase().includes(term) ||
                (s.nis || '').toLowerCase().includes(term) ||
                (s.nisn || '').toLowerCase().includes(term)
        );
    }, [linkableStudents, childSearch]);

    const toggleChildStudent = (studentId: number) => {
        const exists = form.data.child_student_ids.includes(studentId);
        const next = exists
            ? form.data.child_student_ids.filter((id) => id !== studentId)
            : [...form.data.child_student_ids, studentId];
        form.setData('child_student_ids', next);
    };

    const handleRoleChange = (nextRole: string) => {
        form.setData((prev) => ({
            ...prev,
            role: nextRole,
            employee_id: nextRole === 'Siswa' || nextRole === 'Orang Tua' ? '' : prev.employee_id,
            student_id: nextRole === 'Siswa' ? prev.student_id : '',
            child_student_ids: nextRole === 'Orang Tua' ? prev.child_student_ids : [],
        }));
    };

    const handleEmployeeChange = (val: string) => {
        const selected = linkableEmployees.find((emp) => String(emp.id) === val);
        form.setData((prev) => ({
            ...prev,
            employee_id: val,
            name: !editingUser && !prev.name && selected ? selected.name : prev.name,
        }));
    };

    const handleStudentChange = (val: string) => {
        const selected = linkableStudents.find((stu) => String(stu.id) === val);
        form.setData((prev) => ({
            ...prev,
            student_id: val,
            name: !editingUser && !prev.name && selected ? selected.name : prev.name,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingUser) {
            form.put(route('users.update', editingUser.id), {
                onSuccess: () => onClose(),
            });
        } else {
            form.post(route('users.store'), {
                onSuccess: () => onClose(),
            });
        }
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[88vh] overflow-y-auto">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
                    {editingUser ? 'Ubah Data Pengguna' : 'Tambah Pengguna Baru'}
                </h3>

                <div>
                    <InputLabel htmlFor="user_modal_role" value="Peran Akses (Role)" />
                    <select
                        id="user_modal_role"
                        value={form.data.role}
                        onChange={(e) => handleRoleChange(e.target.value)}
                        className="mt-1 block w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 shadow-2xs"
                        required
                    >
                        {roles.map((r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ))}
                    </select>
                    <InputError message={form.errors.role} className="mt-1" />
                </div>

                {/* Penautan Akun ke Guru/Pegawai, Siswa, atau Anak (Orang Tua) */}
                {isStudentRole ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-1.5">
                        <InputLabel htmlFor="user_modal_student" value="Hubungkan ke Data Siswa" />
                        <select
                            id="user_modal_student"
                            value={form.data.student_id}
                            onChange={(e) => handleStudentChange(e.target.value)}
                            className="mt-1 block w-full text-xs rounded-xl border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">-- Tidak Terhubung --</option>
                            {linkableStudents.map((stu) => {
                                const linkedOther = stu.user_id && stu.user_id !== editingUser?.id;
                                return (
                                    <option key={stu.id} value={stu.id}>
                                        {stu.name}
                                        {stu.nisn || stu.nis ? ` (${stu.nisn || stu.nis})` : ''}
                                        {linkedOther ? ' [Sudah punya akun]' : ''}
                                    </option>
                                );
                            })}
                        </select>
                        <p className="text-[11px] text-amber-800">
                            Akun siswa yang terhubung akan otomatis menampilkan jadwal, materi, nilai, dan presensi siswa tersebut.
                        </p>
                        <InputError message={form.errors.student_id} className="mt-1" />
                    </div>
                ) : isParentRole ? (
                    <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <InputLabel value="Hubungkan ke Data Anak (Siswa)" />
                            <span className="text-[11px] font-semibold text-rose-700">
                                {form.data.child_student_ids.length} dipilih
                            </span>
                        </div>
                        <TextInput
                            type="text"
                            value={childSearch}
                            onChange={(e) => setChildSearch(e.target.value)}
                            placeholder="Cari nama / NIS siswa..."
                            className="block w-full text-xs py-1.5"
                        />
                        <div className="max-h-36 overflow-y-auto rounded-xl border border-rose-200/80 bg-white divide-y divide-slate-100">
                            {filteredChildrenOptions.length === 0 ? (
                                <div className="p-3 text-center text-[11px] text-slate-400">
                                    Siswa tidak ditemukan
                                </div>
                            ) : (
                                filteredChildrenOptions.map((stu) => (
                                    <label
                                        key={stu.id}
                                        className="flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-50 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={form.data.child_student_ids.includes(stu.id)}
                                            onChange={() => toggleChildStudent(stu.id)}
                                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <span className="font-medium text-slate-800">{stu.name}</span>
                                        {(stu.nisn || stu.nis) && (
                                            <span className="text-[10px] text-slate-400">
                                                ({stu.nisn || stu.nis})
                                            </span>
                                        )}
                                    </label>
                                ))
                            )}
                        </div>
                        <InputError message={form.errors.child_student_ids} className="mt-1" />
                    </div>
                ) : (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-1.5">
                        <InputLabel htmlFor="user_modal_employee" value="Hubungkan ke Data Guru / Pegawai" />
                        <select
                            id="user_modal_employee"
                            value={form.data.employee_id}
                            onChange={(e) => handleEmployeeChange(e.target.value)}
                            className="mt-1 block w-full text-xs rounded-xl border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">-- Tidak Terhubung --</option>
                            {linkableEmployees.map((emp) => {
                                const linkedOther = emp.user_id && emp.user_id !== editingUser?.id;
                                return (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name}
                                        {emp.type ? ` (${emp.type})` : ''}
                                        {emp.nip ? ` - ${emp.nip}` : ''}
                                        {linkedOther ? ' [Sudah punya akun]' : ''}
                                    </option>
                                );
                            })}
                        </select>
                        <p className="text-[11px] text-emerald-800">
                            Menghubungkan akun dengan profil Guru/Pegawai agar jadwal mengajar, wali kelas, LKPD, dan slip gaji sinkron otomatis.
                        </p>
                        <InputError message={form.errors.employee_id} className="mt-1" />
                    </div>
                )}

                <div>
                    <InputLabel htmlFor="user_modal_name" value="Nama Lengkap" />
                    <TextInput
                        id="user_modal_name"
                        type="text"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        className="mt-1 block w-full text-xs"
                        placeholder="Contoh: Muhammad Budi Pratama"
                        required
                    />
                    <InputError message={form.errors.name} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor="user_modal_email" value="Alamat Email" />
                    <TextInput
                        id="user_modal_email"
                        type="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        className="mt-1 block w-full text-xs"
                        placeholder="budi@sekolah.sch.id"
                        required
                    />
                    <InputError message={form.errors.email} className="mt-1" />
                </div>

                {!editingUser && (
                    <div>
                        <InputLabel htmlFor="user_modal_password" value="Kata Sandi Awal" />
                        <TextInput
                            id="user_modal_password"
                            type="password"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            className="mt-1 block w-full text-xs"
                            placeholder="Minimal 8 karakter"
                            required
                        />
                        <InputError message={form.errors.password} className="mt-1" />
                    </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={form.processing} className="text-xs">
                        {form.processing ? 'Menyimpan...' : 'Simpan Pengguna'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

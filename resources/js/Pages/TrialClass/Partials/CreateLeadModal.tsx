import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AcademicYear, GradeLevel } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    academicYears: AcademicYear[];
    gradeLevels: GradeLevel[];
}

export default function CreateLeadModal({ show, onClose, academicYears, gradeLevels }: Props) {
    const form = useForm({
        academic_year_id: academicYears.find((ay) => ay.is_active)?.id || academicYears[0]?.id || '',
        target_grade_level_id: gradeLevels[0]?.id || '',
        student_name: '',
        gender: 'L' as 'L' | 'P',
        birth_date: '',
        learning_type: 'reguler',
        parent_name: '',
        parent_phone: '',
        parent_email: '',
        child_interests: '',
        special_needs: '',
        source: 'Walk-in / Telepon',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('trial-classes.store'), {
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={submit} className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">
                        Pendaftaran Calon Siswa Trial Class
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                    >
                        &times;
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <InputLabel value="Tahun Akademik Target *" />
                        <select
                            value={form.data.academic_year_id}
                            onChange={(e) => form.setData('academic_year_id', Number(e.target.value))}
                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                        >
                            {academicYears.map((ay) => (
                                <option key={ay.id} value={ay.id}>
                                    {ay.name} {ay.is_active ? '(Aktif)' : ''}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.academic_year_id} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Jenjang Target Masuk *" />
                        <select
                            value={form.data.target_grade_level_id}
                            onChange={(e) => form.setData('target_grade_level_id', Number(e.target.value))}
                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                        >
                            {gradeLevels.map((g) => (
                                <option key={g.id} value={g.id}>
                                    {g.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.target_grade_level_id} className="mt-1" />
                    </div>

                    <div className="sm:col-span-2">
                        <InputLabel value="Nama Lengkap Calon Siswa *" />
                        <TextInput
                            value={form.data.student_name}
                            onChange={(e) => form.setData('student_name', e.target.value)}
                            placeholder="Contoh: Muhammad Rayyan"
                            className="w-full mt-1"
                            required
                        />
                        <InputError message={form.errors.student_name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Jenis Kelamin *" />
                        <div className="flex items-center gap-4 mt-2">
                            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                <input
                                    type="radio"
                                    name="gender"
                                    checked={form.data.gender === 'L'}
                                    onChange={() => form.setData('gender', 'L')}
                                    className="text-indigo-600 focus:ring-indigo-500"
                                />
                                Laki-laki
                            </label>
                            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                <input
                                    type="radio"
                                    name="gender"
                                    checked={form.data.gender === 'P'}
                                    onChange={() => form.setData('gender', 'P')}
                                    className="text-indigo-600 focus:ring-indigo-500"
                                />
                                Perempuan
                            </label>
                        </div>
                    </div>

                    <div>
                        <InputLabel value="Tanggal Lahir" />
                        <TextInput
                            type="date"
                            value={form.data.birth_date}
                            onChange={(e) => form.setData('birth_date', e.target.value)}
                            className="w-full mt-1"
                        />
                    </div>

                    <div>
                        <InputLabel value="Nama Orang Tua / Wali *" />
                        <TextInput
                            value={form.data.parent_name}
                            onChange={(e) => form.setData('parent_name', e.target.value)}
                            placeholder="Nama ayah / ibu"
                            className="w-full mt-1"
                            required
                        />
                        <InputError message={form.errors.parent_name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Nomor WhatsApp Ortu *" />
                        <TextInput
                            value={form.data.parent_phone}
                            onChange={(e) => form.setData('parent_phone', e.target.value)}
                            placeholder="08xxxxxxxxxx"
                            className="w-full mt-1"
                            required
                        />
                        <InputError message={form.errors.parent_phone} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Email Orang Tua" />
                        <TextInput
                            type="email"
                            value={form.data.parent_email}
                            onChange={(e) => form.setData('parent_email', e.target.value)}
                            placeholder="email@gmail.com"
                            className="w-full mt-1"
                        />
                    </div>

                    <div>
                        <InputLabel value="Sumber Informasi / Referensi" />
                        <TextInput
                            value={form.data.source}
                            onChange={(e) => form.setData('source', e.target.value)}
                            placeholder="Instagram, Rekomendasi Teman, Brosur, dll"
                            className="w-full mt-1"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <InputLabel value="Minat, Bakat, atau Hobi Anak" />
                        <textarea
                            value={form.data.child_interests}
                            onChange={(e) => form.setData('child_interests', e.target.value)}
                            placeholder="Misal: Sangat menyukai robotik, menggambar, mudah aktif secara fisik, dll"
                            rows={2}
                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <InputLabel value="Kebutuhan Khusus / Catatan Pendampingan" />
                        <textarea
                            value={form.data.special_needs}
                            onChange={(e) => form.setData('special_needs', e.target.value)}
                            placeholder="Misal: Pemalu pada pertemuan pertama, ada riwayat alergi tertentu, dll"
                            rows={2}
                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                    <SecondaryButton onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={form.processing}>
                        {form.processing ? 'Menyimpan...' : 'Simpan Pendaftaran'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}


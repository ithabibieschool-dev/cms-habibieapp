import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import {
    GradeLevel,
    LearningType,
    SchoolBranch,
    SchoolClass,
    StudentStatus,
} from '@/types';
import React, { FormEventHandler } from 'react';

interface StudentEditModalProps {
    show: boolean;
    onClose: () => void;
    onSubmit: FormEventHandler;
    editForm: any;
    branches: SchoolBranch[];
    classes: SchoolClass[];
    gradeLevels?: GradeLevel[];
}

export default function StudentEditModal({
    show,
    onClose,
    onSubmit,
    editForm,
    branches,
    classes,
    gradeLevels,
}: StudentEditModalProps) {
    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={onSubmit} className="p-6">
                <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Edit Data Buku Induk Siswa</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Perbarui informasi biodata, kelas, jalur belajar, atau data orang tua.</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="mt-4 max-h-[70vh] overflow-y-auto pr-1 space-y-4">
                    {/* Section Identitas */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Identitas Pokok Siswa</h4>

                        <div>
                            <InputLabel htmlFor="edit_name" value="Nama Lengkap Siswa *" />
                            <TextInput
                                id="edit_name"
                                type="text"
                                className="mt-1 block w-full text-sm"
                                value={editForm.data.name}
                                onChange={(e) => editForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={editForm.errors.name} className="mt-1" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="edit_gender" value="Jenis Kelamin *" />
                                <select
                                    id="edit_gender"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={editForm.data.gender}
                                    onChange={(e) => editForm.setData('gender', e.target.value as 'L' | 'P')}
                                >
                                    <option value="L">Laki-laki (L)</option>
                                    <option value="P">Perempuan (P)</option>
                                </select>
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_religion" value="Agama" />
                                <select
                                    id="edit_religion"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={editForm.data.religion}
                                    onChange={(e) => editForm.setData('religion', e.target.value)}
                                >
                                    <option value="Islam">Islam</option>
                                    <option value="Kristen">Kristen</option>
                                    <option value="Katolik">Katolik</option>
                                    <option value="Hindu">Hindu</option>
                                    <option value="Buddha">Buddha</option>
                                    <option value="Khonghucu">Khonghucu</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <InputLabel htmlFor="edit_nisn" value="NISN" />
                                <TextInput
                                    id="edit_nisn"
                                    type="text"
                                    className="mt-1 block w-full font-mono text-sm"
                                    value={editForm.data.nisn}
                                    onChange={(e) => editForm.setData('nisn', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_nis" value="NIS" />
                                <TextInput
                                    id="edit_nis"
                                    type="text"
                                    className="mt-1 block w-full font-mono text-sm"
                                    value={editForm.data.nis}
                                    onChange={(e) => editForm.setData('nis', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_blood_type" value="Gol. Darah" />
                                <TextInput
                                    id="edit_blood_type"
                                    type="text"
                                    className="mt-1 block w-full text-sm uppercase"
                                    placeholder="A / B / AB / O"
                                    value={editForm.data.blood_type}
                                    onChange={(e) => editForm.setData('blood_type', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="edit_birth_place" value="Tempat Lahir" />
                                <TextInput
                                    id="edit_birth_place"
                                    type="text"
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.birth_place}
                                    onChange={(e) => editForm.setData('birth_place', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_birth_date" value="Tanggal Lahir" />
                                <TextInput
                                    id="edit_birth_date"
                                    type="date"
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.birth_date}
                                    onChange={(e) => editForm.setData('birth_date', e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_address" value="Alamat Domisili" />
                            <textarea
                                id="edit_address"
                                rows={2}
                                className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={editForm.data.address}
                                onChange={(e) => editForm.setData('address', e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Section Kelas & Jalur */}
                    <div className="space-y-3 pt-3 border-t border-gray-100">
                        <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Kelas & Status Akademik</h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            <div>
                                <InputLabel htmlFor="edit_branch_id" value="Cabang / Unit" />
                                <select
                                    id="edit_branch_id"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={editForm.data.school_branch_id || ''}
                                    onChange={(e) =>
                                        editForm.setData('school_branch_id', e.target.value ? Number(e.target.value) : null)
                                    }
                                >
                                    <option value="">-- Cabang Default / Pusat --</option>
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name} ({b.code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_class_id" value="Rombel / Kelas" />
                                <select
                                    id="edit_class_id"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={editForm.data.current_class_id || ''}
                                    onChange={(e) =>
                                        editForm.setData('current_class_id', e.target.value ? Number(e.target.value) : null)
                                    }
                                >
                                    <option value="">-- Belum Dialokasikan --</option>
                                    {classes.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name} {c.grade_level ? `(${c.grade_level.name})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_grade_level_id" value="Tingkatan Akademik (Standar Nasional)" />
                                <select
                                    id="edit_grade_level_id"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={editForm.data.grade_level_id || ''}
                                    onChange={(e) =>
                                        editForm.setData('grade_level_id', e.target.value ? Number(e.target.value) : null)
                                    }
                                >
                                    <option value="">-- Belum Ditentukan --</option>
                                    {(gradeLevels || []).map((gl) => (
                                        <option key={gl.id} value={gl.id}>
                                            {gl.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_learning_type" value="Jalur Belajar" />
                                <select
                                    id="edit_learning_type"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={editForm.data.learning_type}
                                    onChange={(e) => editForm.setData('learning_type', e.target.value as LearningType)}
                                >
                                    <option value="reguler">Reguler</option>
                                    <option value="homeschooling">Homeschooling</option>
                                </select>
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_status" value="Status Siswa" />
                                <select
                                    id="edit_status"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={editForm.data.status}
                                    onChange={(e) => editForm.setData('status', e.target.value as StudentStatus)}
                                >
                                    <option value="aktif">Aktif</option>
                                    <option value="calon_siswa">Calon Siswa</option>
                                    <option value="lulus">Lulus</option>
                                    <option value="mutasi">Mutasi / Pindah</option>
                                    <option value="drop_out">Drop Out</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section Orang Tua & Kontak */}
                    <div className="space-y-3 pt-3 border-t border-gray-100">
                        <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Data Orang Tua & Kontak</h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="edit_father_name" value="Nama Ayah" />
                                <TextInput
                                    id="edit_father_name"
                                    type="text"
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.father_name}
                                    onChange={(e) => editForm.setData('father_name', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_father_phone" value="No. WhatsApp Ayah" />
                                <TextInput
                                    id="edit_father_phone"
                                    type="text"
                                    className="mt-1 block w-full text-sm font-mono"
                                    value={editForm.data.father_phone}
                                    onChange={(e) => editForm.setData('father_phone', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="edit_mother_name" value="Nama Ibu" />
                                <TextInput
                                    id="edit_mother_name"
                                    type="text"
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.mother_name}
                                    onChange={(e) => editForm.setData('mother_name', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_mother_phone" value="No. WhatsApp Ibu" />
                                <TextInput
                                    id="edit_mother_phone"
                                    type="text"
                                    className="mt-1 block w-full text-sm font-mono"
                                    value={editForm.data.mother_phone}
                                    onChange={(e) => editForm.setData('mother_phone', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="edit_emergency_name" value="Nama Kontak Darurat" />
                                <TextInput
                                    id="edit_emergency_name"
                                    type="text"
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.emergency_contact_name}
                                    onChange={(e) => editForm.setData('emergency_contact_name', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_emergency_phone" value="No. Telepon Darurat" />
                                <TextInput
                                    id="edit_emergency_phone"
                                    type="text"
                                    className="mt-1 block w-full text-sm font-mono"
                                    value={editForm.data.emergency_contact_phone}
                                    onChange={(e) => editForm.setData('emergency_contact_phone', e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="edit_medical_history" value="Riwayat Penyakit & Catatan Khusus" />
                            <textarea
                                id="edit_medical_history"
                                rows={2}
                                className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                placeholder="Catat informasi alergi, riwayat medis, atau gaya belajar khusus..."
                                value={editForm.data.medical_history}
                                onChange={(e) => editForm.setData('medical_history', e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={editForm.processing}>
                        {editForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

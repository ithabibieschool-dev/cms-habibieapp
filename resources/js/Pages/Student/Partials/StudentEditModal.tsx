import IndonesiaAddressFields from '@/Components/IndonesiaAddressFields';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import ParentPersonFields from '@/Components/ParentPersonFields';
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
            <form onSubmit={onSubmit} className="flex max-h-[88vh] flex-col overflow-hidden p-5 sm:p-6">
                <div className="shrink-0 flex items-center justify-between pb-3 border-b border-gray-100">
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

                <div className="mt-4 flex-1 overflow-y-auto pr-1 space-y-4">
                    {Object.keys(editForm.errors || {}).length > 0 && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                            <p className="font-bold">Gagal memperbarui data siswa. Periksa kembali isian berikut:</p>
                            <ul className="mt-1 list-disc list-inside space-y-0.5">
                                {Object.values(editForm.errors as Record<string, string>).map((err, idx) => (
                                    <li key={idx}>{err}</li>
                                ))}
                            </ul>
                        </div>
                    )}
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
                                <InputLabel htmlFor="edit_nipd" value="NIPD" />
                                <TextInput
                                    id="edit_nipd"
                                    type="text"
                                    className="mt-1 block w-full font-mono text-sm"
                                    value={editForm.data.nipd || ''}
                                    onChange={(e) => editForm.setData('nipd', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <div className="sm:col-span-2">
                                <InputLabel htmlFor="edit_kk_number" value="No. Kartu Keluarga (KK)" />
                                <TextInput
                                    id="edit_kk_number"
                                    type="text"
                                    maxLength={20}
                                    className="mt-1 block w-full font-mono text-sm"
                                    value={editForm.data.kk_number || ''}
                                    onChange={(e) => editForm.setData('kk_number', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_child_order" value="Anak Ke-" />
                                <TextInput
                                    id="edit_child_order"
                                    type="number"
                                    min={1}
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.child_order || ''}
                                    onChange={(e) => editForm.setData('child_order', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_siblings_count" value="Jml Saudara" />
                                <TextInput
                                    id="edit_siblings_count"
                                    type="number"
                                    min={0}
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.siblings_count ?? ''}
                                    onChange={(e) => editForm.setData('siblings_count', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                            <div>
                                <InputLabel htmlFor="edit_weight_kg" value="Berat Badan (kg)" />
                                <TextInput
                                    id="edit_weight_kg"
                                    type="number"
                                    step="0.1"
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.weight_kg || ''}
                                    onChange={(e) => editForm.setData('weight_kg', e.target.value)}
                                />
                            </div>
                            <div>
                                <InputLabel htmlFor="edit_height_cm" value="Tinggi Badan (cm)" />
                                <TextInput
                                    id="edit_height_cm"
                                    type="number"
                                    step="0.1"
                                    className="mt-1 block w-full text-sm"
                                    value={editForm.data.height_cm || ''}
                                    onChange={(e) => editForm.setData('height_cm', e.target.value)}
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

                        <IndonesiaAddressFields
                            idPrefix="edit_student"
                            showCoordinates={true}
                            values={{
                                address: editForm.data.address || '',
                                province_code: editForm.data.province_code || '',
                                province_name: editForm.data.province_name || '',
                                regency_code: editForm.data.regency_code || '',
                                regency_name: editForm.data.regency_name || '',
                                district_code: editForm.data.district_code || '',
                                district_name: editForm.data.district_name || '',
                                village_code: editForm.data.village_code || '',
                                village_name: editForm.data.village_name || '',
                                hamlet: editForm.data.hamlet || '',
                                postal_code: editForm.data.postal_code || '',
                                latitude: editForm.data.latitude || '',
                                longitude: editForm.data.longitude || '',
                                distance_to_school_km: editForm.data.distance_to_school_km || '',
                            }}
                            onPatch={(patch) => editForm.setData((prev: any) => ({ ...prev, ...patch }))}
                            errors={editForm.errors}
                        />
                    </div>

                    {/* Section Kelas & Jalur */}
                    <div className="space-y-3 pt-3 border-t border-gray-100">
                        <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Kelas &amp; Status Akademik</h4>

                        <div className="rounded-xl border border-gray-200 bg-slate-50/70 p-3.5 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <InputLabel htmlFor="edit_branch_id" value="Cabang / Unit" />
                                    <select
                                        id="edit_branch_id"
                                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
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
                                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={editForm.data.current_class_id || ''}
                                        onChange={(e) => {
                                            const nextClassId = e.target.value ? Number(e.target.value) : null;
                                            editForm.setData((prev: any) => ({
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
                                        <option value="">-- Belum Dialokasikan --</option>
                                        {classes.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name} {c.grade_level ? `(${c.grade_level.name})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <InputLabel htmlFor="edit_grade_level_id" value="Tingkatan Akademik" />
                                    <select
                                        id="edit_grade_level_id"
                                        className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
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
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-gray-200/70">
                                <div>
                                    <InputLabel htmlFor="edit_learning_type" value="Jalur Pembelajaran" />
                                    <select
                                        id="edit_learning_type"
                                        className="mt-1 block w-full rounded-md border-gray-300 text-xs font-semibold shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={editForm.data.learning_type}
                                        onChange={(e) => editForm.setData('learning_type', e.target.value as LearningType)}
                                    >
                                        <option value="reguler">Reguler (Tatap Muka)</option>
                                        <option value="homeschooling">Homeschooling (Mandiri)</option>
                                    </select>
                                </div>
                                <div>
                                    <InputLabel htmlFor="edit_status" value="Status Akademik Siswa" />
                                    <select
                                        id="edit_status"
                                        className="mt-1 block w-full rounded-md border-gray-300 text-xs font-semibold shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={editForm.data.status}
                                        onChange={(e) => editForm.setData('status', e.target.value as StudentStatus)}
                                    >
                                        <option value="aktif">Aktif</option>
                                        <option value="belum_ada_kelas">Belum Ada Kelas</option>
                                        <option value="calon_siswa">Calon Siswa</option>
                                        <option value="lulus">Lulus</option>
                                        <option value="mutasi">Mutasi / Pindah</option>
                                        <option value="dropout">Drop Out</option>
                                    </select>
                                </div>
                                <div className="sm:col-span-2">
                                    <InputLabel htmlFor="edit_previous_school" value="Sekolah Asal" />
                                    <TextInput
                                        id="edit_previous_school"
                                        type="text"
                                        className="mt-1 block w-full text-xs"
                                        placeholder="Nama TK / SD / SMP asal..."
                                        value={editForm.data.previous_school || ''}
                                        onChange={(e) => editForm.setData('previous_school', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section Orang Tua & Kontak */}
                    <div className="space-y-3 pt-3 border-t border-gray-100">
                        <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Data Orang Tua &amp; Kontak</h4>

                        <ParentPersonFields
                            title="Data Ayah Kandung"
                            idPrefix="edit_father"
                            accentClass="text-indigo-800"
                            values={{
                                name: editForm.data.father_name || '',
                                phone: editForm.data.father_phone || '',
                                nik: editForm.data.father_nik || '',
                                birth_year: editForm.data.father_birth_year || '',
                                education: editForm.data.father_education || '',
                                occupation: editForm.data.father_occupation || '',
                                income: editForm.data.father_income || '',
                            }}
                            onChange={(field, val) => editForm.setData(`father_${field}`, val)}
                            errors={{
                                name: editForm.errors?.father_name,
                                phone: editForm.errors?.father_phone,
                                nik: editForm.errors?.father_nik,
                                birth_year: editForm.errors?.father_birth_year,
                                education: editForm.errors?.father_education,
                                occupation: editForm.errors?.father_occupation,
                                income: editForm.errors?.father_income,
                            }}
                        />

                        <ParentPersonFields
                            title="Data Ibu Kandung"
                            idPrefix="edit_mother"
                            accentClass="text-rose-800"
                            values={{
                                name: editForm.data.mother_name || '',
                                phone: editForm.data.mother_phone || '',
                                nik: editForm.data.mother_nik || '',
                                birth_year: editForm.data.mother_birth_year || '',
                                education: editForm.data.mother_education || '',
                                occupation: editForm.data.mother_occupation || '',
                                income: editForm.data.mother_income || '',
                            }}
                            onChange={(field, val) => editForm.setData(`mother_${field}`, val)}
                            errors={{
                                name: editForm.errors?.mother_name,
                                phone: editForm.errors?.mother_phone,
                                nik: editForm.errors?.mother_nik,
                                birth_year: editForm.errors?.mother_birth_year,
                                education: editForm.errors?.mother_education,
                                occupation: editForm.errors?.mother_occupation,
                                income: editForm.errors?.mother_income,
                            }}
                        />

                        <ParentPersonFields
                            title="Data Wali Siswa (Opsional)"
                            idPrefix="edit_guardian"
                            accentClass="text-slate-700"
                            values={{
                                name: editForm.data.guardian_name || '',
                                phone: editForm.data.guardian_phone || '',
                                nik: editForm.data.guardian_nik || '',
                                birth_year: editForm.data.guardian_birth_year || '',
                                education: editForm.data.guardian_education || '',
                                occupation: editForm.data.guardian_occupation || '',
                                income: editForm.data.guardian_income || '',
                            }}
                            onChange={(field, val) => editForm.setData(`guardian_${field}`, val)}
                            errors={{
                                name: editForm.errors?.guardian_name,
                                phone: editForm.errors?.guardian_phone,
                                nik: editForm.errors?.guardian_nik,
                                birth_year: editForm.errors?.guardian_birth_year,
                                education: editForm.errors?.guardian_education,
                                occupation: editForm.errors?.guardian_occupation,
                                income: editForm.errors?.guardian_income,
                            }}
                        />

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

                <div className="mt-4 shrink-0 flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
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

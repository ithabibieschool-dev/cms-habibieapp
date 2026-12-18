import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { router, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

export interface EffectiveSubjectItem {
    subject_id: number;
    subject_name: string;
    subject_code: string;
    category_name?: string | null;
    curriculum_category_name?: string | null;
    school_class_id?: number | null;
    school_class_name: string;
    grade_level_id?: number | null;
    grade_level_name?: string | null;
    hours_per_week: number;
    is_override: boolean;
    enrollment_id?: number | null;
    replaced_subject_name?: string | null;
    notes?: string | null;
}

export interface AvailableClassOption {
    id: number;
    name: string;
    grade_level_id?: number | null;
    grade_levels?: Array<{ id: number; name: string; level_number: number }>;
    class_subjects?: Array<{
        id: number;
        subject_id: number;
        hours_per_week: number;
        subject?: { id: number; name: string; code: string; hours_per_week?: number } | null;
    }>;
}

interface Props {
    studentId: number;
    effectiveSubjects: EffectiveSubjectItem[];
    availableClasses: AvailableClassOption[];
    embedded?: boolean;
}

export default function StudentSubjectPlacementPanel({
    studentId,
    effectiveSubjects = [],
    availableClasses = [],
    embedded = false,
}: Props) {
    const [showModal, setShowModal] = useState(false);

    const form = useForm({
        enrollment_type: 'cross_class' as 'cross_class' | 'exempt',
        replaced_subject_id: '' as string | number,
        target_school_class_id: '' as string | number,
        subject_id: '' as string | number,
        target_grade_level_id: '' as string | number,
        notes: '',
    });

    const selectedTargetClass = availableClasses.find((c) => c.id === Number(form.data.target_school_class_id));
    const targetClassSubjects = selectedTargetClass?.class_subjects || [];

    const openOverrideModal = (replacedSubjectId?: number) => {
        const firstOtherClass = availableClasses[0];
        form.setData({
            enrollment_type: 'cross_class',
            replaced_subject_id: replacedSubjectId ?? '',
            target_school_class_id: firstOtherClass?.id ?? '',
            subject_id: firstOtherClass?.class_subjects?.[0]?.subject_id ?? '',
            target_grade_level_id: firstOtherClass?.grade_levels?.[0]?.id ?? firstOtherClass?.grade_level_id ?? '',
            notes: '',
        });
        setShowModal(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(route('students.subject-enrollments.store', studentId), {
            preserveScroll: true,
            onSuccess: () => setShowModal(false),
        });
    };

    const handleRemoveOverride = (enrollmentId: number) => {
        if (confirm('Kembalikan mata pelajaran ini ke default kelas induk siswa?')) {
            router.delete(route('students.subject-enrollments.destroy', [studentId, enrollmentId]), {
                preserveScroll: true,
            });
        }
    };

    return (
        <div
            className={
                embedded
                    ? 'space-y-4'
                    : 'bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm space-y-4'
            }
        >
            <div
                className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
                    embedded ? '' : 'border-b border-gray-100 pb-4'
                }`}
            >
                {!embedded ? (
                    <div>
                        <h3 className="text-base font-bold text-gray-900">
                            Penempatan Mata Pelajaran &amp; Lintas Kelas
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Secara default mengikuti seluruh mapel kelas induk. Gunakan tombol ubah jika siswa mengikuti mapel tertentu di kelas/tingkatan lain.
                        </p>
                    </div>
                ) : (
                    <div className="text-xs text-slate-500">
                        Total <strong className="text-slate-700">{effectiveSubjects.length}</strong> mata pelajaran aktif
                    </div>
                )}
                <PrimaryButton type="button" onClick={() => openOverrideModal()} className="text-xs shrink-0">
                    + Atur Lintas Kelas / Pengecualian
                </PrimaryButton>
            </div>

            {effectiveSubjects.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-xs text-gray-400">
                    Belum ada daftar mata pelajaran kelas untuk siswa ini. Atur daftar mapel kelas terlebih dahulu di menu Master Akademik.
                </div>
            ) : (
                <div className={`overflow-x-auto ${embedded ? 'max-h-[55vh] overflow-y-auto rounded-xl border border-slate-200' : ''}`}>
                    <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                            <tr>
                                <th className="px-3 py-2.5">Mata Pelajaran</th>
                                <th className="px-3 py-2.5">Kelompok</th>
                                <th className="px-3 py-2.5">Kelas Diikuti</th>
                                <th className="px-3 py-2.5">Jam/Mgg</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="px-3 py-2.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {effectiveSubjects.map((item, idx) => (
                                <tr key={`${item.subject_id}-${idx}`} className={item.is_override ? 'bg-amber-50/40' : ''}>
                                    <td className="px-3 py-2.5 font-semibold text-gray-900">
                                        {item.subject_name}{' '}
                                        <span className="font-mono text-[11px] text-indigo-600">({item.subject_code})</span>
                                        {item.replaced_subject_name && (
                                            <div className="text-[11px] font-normal text-amber-700">
                                                Menggantikan: {item.replaced_subject_name}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-3 py-2.5 text-gray-500">
                                        {item.curriculum_category_name ? `${item.curriculum_category_name} • ` : ''}
                                        {item.category_name || '-'}
                                    </td>
                                    <td className="px-3 py-2.5 font-medium text-gray-800">
                                        {item.school_class_name}
                                        {item.grade_level_name ? ` (${item.grade_level_name})` : ''}
                                    </td>
                                    <td className="px-3 py-2.5">{item.hours_per_week} Jam</td>
                                    <td className="px-3 py-2.5">
                                        {item.is_override ? (
                                            <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                                Lintas Kelas
                                            </span>
                                        ) : (
                                            <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                Default Kelas
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2.5 text-right">
                                        {item.is_override && item.enrollment_id ? (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveOverride(item.enrollment_id!)}
                                                className="text-xs font-semibold text-rose-600 hover:underline"
                                            >
                                                Kembalikan ke Default
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => openOverrideModal(item.subject_id)}
                                                className="text-xs font-semibold text-indigo-600 hover:underline"
                                            >
                                                Ubah / Lintas Kelas
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal show={showModal} onClose={() => setShowModal(false)} maxWidth="lg">
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        Atur Penempatan Mapel Khusus / Lintas Kelas
                    </h3>

                    <div className="space-y-3 text-xs">
                        <div>
                            <label className="block font-semibold text-gray-700 mb-1">Jenis Penempatan</label>
                            <select
                                value={form.data.enrollment_type}
                                onChange={(e) => form.setData('enrollment_type', e.target.value as 'cross_class' | 'exempt')}
                                className="w-full rounded-lg border-gray-300 text-xs"
                            >
                                <option value="cross_class">Ikut Mapel di Kelas / Tingkatan Lain</option>
                                <option value="exempt">Dibebaskan / Tidak Mengikuti Mapel Kelas Induk</option>
                            </select>
                        </div>

                        <div>
                            <label className="block font-semibold text-gray-700 mb-1">
                                Mapel Kelas Induk yang Diganti / Dilepas (Opsional)
                            </label>
                            <select
                                value={form.data.replaced_subject_id}
                                onChange={(e) => form.setData('replaced_subject_id', e.target.value)}
                                className="w-full rounded-lg border-gray-300 text-xs"
                            >
                                <option value="">-- Tambah Mapel Lintas Kelas Tanpa Mengganti --</option>
                                {effectiveSubjects
                                    .filter((s) => !s.is_override)
                                    .map((s) => (
                                        <option key={s.subject_id} value={s.subject_id}>
                                            {s.subject_name} ({s.subject_code})
                                        </option>
                                    ))}
                            </select>
                        </div>

                        {form.data.enrollment_type === 'cross_class' && (
                            <>
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-1">Kelas Tujuan</label>
                                    <select
                                        required
                                        value={form.data.target_school_class_id}
                                        onChange={(e) => {
                                            const clsId = e.target.value;
                                            const cls = availableClasses.find((c) => c.id === Number(clsId));
                                            form.setData((prev) => ({
                                                ...prev,
                                                target_school_class_id: clsId,
                                                subject_id: cls?.class_subjects?.[0]?.subject_id ?? '',
                                                target_grade_level_id: cls?.grade_levels?.[0]?.id ?? cls?.grade_level_id ?? '',
                                            }));
                                        }}
                                        className="w-full rounded-lg border-gray-300 text-xs"
                                    >
                                        <option value="">-- Pilih Kelas Tujuan --</option>
                                        {availableClasses.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-semibold text-gray-700 mb-1">Mapel yang Diikuti di Kelas Tujuan</label>
                                    <select
                                        required
                                        value={form.data.subject_id}
                                        onChange={(e) => form.setData('subject_id', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 text-xs"
                                    >
                                        <option value="">-- Pilih Mapel di Kelas Tujuan --</option>
                                        {targetClassSubjects.map((cs) => (
                                            <option key={cs.subject_id} value={cs.subject_id}>
                                                {cs.subject?.name || 'Mapel'} ({cs.subject?.code || '-'})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block font-semibold text-gray-700 mb-1">Catatan (Opsional)</label>
                            <input
                                type="text"
                                value={form.data.notes}
                                onChange={(e) => form.setData('notes', e.target.value)}
                                placeholder="Misal: Siswa akselerasi mengikuti Matematika 4-6 di kelas 4A"
                                className="w-full rounded-lg border-gray-300 text-xs"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                        <SecondaryButton type="button" onClick={() => setShowModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={form.processing}>
                            {form.processing ? 'Menyimpan...' : 'Simpan Penempatan'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

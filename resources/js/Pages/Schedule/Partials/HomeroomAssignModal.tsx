import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Employee, SchoolClass } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    schoolClass: SchoolClass | null;
    teachers: Employee[];
    onClose: () => void;
}

export default function HomeroomAssignModal({
    show,
    schoolClass,
    teachers,
    onClose,
}: Props) {
    const form = useForm({
        employee_id: '' as number | '' | null,
    });

    useEffect(() => {
        if (show && schoolClass) {
            form.setData({
                employee_id: schoolClass.homeroom_teacher_id || '',
            });
        }
    }, [show, schoolClass]);

    if (!schoolClass) return null;

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('schedules.assign-homeroom', schoolClass.id), {
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                        Penetapan Wali Kelas - {schoolClass.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Pilih guru pendidik yang akan bertanggung jawab sebagai wali kelas rombel ini.
                    </p>
                </div>

                <div>
                    <label htmlFor="homeroom_employee_id" className="block text-xs font-bold text-slate-700 mb-1">
                        Pilih Guru Wali Kelas:
                    </label>
                    <select
                        id="homeroom_employee_id"
                        value={form.data.employee_id || ''}
                        onChange={(e) =>
                            form.setData('employee_id', e.target.value ? Number(e.target.value) : null)
                        }
                        className="w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                    >
                        <option value="">-- Batalkan / Kosongkan Wali Kelas --</option>
                        {teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.name} {t.nip ? `(${t.nip})` : ''}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={form.processing} className="text-xs">
                        {form.processing ? 'Menyimpan...' : 'Simpan Wali Kelas'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

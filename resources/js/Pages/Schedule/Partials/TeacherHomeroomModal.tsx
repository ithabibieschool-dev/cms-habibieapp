import Checkbox from '@/Components/Checkbox';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Employee, SchoolClass } from '@/types';
import { router } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

interface Props {
    show: boolean;
    teacher: Employee | null;
    classes: SchoolClass[];
    onClose: () => void;
}

export default function TeacherHomeroomModal({
    show,
    teacher,
    classes,
    onClose,
}: Props) {
    const [selectedClassIds, setSelectedClassIdList] = useState<number[]>([]);
    const [search, setSearch] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (show && teacher) {
            const ids =
                teacher.homeroom_classes && teacher.homeroom_classes.length > 0
                    ? teacher.homeroom_classes.map((c) => c.id)
                    : teacher.homeroom_class
                    ? [teacher.homeroom_class.id]
                    : [];
            setSelectedClassIdList(ids);
            setSearch('');
        }
    }, [show, teacher]);

    if (!teacher) return null;

    const filteredClasses = classes.filter((cls) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            cls.name.toLowerCase().includes(q) ||
            (cls.grade_level?.name || '').toLowerCase().includes(q) ||
            (cls.homeroom_teacher?.name || '').toLowerCase().includes(q)
        );
    });

    const toggleClass = (classId: number) => {
        setSelectedClassIdList((prev) =>
            prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
        );
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        setSubmitting(true);

        router.post(
            route('schedules.assign-teacher-homerooms', teacher.id),
            { school_class_ids: selectedClassIds },
            {
                preserveScroll: true,
                onSuccess: () => onClose(),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                        Penugasan Wali Kelas - {teacher.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Centang satu atau lebih rombongan belajar (kelas) yang diampu oleh guru ini sebagai wali kelas.
                    </p>
                </div>

                <div>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama kelas, jenjang, atau wali saat ini..."
                        className="w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>

                <div className="max-h-72 overflow-y-auto pr-1 divide-y divide-slate-100">
                    {filteredClasses.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-400">
                            Tidak ada kelas yang cocok dengan pencarian.
                        </div>
                    ) : (
                        filteredClasses.map((cls) => {
                            const isChecked = selectedClassIds.includes(cls.id);
                            const currentWali = cls.homeroom_teacher?.name;
                            const isOtherWali = currentWali && cls.homeroom_teacher_id !== teacher.id;
                            return (
                                <label
                                    key={cls.id}
                                    className="flex items-center justify-between py-2.5 px-2 hover:bg-slate-50 rounded-xl cursor-pointer transition select-none"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <Checkbox
                                            checked={isChecked}
                                            onChange={() => toggleClass(cls.id)}
                                        />
                                        <div>
                                            <span className="text-xs font-bold text-slate-900 block">
                                                Kelas {cls.name}
                                            </span>
                                            <span className="text-[10px] text-slate-500">
                                                {cls.grade_level ? `Tingkat ${cls.grade_level.name}` : 'Umum'}
                                                {isOtherWali ? ` • Wali saat ini: ${currentWali}` : ''}
                                            </span>
                                        </div>
                                    </div>
                                    <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                            isChecked
                                                ? 'bg-indigo-100 text-indigo-800'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        {isChecked ? 'Wali Kelas' : 'Tidak'}
                                    </span>
                                </label>
                            );
                        })
                    )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">
                        Terpilih: <strong>{selectedClassIds.length}</strong> Kelas
                    </span>
                    <div className="flex items-center gap-2">
                        <SecondaryButton type="button" onClick={onClose} className="text-xs">
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={submitting} className="text-xs">
                            {submitting ? 'Menyimpan...' : 'Simpan Wali Kelas'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </Modal>
    );
}

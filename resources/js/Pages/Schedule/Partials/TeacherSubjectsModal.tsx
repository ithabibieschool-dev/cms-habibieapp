import Checkbox from '@/Components/Checkbox';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Employee, Subject } from '@/types';
import { router } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

interface Props {
    show: boolean;
    teacher: Employee | null;
    subjects: Subject[];
    onClose: () => void;
}

export default function TeacherSubjectsModal({
    show,
    teacher,
    subjects,
    onClose,
}: Props) {
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [search, setSearch] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (show && teacher) {
            const currentIds = teacher.subjects ? teacher.subjects.map((s) => s.id) : [];
            setSelectedIds(currentIds);
            setSearch('');
        }
    }, [show, teacher]);

    if (!teacher) return null;

    const filteredSubjects = subjects.filter((sub) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            sub.name.toLowerCase().includes(q) ||
            sub.code.toLowerCase().includes(q) ||
            (sub.type || '').toLowerCase().includes(q)
        );
    });

    const toggleSubject = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            route('schedules.assign-subjects', teacher.id),
            { subject_ids: selectedIds },
            {
                onSuccess: () => {
                    setSubmitting(false);
                    onClose();
                },
                onError: () => {
                    setSubmitting(false);
                },
            }
        );
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                        Penugasan Mata Pelajaran - {teacher.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Centang mata pelajaran kurikulum yang dapat diampu oleh guru ini.
                    </p>
                </div>

                <div>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama mapel, kode, atau tipe..."
                        className="w-full rounded-xl border-slate-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>

                <div className="max-h-72 overflow-y-auto pr-1 divide-y divide-slate-100">
                    {filteredSubjects.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-400">
                            Tidak ada mata pelajaran yang cocok dengan pencarian.
                        </div>
                    ) : (
                        filteredSubjects.map((sub) => {
                        const isChecked = selectedIds.includes(sub.id);
                        return (
                            <label
                                key={sub.id}
                                className="flex items-center justify-between py-2.5 px-2 hover:bg-slate-50 rounded-xl cursor-pointer transition select-none"
                            >
                                <div className="flex items-center gap-2.5">
                                    <Checkbox
                                        checked={isChecked}
                                        onChange={() => toggleSubject(sub.id)}
                                    />
                                    <div>
                                        <span className="text-xs font-bold text-slate-900 block">
                                            {sub.name}
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-mono">
                                            Kode: {sub.code} &bull; Tipe: {sub.type || 'Wajib'}
                                        </span>
                                    </div>
                                </div>
                                <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                        isChecked
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    {isChecked ? 'Diampu' : 'Non-aktif'}
                                </span>
                            </label>
                        );
                    })
                    )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">
                        Terpilih: <strong>{selectedIds.length}</strong> Mapel
                    </span>

                    <div className="flex items-center gap-2">
                        <SecondaryButton type="button" onClick={onClose} className="text-xs">
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={submitting} className="text-xs">
                            {submitting ? 'Menyimpan...' : 'Simpan Mapel Binaan'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </Modal>
    );
}

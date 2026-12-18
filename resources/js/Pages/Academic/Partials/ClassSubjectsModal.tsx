import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { SchoolClass, Subject } from '@/types';
import { router } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    schoolClass: SchoolClass | null;
    subjects: Subject[];
}

interface SelectedSubjectRow {
    subject_id: number;
    grade_level_id: number | '';
    hours_per_week: number;
    is_active: boolean;
}

export default function ClassSubjectsModal({ show, onClose, schoolClass, subjects }: Props) {
    const [rows, setRows] = useState<Record<number, SelectedSubjectRow>>({});
    const [search, setSearch] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!schoolClass) return;
        const map: Record<number, SelectedSubjectRow> = {};
        (schoolClass.class_subjects || []).forEach((cs) => {
            map[cs.subject_id] = {
                subject_id: cs.subject_id,
                grade_level_id: cs.grade_level_id || '',
                hours_per_week: cs.hours_per_week || 2,
                is_active: cs.is_active ?? true,
            };
        });
        setRows(map);
        setSearch('');
    }, [schoolClass, show]);

    if (!schoolClass) return null;

    const classGrades =
        schoolClass.grade_levels && schoolClass.grade_levels.length > 0
            ? schoolClass.grade_levels
            : schoolClass.grade_level
            ? [schoolClass.grade_level]
            : [];

    const filteredSubjects = subjects
        .filter((s) => {
            if (schoolClass.school_branch_id && s.school_branch_id && s.school_branch_id !== schoolClass.school_branch_id) {
                return false;
            }
            const q = search.trim().toLowerCase();
            if (!q) return true;
            return s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q);
        })
        .sort((a, b) => {
            const aSelected = rows[a.id] ? 1 : 0;
            const bSelected = rows[b.id] ? 1 : 0;
            if (aSelected !== bSelected) return bSelected - aSelected;
            return a.name.localeCompare(b.name);
        });

    const toggleSubject = (subj: Subject) => {
        setRows((prev) => {
            const next = { ...prev };
            if (next[subj.id]) {
                delete next[subj.id];
            } else {
                next[subj.id] = {
                    subject_id: subj.id,
                    grade_level_id: classGrades[0]?.id || '',
                    hours_per_week: subj.hours_per_week || 2,
                    is_active: true,
                };
            }
            return next;
        });
    };

    const handleAutofill = () => {
        router.post(
            route('academic.classes.subjects.autofill', schoolClass.id),
            {},
            { preserveScroll: true, onSuccess: () => onClose() }
        );
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const items = Object.values(rows).map((r) => ({
            subject_id: r.subject_id,
            grade_level_id: r.grade_level_id === '' ? null : Number(r.grade_level_id),
            hours_per_week: r.hours_per_week,
            is_active: r.is_active,
        }));

        router.post(
            route('academic.classes.subjects.sync', schoolClass.id),
            { items },
            {
                preserveScroll: true,
                onSuccess: () => onClose(),
                onFinish: () => setSaving(false),
            }
        );
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="3xl">
            <form onSubmit={handleSave} className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-gray-900">
                            Mata Pelajaran Kelas: {schoolClass.name}
                        </h3>
                        <p className="text-xs text-gray-500">
                            Daftar mata pelajaran default yang berlaku untuk seluruh siswa di kelas ini ({Object.keys(rows).length} dipilih).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleAutofill}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition"
                    >
                        ✨ Isi Otomatis dari Tingkatan
                    </button>
                </div>

                <div>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari kode atau nama mata pelajaran..."
                        className="w-full rounded-lg border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>

                <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100">
                    {filteredSubjects.length === 0 ? (
                        <div className="p-6 text-center text-xs text-gray-400">
                            Tidak ada mata pelajaran aktif yang sesuai.
                        </div>
                    ) : (
                        filteredSubjects.map((subj) => {
                            const selected = rows[subj.id];
                            return (
                                <div
                                    key={subj.id}
                                    className={`p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                                        selected ? 'bg-indigo-50/40' : 'hover:bg-gray-50'
                                    }`}
                                >
                                    <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(selected)}
                                            onChange={() => toggleSubject(subj)}
                                            className="mt-0.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div>
                                            <div className="font-semibold text-gray-900">
                                                {subj.name}{' '}
                                                <span className="font-mono text-[11px] text-indigo-600">({subj.code})</span>
                                            </div>
                                            <div className="text-[11px] text-gray-500">
                                                {subj.category?.curriculum_category?.name ? `${subj.category.curriculum_category.name} • ` : ''}
                                                {subj.category?.name || 'Tanpa Kategori'}
                                            </div>
                                        </div>
                                    </label>

                                    {selected && (
                                        <div className="flex items-center gap-2 shrink-0">
                                            {classGrades.length > 0 && (
                                                <select
                                                    value={selected.grade_level_id}
                                                    onChange={(e) =>
                                                        setRows((prev) => ({
                                                            ...prev,
                                                            [subj.id]: {
                                                                ...prev[subj.id],
                                                                grade_level_id: e.target.value ? Number(e.target.value) : '',
                                                            },
                                                        }))
                                                    }
                                                    className="rounded-lg border-gray-300 text-xs py-1 px-2"
                                                >
                                                    <option value="">Semua Tingkatan Kelas</option>
                                                    {classGrades.map((g) => (
                                                        <option key={g.id} value={g.id}>
                                                            {g.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                            <div className="flex items-center gap-1">
                                                <input
                                                    type="number"
                                                    min={1}
                                                    max={20}
                                                    value={selected.hours_per_week}
                                                    onChange={(e) =>
                                                        setRows((prev) => ({
                                                            ...prev,
                                                            [subj.id]: {
                                                                ...prev[subj.id],
                                                                hours_per_week: parseInt(e.target.value, 10) || 1,
                                                            },
                                                        }))
                                                    }
                                                    className="w-16 rounded-lg border-gray-300 text-xs py-1 px-2 text-center"
                                                />
                                                <span className="text-[11px] text-gray-500">Jam/mgg</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={saving}>
                        {saving ? 'Menyimpan...' : 'Simpan Mapel Kelas'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

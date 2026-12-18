import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { EvaluationCriterionItem } from '../Index';
import EvaluationCriterionModal from './EvaluationCriterionModal';

interface EvaluationCriteriaTabProps {
    evaluationCriteria: EvaluationCriterionItem[];
    canManageCriteria: boolean;
    onSuccess: (message: string) => void;
}

export default function EvaluationCriteriaTab({
    evaluationCriteria,
    canManageCriteria,
    onSuccess,
}: EvaluationCriteriaTabProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCriterion, setEditingCriterion] = useState<EvaluationCriterionItem | null>(null);

    const activeCriteria = evaluationCriteria.filter((c) => c.is_active);
    const totalActiveWeight = activeCriteria.reduce((sum, c) => sum + Number(c.weight), 0);

    const handleOpenCreate = () => {
        setEditingCriterion(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (criterion: EvaluationCriterionItem) => {
        setEditingCriterion(criterion);
        setIsModalOpen(true);
    };

    const handleDelete = (criterion: EvaluationCriterionItem) => {
        if (!confirm(`Hapus poin evaluasi '${criterion.name}'?`)) return;

        router.delete(route('evaluation-criteria.destroy', criterion.id), {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess('Poin evaluasi berhasil dihapus.');
            },
        });
    };

    return (
        <div className="space-y-6">
            {/* Header & Bobot */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div>
                    <h3 className="text-base font-bold text-slate-900">
                        Daftar Poin Evaluasi &amp; Rubrik Penilaian Siswa
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Poin evaluasi ini otomatis menjadi acuan bagi guru dalam menilai siswa di setiap sesi KBM harian.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${
                            totalActiveWeight === 100
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                    >
                        Total Bobot Aktif: {totalActiveWeight}% {totalActiveWeight === 100 ? '✓ Ideal (100%)' : '⚠️ Disarankan 100%'}
                    </div>

                    {canManageCriteria && (
                        <button
                            type="button"
                            onClick={handleOpenCreate}
                            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                        >
                            + Tambah Kriteria
                        </button>
                    )}
                </div>
            </div>

            {/* Kartu Daftar Kriteria */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {evaluationCriteria.map((c) => (
                    <div
                        key={c.id}
                        className={`p-4 rounded-2xl border transition ${
                            c.is_active
                                ? 'bg-white border-slate-200/80 shadow-xs'
                                : 'bg-slate-50 border-slate-200 opacity-60'
                        }`}
                    >
                        <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h4 className="font-bold text-slate-900 text-sm">{c.name}</h4>
                                    {c.code && (
                                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-bold">
                                            [{c.code}]
                                        </span>
                                    )}
                                </div>
                                <span
                                    className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                        c.is_active
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-slate-100 text-slate-500 border-slate-200'
                                    }`}
                                >
                                    {c.is_active ? 'Aktif Digunakan' : 'Nonaktif'}
                                </span>
                            </div>

                            <div className="text-right">
                                <span className="text-lg font-black text-indigo-700">
                                    {c.weight}%
                                </span>
                                <div className="text-[10px] text-slate-400 font-medium">Bobot Penilaian</div>
                            </div>
                        </div>

                        {c.description ? (
                            <p className="text-xs text-slate-600 leading-relaxed mb-2">
                                {c.description}
                            </p>
                        ) : (
                            <p className="text-xs text-slate-400 italic mb-2">
                                Tidak ada deskripsi panduan.
                            </p>
                        )}

                        {c.default_narrative_template && (
                            <div className="text-[11px] text-indigo-700 bg-indigo-50/70 p-2 rounded-lg border border-indigo-100 mb-3">
                                <strong className="font-semibold">Templat Narasi Draf:</strong> {c.default_narrative_template}
                            </div>
                        )}

                        {canManageCriteria && (
                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 text-xs">
                                <button
                                    type="button"
                                    onClick={() => handleOpenEdit(c)}
                                    className="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold transition cursor-pointer"
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(c)}
                                    className="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold transition cursor-pointer"
                                >
                                    Hapus
                                </button>
                            </div>
                        )}
                    </div>
                ))}
                {evaluationCriteria.length === 0 && (
                    <div className="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
                        Belum ada poin evaluasi siswa. Klik '+ Tambah Kriteria' untuk membuat rubrik baru.
                    </div>
                )}
            </div>

            {/* Modal Tambah / Edit */}
            <EvaluationCriterionModal
                isOpen={isModalOpen}
                criterion={editingCriterion}
                totalCriteriaCount={evaluationCriteria.length}
                onClose={() => setIsModalOpen(false)}
                onSuccess={onSuccess}
            />
        </div>
    );
}


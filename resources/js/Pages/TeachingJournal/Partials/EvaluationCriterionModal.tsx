import React, { FormEvent, useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { EvaluationCriterionItem } from '../Index';

interface EvaluationCriterionModalProps {
    isOpen: boolean;
    criterion: EvaluationCriterionItem | null;
    totalCriteriaCount: number;
    onClose: () => void;
    onSuccess: (message: string) => void;
}

export default function EvaluationCriterionModal({
    isOpen,
    criterion,
    totalCriteriaCount,
    onClose,
    onSuccess,
}: EvaluationCriterionModalProps) {
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        name: '',
        code: '',
        weight: 25,
        description: '',
        default_narrative_template: '',
        order: 1,
        is_active: true,
    });

    useEffect(() => {
        if (criterion) {
            setForm({
                name: criterion.name,
                code: criterion.code || '',
                weight: Number(criterion.weight),
                description: criterion.description || '',
                default_narrative_template: criterion.default_narrative_template || '',
                order: criterion.order,
                is_active: criterion.is_active,
            });
        } else {
            setForm({
                name: '',
                code: '',
                weight: 25,
                description: '',
                default_narrative_template: '',
                order: totalCriteriaCount + 1,
                is_active: true,
            });
        }
    }, [criterion, isOpen, totalCriteriaCount]);

    if (!isOpen) return null;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setSaving(true);

        if (criterion) {
            router.put(route('evaluation-criteria.update', criterion.id), form, {
                preserveScroll: true,
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    onClose();
                    onSuccess('Poin evaluasi berhasil diperbarui.');
                },
            });
        } else {
            router.post(route('evaluation-criteria.store'), form, {
                preserveScroll: true,
                onFinish: () => setSaving(false),
                onSuccess: () => {
                    onClose();
                    onSuccess('Poin evaluasi baru berhasil ditambahkan.');
                },
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                        {criterion ? 'Edit Poin Evaluasi Siswa' : 'Tambah Poin Evaluasi Baru'}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 font-bold text-lg p-1 cursor-pointer"
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                            Nama Poin Evaluasi <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="Contoh: Kedisiplinan & Ketepatan Waktu"
                            className="w-full rounded-xl border-slate-300 text-xs"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Kode Singkat</label>
                            <input
                                type="text"
                                value={form.code}
                                onChange={(e) => setForm({ ...form, code: e.target.value })}
                                placeholder="DISIPLIN"
                                className="w-full rounded-xl border-slate-300 text-xs uppercase font-mono"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                                Bobot (%) <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                step="1"
                                value={form.weight}
                                onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })}
                                className="w-full rounded-xl border-slate-300 text-xs font-bold"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                            Deskripsi Panduan Penilaian (Pedoman Guru)
                        </label>
                        <textarea
                            rows={2}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Jelaskan aspek yang dinilai agar guru memiliki acuan seragam saat memberi nilai..."
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                            Templat Narasi Bawaan / Draf Cepat (Opsional)
                        </label>
                        <textarea
                            rows={2}
                            value={form.default_narrative_template}
                            onChange={(e) => setForm({ ...form, default_narrative_template: e.target.value })}
                            placeholder="Gunakan variabel: :student, :criterion, :score."
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                        <p className="text-[10px] text-slate-400 mt-0.5">
                            Variabel: <code className="text-indigo-600">:student</code> (nama siswa), <code className="text-indigo-600">:criterion</code> (kriteria), <code className="text-indigo-600">:score</code> (nilai).
                        </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="font-semibold text-slate-700">Aktifkan untuk penilaian guru</span>
                        </label>

                        <div className="flex items-center gap-1.5">
                            <span className="text-slate-400">Urutan:</span>
                            <input
                                type="number"
                                value={form.order}
                                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                                className="w-14 rounded-lg border-slate-300 text-xs text-center py-1 px-1"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50 transition cursor-pointer shadow-xs"
                        >
                            {saving ? 'Menyimpan...' : 'Simpan Poin Evaluasi'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { TrialClassItem, TrialRecommendation } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    trialClass: TrialClassItem | null;
    initialStatus?: 'selesai' | 'dibatalkan';
}

export default function FeedbackModal({ show, onClose, trialClass, initialStatus = 'selesai' }: Props) {
    const form = useForm({
        teacher_notes: '',
        recommendation: 'recommended' as TrialRecommendation,
        observation_score: 85,
        status: initialStatus as 'selesai' | 'tidak_hadir' | 'dibatalkan',
    });

    useEffect(() => {
        if (trialClass) {
            form.setData({
                teacher_notes: trialClass.teacher_notes || '',
                recommendation: (trialClass.recommendation as TrialRecommendation) || 'recommended',
                observation_score: trialClass.observation_score || 85,
                status: initialStatus,
            });
            form.clearErrors();
        }
    }, [trialClass, initialStatus]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!trialClass) return;
        form.patch(route('trial-classes.feedback', trialClass.id), {
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={submit} className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            {form.data.status === 'selesai'
                                ? 'Tindak Lanjut: Lanjut ke Observasi Selesai'
                                : 'Tindak Lanjut: Tandai Tidak Lanjut'}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Calon Siswa: <strong>{trialClass?.student_name}</strong> ({trialClass?.registration_number}) | Guru: {trialClass?.assigned_teacher?.name || '-'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                    >
                        &times;
                    </button>
                </div>

                <div className="space-y-4">
                    {/* Pilihan Keputusan Status */}
                    <div>
                        <InputLabel value="Keputusan Alur Trial Class *" />
                        <div className="grid grid-cols-2 gap-2 mt-1.5">
                            <button
                                type="button"
                                onClick={() => form.setData('status', 'selesai')}
                                className={`py-2 px-3 rounded-xl text-xs font-bold border text-left transition flex items-center gap-2 ${
                                    form.data.status === 'selesai'
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                <span>✓ Lanjut ke Fase Selesai</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => form.setData('status', 'dibatalkan')}
                                className={`py-2 px-3 rounded-xl text-xs font-bold border text-left transition flex items-center gap-2 ${
                                    form.data.status !== 'selesai'
                                        ? 'border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-500/20'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                                <span>✕ Tidak Lanjut</span>
                            </button>
                        </div>
                    </div>

                    {form.data.status === 'selesai' ? (
                        <>
                            <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-xs text-emerald-800">
                                Calon siswa akan dipindahkan ke tahap <strong>3. Observasi Selesai</strong> sehingga Anda dapat segera membuat Surat Penawaran Biaya Pendidikan.
                            </div>

                            <div>
                                <InputLabel value="Rekomendasi Penerimaan *" />
                                <select
                                    value={form.data.recommendation}
                                    onChange={(e) => form.setData('recommendation', e.target.value as TrialRecommendation)}
                                    className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1 font-semibold"
                                >
                                    <option value="recommended">✓ Sangat Direkomendasikan (Cocok)</option>
                                    <option value="recommended_with_notes">⚠️ Direkomendasikan dengan Catatan Pendampingan</option>
                                    <option value="not_recommended">✕ Belum Direkomendasikan</option>
                                </select>
                            </div>

                            <div>
                                <InputLabel value="Skor Observasi (1 - 100) *" />
                                <TextInput
                                    type="number"
                                    min={1}
                                    max={100}
                                    value={form.data.observation_score}
                                    onChange={(e) => form.setData('observation_score', Number(e.target.value))}
                                    className="w-full mt-1"
                                    required
                                />
                            </div>

                            <div>
                                <InputLabel value="Catatan Evaluasi Guru Pendamping" />
                                <textarea
                                    value={form.data.teacher_notes}
                                    onChange={(e) => form.setData('teacher_notes', e.target.value)}
                                    rows={3}
                                    placeholder="Tuliskan catatan interaksi, respon instruksi, minat anak, atau kesimpulan observasi..."
                                    className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                                />
                                <InputError message={form.errors.teacher_notes} className="mt-1" />
                            </div>
                        </>
                    ) : (
                        <div className="space-y-3 p-3.5 bg-rose-50/60 rounded-xl border border-rose-200/80">
                            <div>
                                <InputLabel value="Kategori Tidak Lanjut *" />
                                <div className="flex items-center gap-4 mt-1.5">
                                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="feedback_drop_status"
                                            value="dibatalkan"
                                            checked={form.data.status === 'dibatalkan'}
                                            onChange={() => form.setData('status', 'dibatalkan')}
                                            className="h-3.5 w-3.5 text-rose-600 focus:ring-rose-500"
                                        />
                                        <span>Batal / Mengundurkan Diri</span>
                                    </label>
                                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="feedback_drop_status"
                                            value="tidak_hadir"
                                            checked={form.data.status === 'tidak_hadir'}
                                            onChange={() => form.setData('status', 'tidak_hadir')}
                                            className="h-3.5 w-3.5 text-rose-600 focus:ring-rose-500"
                                        />
                                        <span>Siswa Tidak Hadir</span>
                                    </label>
                                </div>
                            </div>

                            <div>
                                <InputLabel value="Catatan Alasan / Kendala *" />
                                <textarea
                                    value={form.data.teacher_notes}
                                    onChange={(e) => form.setData('teacher_notes', e.target.value)}
                                    rows={3}
                                    placeholder="Tuliskan alasan pembatalan, kendala orang tua, atau catatan tidak hadir..."
                                    className="w-full text-xs rounded-xl border-rose-200 focus:border-rose-500 focus:ring-rose-500 mt-1"
                                    required
                                />
                                <InputError message={form.errors.teacher_notes} className="mt-1" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                    <SecondaryButton onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        disabled={form.processing}
                        className={form.data.status === 'selesai' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}
                    >
                        {form.processing ? 'Menyimpan...' : form.data.status === 'selesai'
                            ? '✓ Simpan & Lanjut ke Observasi Selesai'
                            : '✕ Konfirmasi Tidak Lanjut'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

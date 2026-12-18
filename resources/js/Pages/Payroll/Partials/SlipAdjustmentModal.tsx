import { useForm } from '@inertiajs/react';
import React, { useEffect } from 'react';
import { PayrollSlipItem } from '../types';

interface Props {
    slip: PayrollSlipItem | null;
    onClose: () => void;
}

export default function SlipAdjustmentModal({ slip, onClose }: Props) {
    const slipForm = useForm({
        teaching_hours: 0,
        performance_bonus: 0,
        bonus_notes: '',
        other_deduction: 0,
        deduction_notes: '',
    });

    useEffect(() => {
        if (slip) {
            slipForm.setData({
                teaching_hours: slip.teaching_hours,
                performance_bonus: slip.performance_bonus,
                bonus_notes: slip.bonus_notes || '',
                other_deduction: slip.other_deduction,
                deduction_notes: slip.deduction_notes || '',
            });
        }
    }, [slip]);

    if (!slip) return null;

    const submitSlipUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        slipForm.put(route('payroll.slips.update', slip.id), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
                <h3 className="text-base font-bold text-slate-900 mb-1">
                    Penyesuaian Slip: {slip.employee?.name}
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                    Sesuaikan realisasi jam mengajar, bonus performa, atau potongan insidental.
                </p>

                <form onSubmit={submitSlipUpdate} className="space-y-3 text-xs">
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">Total Jam Mengajar Riil</label>
                        <input
                            type="number"
                            step="0.5"
                            value={slipForm.data.teaching_hours}
                            onChange={(e) => slipForm.setData('teaching_hours', Number(e.target.value))}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                    <div>
                        <label className="block font-semibold text-emerald-700 mb-1">
                            Bonus Performa / Insentif (Rp)
                        </label>
                        <input
                            type="number"
                            value={slipForm.data.performance_bonus}
                            onChange={(e) => slipForm.setData('performance_bonus', Number(e.target.value))}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">Catatan Bonus</label>
                        <input
                            type="text"
                            value={slipForm.data.bonus_notes}
                            onChange={(e) => slipForm.setData('bonus_notes', e.target.value)}
                            placeholder="Contoh: Pembina Lomba / Lembur"
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                    <div>
                        <label className="block font-semibold text-rose-700 mb-1">Potongan Lain-lain (Rp)</label>
                        <input
                            type="number"
                            value={slipForm.data.other_deduction}
                            onChange={(e) => slipForm.setData('other_deduction', Number(e.target.value))}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">Catatan Potongan</label>
                        <input
                            type="text"
                            value={slipForm.data.deduction_notes}
                            onChange={(e) => slipForm.setData('deduction_notes', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={slipForm.processing}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition disabled:opacity-50"
                        >
                            {slipForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

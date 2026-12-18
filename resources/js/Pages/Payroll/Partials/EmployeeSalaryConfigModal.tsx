import { useForm } from '@inertiajs/react';
import React, { useEffect } from 'react';
import { EmployeeItem } from '../types';

interface Props {
    employee: EmployeeItem | null;
    onClose: () => void;
}

export default function EmployeeSalaryConfigModal({ employee, onClose }: Props) {
    const configForm = useForm({
        employee_id: 0,
        base_salary: 0,
        teaching_rate_per_hour: 0,
        transport_allowance: 0,
        meal_allowance: 0,
        position_allowance: 0,
        other_allowance: 0,
        late_deduction_per_day: 0,
        absent_deduction_per_day: 0,
        bpjs_or_tax_deduction: 0,
        bank_name: '',
        bank_account_number: '',
        bank_account_holder: '',
    });

    useEffect(() => {
        if (employee) {
            const cfg = employee.payroll_config;
            configForm.setData({
                employee_id: employee.id,
                base_salary: cfg?.base_salary ?? 0,
                teaching_rate_per_hour: cfg?.teaching_rate_per_hour ?? 0,
                transport_allowance: cfg?.transport_allowance ?? 0,
                meal_allowance: cfg?.meal_allowance ?? 0,
                position_allowance: cfg?.position_allowance ?? 0,
                other_allowance: cfg?.other_allowance ?? 0,
                late_deduction_per_day: cfg?.late_deduction_per_day ?? 0,
                absent_deduction_per_day: cfg?.absent_deduction_per_day ?? 0,
                bpjs_or_tax_deduction: cfg?.bpjs_or_tax_deduction ?? 0,
                bank_name: cfg?.bank_name ?? '',
                bank_account_number: cfg?.bank_account_number ?? '',
                bank_account_holder: cfg?.bank_account_holder ?? employee.name,
            });
        }
    }, [employee]);

    if (!employee) return null;

    const submitConfig = (e: React.FormEvent) => {
        e.preventDefault();
        configForm.post(route('payroll.configs.save'), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Konfigurasi Kompensasi: {employee.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                            Atur komponen gaji pokok, tarif mengajar, tunjangan & aturan potongan.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-sm font-bold"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={submitConfig} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Gaji Pokok Bulanan (Rp)</label>
                            <input
                                type="number"
                                value={configForm.data.base_salary}
                                onChange={(e) => configForm.setData('base_salary', Number(e.target.value))}
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                                Tarif Honor Mengajar / Jam (Rp)
                            </label>
                            <input
                                type="number"
                                value={configForm.data.teaching_rate_per_hour}
                                onChange={(e) =>
                                    configForm.setData('teaching_rate_per_hour', Number(e.target.value))
                                }
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">
                                Tunjangan Transportasi (Rp)
                            </label>
                            <input
                                type="number"
                                value={configForm.data.transport_allowance}
                                onChange={(e) =>
                                    configForm.setData('transport_allowance', Number(e.target.value))
                                }
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Tunjangan Makan (Rp)</label>
                            <input
                                type="number"
                                value={configForm.data.meal_allowance}
                                onChange={(e) => configForm.setData('meal_allowance', Number(e.target.value))}
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Tunjangan Jabatan (Rp)</label>
                            <input
                                type="number"
                                value={configForm.data.position_allowance}
                                onChange={(e) =>
                                    configForm.setData('position_allowance', Number(e.target.value))
                                }
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Tunjangan Lainnya (Rp)</label>
                            <input
                                type="number"
                                value={configForm.data.other_allowance}
                                onChange={(e) => configForm.setData('other_allowance', Number(e.target.value))}
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-rose-700 mb-1">
                                Potongan Terlambat / Hari (Rp)
                            </label>
                            <input
                                type="number"
                                value={configForm.data.late_deduction_per_day}
                                onChange={(e) =>
                                    configForm.setData('late_deduction_per_day', Number(e.target.value))
                                }
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-rose-700 mb-1">
                                Potongan Alpa / Hari (Rp)
                            </label>
                            <input
                                type="number"
                                value={configForm.data.absent_deduction_per_day}
                                onChange={(e) =>
                                    configForm.setData('absent_deduction_per_day', Number(e.target.value))
                                }
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-rose-700 mb-1">
                                Potongan Tetap BPJS/Pajak (Rp)
                            </label>
                            <input
                                type="number"
                                value={configForm.data.bpjs_or_tax_deduction}
                                onChange={(e) =>
                                    configForm.setData('bpjs_or_tax_deduction', Number(e.target.value))
                                }
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Nama Bank</label>
                            <input
                                type="text"
                                value={configForm.data.bank_name}
                                onChange={(e) => configForm.setData('bank_name', e.target.value)}
                                placeholder="BCA / Mandiri / BSI"
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Nomor Rekening</label>
                            <input
                                type="text"
                                value={configForm.data.bank_account_number}
                                onChange={(e) => configForm.setData('bank_account_number', e.target.value)}
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Atas Nama Rekening</label>
                            <input
                                type="text"
                                value={configForm.data.bank_account_holder}
                                onChange={(e) => configForm.setData('bank_account_holder', e.target.value)}
                                className="w-full rounded-xl border-slate-300 text-xs"
                            />
                        </div>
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
                            disabled={configForm.processing}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition disabled:opacity-50"
                        >
                            {configForm.processing ? 'Menyimpan...' : 'Simpan Skema Gaji'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

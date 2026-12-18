import { formatCurrency, formatDate } from '@/Utils/formatters';
import { useForm } from '@inertiajs/react';
import React from 'react';
import { CashAdvanceItem, EmployeeItem } from '../types';

interface Props {
    employees: EmployeeItem[];
    cashAdvances: CashAdvanceItem[];
}

export default function PayrollCashAdvancesTab({ employees, cashAdvances }: Props) {
    const now = new Date();
    const advanceForm = useForm({
        employee_id: employees[0]?.id || 0,
        advance_date: now.toISOString().slice(0, 10),
        amount: 500000,
        monthly_deduction: 250000,
        notes: '',
    });

    const handleCreateAdvance = (e: React.FormEvent) => {
        e.preventDefault();
        advanceForm.post(route('payroll.cash-advances.store'), {
            preserveScroll: true,
            onSuccess: () => advanceForm.reset('notes'),
        });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs h-fit">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Catat Kasbon / Pinjaman Baru</h3>
                <form onSubmit={handleCreateAdvance} className="space-y-3 text-xs">
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">Pegawai</label>
                        <select
                            value={advanceForm.data.employee_id}
                            onChange={(e) => advanceForm.setData('employee_id', Number(e.target.value))}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        >
                            {employees.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">Tanggal Kasbon</label>
                        <input
                            type="date"
                            value={advanceForm.data.advance_date}
                            onChange={(e) => advanceForm.setData('advance_date', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">Nominal Pinjaman (Rp)</label>
                        <input
                            type="number"
                            min={1000}
                            value={advanceForm.data.amount}
                            onChange={(e) => advanceForm.setData('amount', Number(e.target.value))}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">Potongan Cicilan per Bulan (Rp)</label>
                        <input
                            type="number"
                            min={1000}
                            value={advanceForm.data.monthly_deduction}
                            onChange={(e) => advanceForm.setData('monthly_deduction', Number(e.target.value))}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                    <div>
                        <label className="block font-semibold text-slate-700 mb-1">Keterangan</label>
                        <textarea
                            rows={2}
                            value={advanceForm.data.notes}
                            onChange={(e) => advanceForm.setData('notes', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                            placeholder="Keperluan kasbon..."
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={advanceForm.processing}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition disabled:opacity-50"
                    >
                        {advanceForm.processing ? 'Menyimpan...' : 'Simpan Kasbon'}
                    </button>
                </form>
            </div>

            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                    <h3 className="text-sm font-bold text-slate-900">Daftar Kasbon & Sisa Pinjaman Pegawai</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3">Pegawai</th>
                                <th className="px-4 py-3">Tanggal</th>
                                <th className="px-4 py-3 text-right">Total Pinjaman</th>
                                <th className="px-4 py-3 text-right">Cicilan/Bln</th>
                                <th className="px-4 py-3 text-right">Sisa Pinjaman</th>
                                <th className="px-4 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {cashAdvances.map((adv) => (
                                <tr key={adv.id}>
                                    <td className="px-4 py-3 font-semibold text-slate-900">{adv.employee?.name}</td>
                                    <td className="px-4 py-3 text-slate-600">{formatDate(adv.advance_date)}</td>
                                    <td className="px-4 py-3 text-right">{formatCurrency(adv.amount)}</td>
                                    <td className="px-4 py-3 text-right text-amber-700">
                                        {formatCurrency(adv.monthly_deduction)}
                                    </td>
                                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                                        {formatCurrency(adv.remaining_amount)}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                                adv.status === 'active'
                                                    ? 'bg-amber-50 text-amber-700'
                                                    : adv.status === 'paid_off'
                                                      ? 'bg-emerald-50 text-emerald-700'
                                                      : 'bg-slate-100 text-slate-500'
                                            }`}
                                        >
                                            {adv.status === 'active'
                                                ? 'Aktif'
                                                : adv.status === 'paid_off'
                                                  ? 'Lunas'
                                                  : 'Batal'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {cashAdvances.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                                        Belum ada catatan kasbon karyawan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

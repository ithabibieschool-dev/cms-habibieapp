import { formatCurrency } from '@/Utils/formatters';
import React from 'react';
import { EmployeeItem } from '../types';

interface Props {
    employees: EmployeeItem[];
    onOpenEditConfig: (emp: EmployeeItem) => void;
}

export default function PayrollConfigsTab({ employees, onOpenEditConfig }: Props) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">Master Skema Kompensasi & Aturan Potongan Pegawai</h3>
                <p className="text-xs text-slate-500">
                    Konfigurasi gaji pokok bulanan, tarif honor mengajar per jam, tunjangan tetap, dan potongan keterlambatan/absen otomatis.
                </p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Nama Pegawai</th>
                            <th className="px-4 py-3 text-right">Gaji Pokok</th>
                            <th className="px-4 py-3 text-right">Honor Sesi / Jam</th>
                            <th className="px-4 py-3 text-right">Total Tunjangan</th>
                            <th className="px-4 py-3 text-right">Potongan Terlambat/Alpa</th>
                            <th className="px-4 py-3">Rekening Bank</th>
                            <th className="px-4 py-3 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {employees.map((emp) => {
                            const cfg = emp.payroll_config;
                            const totalAllowances =
                                (cfg?.transport_allowance ?? 0) +
                                (cfg?.meal_allowance ?? 0) +
                                (cfg?.position_allowance ?? 0) +
                                (cfg?.other_allowance ?? 0);

                            return (
                                <tr key={emp.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-3">
                                        <div className="font-bold text-slate-900">{emp.name}</div>
                                        <div className="text-[11px] text-slate-400">
                                            NIP: {emp.nip || '-'} • {emp.type.toUpperCase()} ({emp.employment_status})
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-slate-800">
                                        {formatCurrency(cfg?.base_salary ?? 0)}
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium text-indigo-600">
                                        {formatCurrency(cfg?.teaching_rate_per_hour ?? 0)} / jam
                                    </td>
                                    <td className="px-4 py-3 text-right text-slate-700">
                                        {formatCurrency(totalAllowances)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-rose-600">
                                        {formatCurrency(cfg?.late_deduction_per_day ?? 0)} /{' '}
                                        {formatCurrency(cfg?.absent_deduction_per_day ?? 0)}
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">
                                        {cfg?.bank_name ? (
                                            `${cfg.bank_name} - ${cfg.bank_account_number}`
                                        ) : (
                                            <span className="text-slate-400">Belum diatur</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            type="button"
                                            onClick={() => onOpenEditConfig(emp)}
                                            className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold transition"
                                        >
                                            Atur Skema Gaji
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

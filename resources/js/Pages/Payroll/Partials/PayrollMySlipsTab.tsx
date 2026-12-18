import { formatCurrency } from '@/Utils/formatters';
import { Link } from '@inertiajs/react';
import React from 'react';
import { MONTH_LABELS, PayrollSlipItem } from '../types';
import PayrollStatusBadge from './PayrollStatusBadge';

interface Props {
    mySlips: PayrollSlipItem[];
}

export default function PayrollMySlipsTab({ mySlips }: Props) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">Arsip Slip Gaji Digital Saya</h3>
                <p className="text-xs text-slate-500">
                    Daftar slip gaji resmi yang telah diterbitkan oleh bagian keuangan sekolah. Klik Cetak / Simpan PDF untuk mengunduh.
                </p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Nomor Slip</th>
                            <th className="px-4 py-3">Periode</th>
                            <th className="px-4 py-3 text-center">Kehadiran & Jam KBM</th>
                            <th className="px-4 py-3 text-right">Total Penerimaan</th>
                            <th className="px-4 py-3 text-right">Total Potongan</th>
                            <th className="px-4 py-3 text-right">Take Home Pay</th>
                            <th className="px-4 py-3 text-center">Status</th>
                            <th className="px-4 py-3 text-right">Dokumen</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {mySlips.map((slip) => (
                            <tr key={slip.id} className="hover:bg-slate-50">
                                <td className="px-4 py-3 font-bold text-slate-900">{slip.slip_number}</td>
                                <td className="px-4 py-3 text-slate-700">
                                    {slip.payroll_run
                                        ? `${MONTH_LABELS[slip.payroll_run.month]} ${slip.payroll_run.year}`
                                        : '-'}
                                </td>
                                <td className="px-4 py-3 text-center text-slate-600">
                                    {slip.present_days} Hadir • {slip.teaching_hours} Jam
                                </td>
                                <td className="px-4 py-3 text-right font-medium text-slate-800">
                                    {formatCurrency(slip.gross_amount)}
                                </td>
                                <td className="px-4 py-3 text-right font-medium text-rose-600">
                                    -{formatCurrency(slip.total_deduction)}
                                </td>
                                <td className="px-4 py-3 text-right font-bold text-emerald-600">
                                    {formatCurrency(slip.net_amount)}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    <PayrollStatusBadge status={slip.status} />
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <Link
                                        href={route('payroll.slips.show', slip.id)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition"
                                    >
                                        Buka & Cetak PDF
                                    </Link>
                                </td>
                            </tr>
                        ))}
                        {mySlips.length === 0 && (
                            <tr>
                                <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                                    Belum ada slip gaji digital yang diterbitkan untuk akun Anda.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

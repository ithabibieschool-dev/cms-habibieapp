import { formatCurrency } from '@/Utils/formatters';
import React from 'react';
import PayrollStatusBadge from './PayrollStatusBadge';
import { MONTH_LABELS, PayrollRunItem, PayrollStats } from '../types';

interface Props {
    stats: PayrollStats;
    activeRun: PayrollRunItem | null;
}

export default function PayrollKpiCards({ stats, activeRun }: Props) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-xs font-semibold text-slate-400 uppercase">Pegawai Terkonfigurasi</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {stats.configured_employees} / {stats.total_active_employees}
                </p>
                <p className="text-xs text-slate-500 mt-1">Guru & Staf aktif</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-xs font-semibold text-slate-400 uppercase">Take Home Pay Periode Aktif</p>
                <p className="text-2xl font-extrabold text-indigo-600 mt-1">
                    {formatCurrency(stats.latest_net_payroll)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                    {activeRun ? `${MONTH_LABELS[activeRun.month]} ${activeRun.year}` : 'Belum ada periode'}
                </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-xs font-semibold text-slate-400 uppercase">Saldo Kasbon Aktif</p>
                <p className="text-2xl font-extrabold text-amber-600 mt-1">
                    {formatCurrency(stats.active_cash_advance_total)}
                </p>
                <p className="text-xs text-slate-500 mt-1">Otomatis dipotong tiap bulan</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-xs font-semibold text-slate-400 uppercase">Status Sinkronisasi Kas</p>
                <div className="mt-2">
                    {activeRun ? <PayrollStatusBadge status={activeRun.status} /> : <span className="text-xs text-slate-400">-</span>}
                </div>
                {activeRun?.cash_transaction && (
                    <p className="text-xs text-emerald-600 font-medium mt-1.5">
                        Ref Kas: {activeRun.cash_transaction.transaction_number}
                    </p>
                )}
            </div>
        </div>
    );
}

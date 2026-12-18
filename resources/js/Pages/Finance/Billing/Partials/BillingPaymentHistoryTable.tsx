import SecondaryButton from '@/Components/SecondaryButton';
import { PaymentMethod, StudentPaymentItem } from '@/types';
import React from 'react';

interface Props {
    recentPayments: StudentPaymentItem[];
    formatCurrency: (val: number) => string;
    onOpenReceipt: (payment: StudentPaymentItem) => void;
}

export default function BillingPaymentHistoryTable({
    recentPayments,
    formatCurrency,
    onOpenReceipt,
}: Props) {
    const getPaymentMethodBadge = (method: PaymentMethod) => {
        switch (method) {
            case 'tunai':
                return (
                    <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                        Tunai / Kasir
                    </span>
                );
            case 'transfer_bank':
                return (
                    <span className="inline-flex items-center rounded-lg bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                        Transfer Bank
                    </span>
                );
            case 'qris':
                return (
                    <span className="inline-flex items-center rounded-lg bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700 border border-purple-200">
                        QRIS / Digital
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 border border-slate-200">
                        Lainnya
                    </span>
                );
        }
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                    <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                        <tr>
                            <th className="px-5 py-3.5 min-w-[180px]">No. Kuitansi & Waktu</th>
                            <th className="px-5 py-3.5 min-w-[200px]">Siswa Pembayar</th>
                            <th className="px-5 py-3.5 min-w-[200px]">Untuk Tagihan</th>
                            <th className="px-5 py-3.5 min-w-[130px]">Metode</th>
                            <th className="px-5 py-3.5 min-w-[140px] text-right">Nominal Masuk</th>
                            <th className="px-5 py-3.5 text-right min-w-[120px]">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                        {recentPayments.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-5 py-16 text-center text-slate-400">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 text-xl mb-3">
                                        🧾
                                    </div>
                                    <div className="font-bold text-slate-700">
                                        Belum ada riwayat pembayaran terbaru
                                    </div>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Pembayaran yang dicatat kasir akan muncul secara real-time di sini.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            recentPayments.map((p) => (
                                <tr key={p.id} className="transition hover:bg-slate-50/70">
                                    {/* No. Kuitansi & Waktu */}
                                    <td className="px-5 py-3.5">
                                        <div className="font-mono font-bold text-slate-900">
                                            {p.payment_number || `REC-${p.id}`}
                                        </div>
                                        <div className="text-[10px] text-slate-400 mt-0.5">
                                            {p.payment_date}
                                        </div>
                                    </td>

                                    {/* Siswa Pembayar */}
                                    <td className="px-5 py-3.5">
                                        <div className="font-bold text-slate-900 leading-snug">
                                            {p.student?.name}
                                        </div>
                                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                            NIS: {p.student?.nis || '-'}
                                        </div>
                                    </td>

                                    {/* Untuk Tagihan */}
                                    <td className="px-5 py-3.5">
                                        <div className="font-semibold text-slate-800 leading-snug">
                                            {p.student_invoice?.title || 'Tagihan Pendidikan'}
                                        </div>
                                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                            {p.student_invoice?.invoice_number}
                                        </div>
                                    </td>

                                    {/* Metode */}
                                    <td className="px-5 py-3.5">
                                        {getPaymentMethodBadge(p.payment_method)}
                                    </td>

                                    {/* Nominal */}
                                    <td className="px-5 py-3.5 text-right font-mono font-black text-emerald-600 text-sm">
                                        {formatCurrency(p.amount)}
                                    </td>

                                    {/* Aksi */}
                                    <td className="px-5 py-3.5 text-right">
                                        <SecondaryButton
                                            type="button"
                                            onClick={() => onOpenReceipt(p)}
                                            className="text-[11px] py-1 px-3 rounded-xl font-bold shadow-2xs hover:border-indigo-300 hover:text-indigo-600 inline-flex items-center gap-1"
                                        >
                                            <span>🖨️</span> Kuitansi
                                        </SecondaryButton>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

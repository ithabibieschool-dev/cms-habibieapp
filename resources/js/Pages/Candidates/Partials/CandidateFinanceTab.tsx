import React from 'react';

export interface InvoiceItem {
    id: number;
    invoice_number: string;
    title: string;
    period: string;
    due_date: string;
    total_amount: number;
    paid_amount: number;
    status: string;
    status_label: string;
    payments: Array<{
        payment_number: string;
        payment_date: string;
        amount: number;
        payment_method: string;
        cash_account: string;
    }>;
}

interface Props {
    invoices: InvoiceItem[];
}

export default function CandidateFinanceTab({ invoices }: Props) {
    if (invoices.length === 0) return null;

    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                    <h3 className="text-base font-bold text-slate-900">
                        Catatan Keuangan & Faktur Tagihan Siswa
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Invoice yang terbentuk otomatis saat calon siswa resmi berstatus Deal
                    </p>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                            <th className="py-3 px-3">No Invoice</th>
                            <th className="py-3 px-3">Judul Tagihan</th>
                            <th className="py-3 px-3">Jatuh Tempo</th>
                            <th className="py-3 px-3 text-right">Nominal</th>
                            <th className="py-3 px-3 text-right">Terbayar</th>
                            <th className="py-3 px-3">Status</th>
                            <th className="py-3 px-3">Kas Masuk</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {invoices.map((inv) => (
                            <tr key={inv.id} className="hover:bg-slate-50/60 transition">
                                <td className="py-3 px-3 font-semibold text-slate-800">
                                    {inv.invoice_number}
                                </td>
                                <td className="py-3 px-3 text-slate-900 font-bold">
                                    {inv.title}
                                </td>
                                <td className="py-3 px-3 text-slate-500">
                                    {inv.due_date}
                                </td>
                                <td className="py-3 px-3 text-right font-bold text-slate-800">
                                    Rp {inv.total_amount.toLocaleString('id-ID')}
                                </td>
                                <td className="py-3 px-3 text-right font-bold text-emerald-600">
                                    Rp {inv.paid_amount.toLocaleString('id-ID')}
                                </td>
                                <td className="py-3 px-3">
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                            inv.status === 'paid'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : inv.status === 'partial'
                                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                : 'bg-rose-50 text-rose-700 border-rose-200'
                                        }`}
                                    >
                                        {inv.status === 'paid' ? 'Lunas' : inv.status === 'partial' ? 'Sebagian' : 'Belum Lunas'}
                                    </span>
                                </td>
                                <td className="py-3 px-3 text-slate-500 text-[11px]">
                                    {inv.payments.length > 0
                                        ? inv.payments.map((p) => p.cash_account).join(', ')
                                        : '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

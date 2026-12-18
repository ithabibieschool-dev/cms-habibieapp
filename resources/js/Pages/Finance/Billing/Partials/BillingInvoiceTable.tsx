import Pagination from '@/Components/Pagination';
import SecondaryButton from '@/Components/SecondaryButton';
import { InvoiceStatus, PaginatedData, StudentInvoiceItem } from '@/types';
import React from 'react';
import {
    getInstallmentTermLabel,
    GroupedStudentInvoiceItem,
} from './billingHelpers';

interface Props {
    invoices: PaginatedData<StudentInvoiceItem>;
    displayInvoices: Array<GroupedStudentInvoiceItem | StudentInvoiceItem>;
    formatCurrency: (val: number) => string;
    onPay: (inv: StudentInvoiceItem) => void;
    onDetail: (inv: GroupedStudentInvoiceItem | StudentInvoiceItem) => void;
    onDelete: (inv: StudentInvoiceItem) => void;
}

export default function BillingInvoiceTable({
    invoices,
    displayInvoices,
    formatCurrency,
    onPay,
    onDetail,
    onDelete,
}: Props) {
    const getStatusBadge = (status: InvoiceStatus, dueDate: string) => {
        const isOverdue =
            status !== 'lunas' &&
            status !== 'batal' &&
            new Date(dueDate) < new Date(new Date().toDateString());

        if (status === 'lunas') {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                    Lunas
                </span>
            );
        }

        if (isOverdue) {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 border border-rose-200 animate-pulse">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-600"></span>
                    Jatuh Tempo
                </span>
            );
        }

        if (status === 'sebagian') {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                    Sebagian
                </span>
            );
        }

        if (status === 'batal') {
            return (
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                    Dibatalkan
                </span>
            );
        }

        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
                Belum Bayar
            </span>
        );
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                    <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                        <tr>
                            <th className="px-5 py-3.5 min-w-[200px]">Siswa & Rombel</th>
                            <th className="px-5 py-3.5 min-w-[220px]">Tagihan & Periode</th>
                            <th className="px-5 py-3.5 min-w-[200px]">Nominal & Sisa Piutang</th>
                            <th className="px-5 py-3.5 text-center min-w-[120px]">Status</th>
                            <th className="px-5 py-3.5 text-right min-w-[150px]">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                        {displayInvoices.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-5 py-16 text-center text-slate-400">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 text-xl mb-3">
                                        📄
                                    </div>
                                    <div className="font-bold text-slate-700">
                                        Tidak ada data tagihan ditemukan
                                    </div>
                                    <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
                                        Gunakan tombol "Generate SPP Massal" atau "Buat Tagihan Satuan" untuk membuat tagihan baru.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            displayInvoices.map((inv) => {
                                const groupInv = inv as GroupedStudentInvoiceItem;
                                const isMonthlyGroup = Boolean(groupInv.is_monthly_group);
                                const isGroup = Boolean(groupInv.is_installment_group || isMonthlyGroup);
                                const isOverdue =
                                    inv.status !== 'lunas' &&
                                    inv.status !== 'batal' &&
                                    new Date(inv.due_date) < new Date(new Date().toDateString());

                                return (
                                    <tr
                                        key={`${inv.id}_${groupInv.group_key || 'single'}`}
                                        className={`transition ${
                                            isMonthlyGroup
                                                ? 'bg-sky-50/20 hover:bg-sky-50/40'
                                                : isGroup
                                                ? 'bg-indigo-50/15 hover:bg-indigo-50/30'
                                                : 'hover:bg-slate-50/70'
                                        }`}
                                    >
                                        {/* Siswa & Rombel */}
                                        <td className="px-5 py-3.5">
                                            <div className="font-bold text-slate-900 leading-snug">
                                                {inv.student?.name}
                                            </div>
                                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                                                <span>NIS: {inv.student?.nis || '-'}</span>
                                                <span className="font-sans font-semibold text-slate-700">
                                                    &bull; {inv.student?.current_class?.name || 'Tanpa Rombel'}
                                                </span>
                                            </div>
                                            <div className="mt-1">
                                                <span
                                                    className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                                        inv.student?.learning_type === 'homeschooling'
                                                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                                            : 'bg-blue-50 text-blue-800 border border-blue-200'
                                                    }`}
                                                >
                                                    {inv.student?.learning_type === 'homeschooling'
                                                        ? 'Homeschooling'
                                                        : 'Reguler'}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Tagihan & Periode */}
                                        <td className="px-5 py-3.5">
                                            {isGroup ? (
                                                <div>
                                                    <div className="font-bold text-slate-900 leading-snug">
                                                        {groupInv.base_title || inv.title}
                                                    </div>
                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                                                        <span
                                                            className={`font-sans font-bold px-2 py-0.5 rounded-full text-[10px] border ${
                                                                isMonthlyGroup
                                                                    ? 'text-sky-700 bg-sky-50 border-sky-200'
                                                                    : 'text-indigo-700 bg-indigo-50 border-indigo-200'
                                                            }`}
                                                        >
                                                            {isMonthlyGroup
                                                                ? `🗓️ Tagihan Bulanan (${groupInv.installment_count} Bulan)`
                                                                : `⚡ Paket Cicilan (${groupInv.installment_count}x)`}
                                                        </span>
                                                        <span className="text-slate-400 text-[10px]">{inv.invoice_number}</span>
                                                    </div>
                                                    <div className="mt-1 text-[11px] flex items-center gap-1.5">
                                                        <span className="text-slate-500 font-medium">
                                                            {inv.remaining_amount <= 0
                                                                ? 'Status:'
                                                                : isMonthlyGroup
                                                                ? `Periode aktif (${groupInv.active_installment?.period || groupInv.active_installment?.due_date}):`
                                                                : `Termin aktif (${getInstallmentTermLabel(groupInv.active_installment?.title || '', 1)}):`}
                                                        </span>
                                                        <span
                                                            className={`font-bold ${
                                                                isOverdue
                                                                    ? 'text-rose-600'
                                                                    : inv.remaining_amount <= 0
                                                                    ? 'text-emerald-700'
                                                                    : 'text-slate-700'
                                                            }`}
                                                        >
                                                            {inv.remaining_amount <= 0
                                                                ? (isMonthlyGroup ? 'Semua bulan lunas' : 'Semua termin lunas')
                                                                : inv.due_date}
                                                        </span>
                                                        {isOverdue && (
                                                            <span className="text-[10px] text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded font-bold border border-rose-200">
                                                                Lewat Tempo
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : (
                                                <div>
                                                    <div className="font-bold text-slate-900 leading-snug">
                                                        {inv.title}
                                                    </div>
                                                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                                                        <span>{inv.invoice_number}</span>
                                                        {inv.period && (
                                                            <span className="font-sans font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded text-[10px]">
                                                                {inv.period}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="mt-1 text-[11px] flex items-center gap-1.5">
                                                        <span className="text-slate-500 font-medium">Jatuh tempo:</span>
                                                        <span className={`font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-700'}`}>
                                                            {inv.due_date}
                                                        </span>
                                                        {isOverdue && (
                                                            <span className="text-[10px] text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded font-bold border border-rose-200">
                                                                Lewat Tempo
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </td>

                                        {/* Nominal & Sisa */}
                                        <td className="px-5 py-3.5">
                                            {inv.remaining_amount > 0 ? (
                                                <div>
                                                    <div className="flex items-baseline gap-1.5">
                                                        <span className="text-xs text-slate-500 font-medium">Sisa:</span>
                                                        <span className="font-mono text-sm font-black text-rose-600">
                                                            {formatCurrency(inv.remaining_amount)}
                                                        </span>
                                                    </div>
                                                    <div className="text-[11px] text-slate-400 mt-0.5 font-medium">
                                                        dari komitmen <span className="font-mono text-slate-700 font-bold">{formatCurrency(inv.total_amount)}</span>
                                                    </div>
                                                    <div className="mt-1.5 flex items-center gap-2">
                                                        <div className="h-1.5 w-20 bg-slate-100 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${isGroup ? 'bg-indigo-600' : 'bg-emerald-500'}`}
                                                                style={{
                                                                    width: `${Math.min(
                                                                        100,
                                                                        Math.round((inv.paid_amount / inv.total_amount) * 100),
                                                                    )}%`,
                                                                }}
                                                            />
                                                        </div>
                                                        <span className={`text-[10px] font-mono font-bold ${isGroup ? 'text-indigo-700' : 'text-emerald-600'}`}>
                                                            {isGroup
                                                                ? `${groupInv.installment_paid_count}/${groupInv.installment_count} lunas`
                                                                : `${Math.round((inv.paid_amount / inv.total_amount) * 100)}%`}
                                                        </span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div>
                                                    <span className="font-mono text-sm font-black text-emerald-600">
                                                        {formatCurrency(inv.total_amount)}
                                                    </span>
                                                    <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                                                        ✓ Terbayar Penuh
                                                    </div>
                                                </div>
                                            )}
                                        </td>

                                        {/* Status */}
                                        <td className="px-5 py-3.5 text-center">
                                            {getStatusBadge(inv.status, inv.due_date)}
                                        </td>

                                        {/* Aksi */}
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {inv.status !== 'lunas' && inv.status !== 'batal' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onPay(isGroup && groupInv.active_installment ? groupInv.active_installment : inv)}
                                                        className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition shadow-2xs"
                                                    >
                                                        Bayar
                                                    </button>
                                                )}

                                                <SecondaryButton
                                                    type="button"
                                                    onClick={() => onDetail(inv)}
                                                    className="text-[11px] py-1 px-2.5 rounded-xl font-bold"
                                                >
                                                    Detail
                                                </SecondaryButton>

                                                {inv.paid_amount === 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onDelete(inv)}
                                                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                                                        title="Hapus Tagihan"
                                                    >
                                                        🗑️
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {invoices.total > invoices.per_page && (
                <div className="p-4 border-t border-slate-100">
                    <Pagination links={invoices.links} />
                </div>
            )}
        </div>
    );
}

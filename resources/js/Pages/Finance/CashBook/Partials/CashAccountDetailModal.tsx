import { CashAccountItem, InterAccountLoanItem } from '@/types';
import React, { useEffect, useState } from 'react';

interface Props {
    isOpen: boolean;
    account: CashAccountItem | null;
    loans: InterAccountLoanItem[];
    receivableAmount: number;
    payableAmount: number;
    onClose: () => void;
    onSettleLoans: (selectedLoans: InterAccountLoanItem[]) => void;
    formatCurrency: (amount: number) => string;
}

export default function CashAccountDetailModal({
    isOpen,
    account,
    loans,
    receivableAmount,
    payableAmount,
    onClose,
    onSettleLoans,
    formatCurrency,
}: Props) {
    const [activeTab, setActiveTab] = useState<'debt' | 'receivable'>('debt');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    useEffect(() => {
        if (isOpen && account) {
            setSelectedIds([]);
            const hasDebt = loans.some(
                (l) => l.debtor_cash_account_id === account.id && l.status !== 'paid'
            );
            setActiveTab(hasDebt ? 'debt' : 'receivable');
        }
    }, [isOpen, account]);

    if (!isOpen || !account) return null;

    const debtLoans = loans.filter((l) => l.debtor_cash_account_id === account.id);
    const receivableLoans = loans.filter((l) => l.creditor_cash_account_id === account.id);
    const visibleLoans = activeTab === 'debt' ? debtLoans : receivableLoans;

    const selectedLoans = visibleLoans.filter((l) => selectedIds.includes(l.id));
    const anchorPair = selectedLoans[0]
        ? {
              debtor: selectedLoans[0].debtor_cash_account_id,
              creditor: selectedLoans[0].creditor_cash_account_id,
          }
        : null;

    const selectedTotal = selectedLoans.reduce(
        (sum, l) => sum + Math.max(0, Number(l.amount) - Number(l.paid_amount)),
        0
    );

    const netBalance = Number(account.current_balance) + receivableAmount - payableAmount;

    const toggleSelect = (loan: InterAccountLoanItem) => {
        if (loan.status === 'paid') return;
        setSelectedIds((prev) => {
            if (prev.includes(loan.id)) {
                return prev.filter((id) => id !== loan.id);
            }
            if (
                anchorPair &&
                (loan.debtor_cash_account_id !== anchorPair.debtor ||
                    loan.creditor_cash_account_id !== anchorPair.creditor)
            ) {
                return prev;
            }
            return [...prev, loan.id];
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
            <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900">{account.name}</h3>
                            <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                    account.type === 'tunai'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-blue-100 text-blue-800'
                                }`}
                            >
                                {account.type.toUpperCase()}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {account.bank_name
                                ? `${account.bank_name} • No. Rek: ${account.account_number || '-'}`
                                : 'Akun Kas Tunai'}
                            {account.fund_pocket ? ` • Kantong: ${account.fund_pocket}` : ''}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg transition cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
                    {/* Ringkasan Saldo & Hutang-Piutang */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Saldo Riil</span>
                            <span className="text-sm font-extrabold text-slate-900 mt-1 block">
                                {formatCurrency(Number(account.current_balance))}
                            </span>
                        </div>
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                            <span className="text-[10px] font-bold uppercase text-amber-700 block">Total Piutang</span>
                            <span className="text-sm font-extrabold text-amber-800 mt-1 block">
                                +{formatCurrency(receivableAmount)}
                            </span>
                        </div>
                        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                            <span className="text-[10px] font-bold uppercase text-rose-700 block">Total Hutang</span>
                            <span className="text-sm font-extrabold text-rose-800 mt-1 block">
                                -{formatCurrency(payableAmount)}
                            </span>
                        </div>
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
                            <span className="text-[10px] font-bold uppercase text-indigo-700 block">Saldo Efektif</span>
                            <span className="text-sm font-extrabold text-indigo-900 mt-1 block">
                                {formatCurrency(netBalance)}
                            </span>
                        </div>
                    </div>

                    {/* Tabs Hutang / Piutang */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab('debt');
                                    setSelectedIds([]);
                                }}
                                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                    activeTab === 'debt'
                                        ? 'bg-rose-600 text-white shadow-xs'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                            >
                                Hutang Akun Ini ({debtLoans.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab('receivable');
                                    setSelectedIds([]);
                                }}
                                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                    activeTab === 'receivable'
                                        ? 'bg-amber-500 text-white shadow-xs'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                            >
                                Piutang Akun Ini ({receivableLoans.length})
                            </button>
                        </div>

                        {selectedLoans.length > 0 && (
                            <button
                                type="button"
                                onClick={() => onSettleLoans(selectedLoans)}
                                className="rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-amber-600 transition cursor-pointer"
                            >
                                Lunasi Terpilih ({selectedLoans.length}) &bull; {formatCurrency(selectedTotal)}
                            </button>
                        )}
                    </div>

                    {anchorPair && (
                        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                            Pelunasan gabungan aktif: Anda dapat mencentang beberapa transaksi dengan pasangan akun kas yang sama untuk dilunasi sekaligus dalam 1 transfer.
                        </p>
                    )}

                    {/* List Transaksi Hutang / Piutang */}
                    {visibleLoans.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
                            Belum ada catatan {activeTab === 'debt' ? 'hutang' : 'piutang'} pada akun kas ini.
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                                    <tr>
                                        <th className="py-2.5 px-3 w-8"></th>
                                        <th className="py-2.5 px-3">No. &amp; Tanggal</th>
                                        <th className="py-2.5 px-3">Pos &amp; Uraian</th>
                                        <th className="py-2.5 px-3">
                                            {activeTab === 'debt' ? 'Berhutang Ke' : 'Piutang Dari'}
                                        </th>
                                        <th className="py-2.5 px-3 text-right">Sisa / Nominal</th>
                                        <th className="py-2.5 px-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {visibleLoans.map((loan) => {
                                        const rem = Math.max(0, Number(loan.amount) - Number(loan.paid_amount));
                                        const isPaid = loan.status === 'paid';
                                        const isChecked = selectedIds.includes(loan.id);
                                        const isDifferentPair =
                                            Boolean(anchorPair) &&
                                            (loan.debtor_cash_account_id !== anchorPair?.debtor ||
                                                loan.creditor_cash_account_id !== anchorPair?.creditor);

                                        return (
                                            <tr key={loan.id} className="hover:bg-slate-50/70">
                                                <td className="py-2.5 px-3">
                                                    {!isPaid && (
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            disabled={isDifferentPair}
                                                            onChange={() => toggleSelect(loan)}
                                                            title={
                                                                isDifferentPair
                                                                    ? 'Pilih transaksi dengan pasangan akun kas yang sama'
                                                                    : 'Pilih untuk pelunasan gabungan'
                                                            }
                                                            className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 disabled:opacity-40"
                                                        />
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    <div className="font-mono font-bold text-slate-900">
                                                        {loan.loan_number}
                                                    </div>
                                                    <div className="text-[10px] text-slate-400">{loan.loan_date}</div>
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    <div className="font-semibold text-slate-800">
                                                        {loan.expense_category?.name || 'Dana Talangan'}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 line-clamp-1">
                                                        {loan.description || '-'}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 px-3 font-medium text-slate-700">
                                                    {activeTab === 'debt'
                                                        ? loan.creditor_account?.name
                                                        : loan.debtor_account?.name}
                                                </td>
                                                <td className="py-2.5 px-3 text-right">
                                                    <div className="font-bold text-slate-900">
                                                        {formatCurrency(isPaid ? Number(loan.amount) : rem)}
                                                    </div>
                                                    {!isPaid && loan.status === 'partial' && (
                                                        <div className="text-[10px] text-slate-400">
                                                            dari {formatCurrency(Number(loan.amount))}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3 text-right">
                                                    {!isPaid ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => onSettleLoans([loan])}
                                                            className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-600 cursor-pointer"
                                                        >
                                                            Lunasi
                                                        </button>
                                                    ) : (
                                                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                                            Lunas
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

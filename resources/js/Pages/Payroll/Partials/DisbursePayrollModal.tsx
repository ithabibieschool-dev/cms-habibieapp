import { formatCurrency } from '@/Utils/formatters';
import { Link, useForm } from '@inertiajs/react';
import React, { useEffect, useMemo } from 'react';
import { CashAccountOption, ExpenseCategoryOption, PayrollRunItem } from '../types';

interface Props {
    isOpen: boolean;
    activeRun: PayrollRunItem | null;
    initialSlipIds?: number[];
    cashAccounts: CashAccountOption[];
    expenseCategories: ExpenseCategoryOption[];
    payrollSettings?: {
        cash_account_id: number | null;
        expense_category_id: number | null;
    };
    onClose: () => void;
    onSuccess: () => void;
}

export default function DisbursePayrollModal({
    isOpen,
    activeRun,
    initialSlipIds,
    cashAccounts,
    expenseCategories,
    payrollSettings,
    onClose,
    onSuccess,
}: Props) {
    const now = new Date();

    const initialPayrollCat =
        (payrollSettings?.expense_category_id
            ? expenseCategories.find((c) => c.id === payrollSettings.expense_category_id)
            : null) ||
        expenseCategories.find((c) => c.type === 'gaji_honor') ||
        expenseCategories[0];

    const sourceAccount =
        (payrollSettings?.cash_account_id
            ? cashAccounts.find((a) => a.id === payrollSettings.cash_account_id)
            : null) ||
        (initialPayrollCat?.default_cash_account_id
            ? cashAccounts.find((a) => a.id === initialPayrollCat.default_cash_account_id)
            : null) ||
        cashAccounts[0];

    const unpaidSlips = useMemo(() => {
        return activeRun?.slips?.filter((s) => s.status !== 'paid') || [];
    }, [activeRun]);

    const unpaidNetAmount = useMemo(() => {
        return unpaidSlips.reduce((sum, s) => sum + s.net_amount, 0);
    }, [unpaidSlips]);

    const disburseForm = useForm<{
        cash_account_id: number;
        expense_category_id: number | '';
        payment_method: string;
        transaction_date: string;
        slip_ids: number[];
    }>({
        cash_account_id: sourceAccount?.id || 0,
        expense_category_id: initialPayrollCat?.id || '',
        payment_method: 'transfer_bank',
        transaction_date: now.toISOString().slice(0, 10),
        slip_ids: [],
    });

    useEffect(() => {
        if (isOpen && activeRun) {
            const idsToSelect =
                initialSlipIds && initialSlipIds.length > 0
                    ? initialSlipIds
                    : unpaidSlips.map((s) => s.id);
            disburseForm.setData({
                cash_account_id: sourceAccount?.id || 0,
                expense_category_id: initialPayrollCat?.id || '',
                payment_method: disburseForm.data.payment_method || 'transfer_bank',
                transaction_date: now.toISOString().slice(0, 10),
                slip_ids: idsToSelect,
            });
        }
    }, [isOpen, activeRun, initialSlipIds]);

    const modalSelectedNetTotal = useMemo(() => {
        if (!activeRun?.slips) return 0;
        return activeRun.slips
            .filter((s) => disburseForm.data.slip_ids.includes(s.id))
            .reduce((sum, s) => sum + s.net_amount, 0);
    }, [activeRun, disburseForm.data.slip_ids]);

    const toggleModalSlip = (slipId: number) => {
        const current = disburseForm.data.slip_ids;
        if (current.includes(slipId)) {
            disburseForm.setData('slip_ids', current.filter((id) => id !== slipId));
        } else {
            disburseForm.setData('slip_ids', [...current, slipId]);
        }
    };

    const selectAllModalSlips = () => {
        disburseForm.setData('slip_ids', unpaidSlips.map((s) => s.id));
    };

    const deselectAllModalSlips = () => {
        disburseForm.setData('slip_ids', []);
    };

    const handleDisburseRun = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeRun) return;
        disburseForm.post(route('payroll.runs.disburse', activeRun.id), {
            preserveScroll: true,
            onSuccess: () => {
                onSuccess();
                onClose();
            },
        });
    };

    if (!isOpen || !activeRun) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl my-8">
                <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">Cairkan Payroll & Serap ke Buku Kas</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Pilih pegawai yang akan dicairkan gajinya saat ini. Anda dapat mencairkan beberapa orang
                            terlebih dahulu secara bertahap.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleDisburseRun} className="space-y-4 text-xs">
                    {/* Checklist Pemilihan Pegawai */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                            <label className="font-bold text-slate-800">
                                Pilih Pegawai yang Dicairkan ({disburseForm.data.slip_ids.length} dari {unpaidSlips.length}{' '}
                                dipilih)
                            </label>
                            <div className="flex items-center gap-2 text-[11px]">
                                <button
                                    type="button"
                                    onClick={selectAllModalSlips}
                                    className="text-indigo-600 hover:underline font-semibold"
                                >
                                    Pilih Semua
                                </button>
                                <span className="text-slate-300">•</span>
                                <button
                                    type="button"
                                    onClick={deselectAllModalSlips}
                                    className="text-rose-600 hover:underline font-semibold"
                                >
                                    Kosongkan
                                </button>
                            </div>
                        </div>

                        <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-slate-50/50">
                            {unpaidSlips.length > 0 ? (
                                unpaidSlips.map((slip) => {
                                    const isChecked = disburseForm.data.slip_ids.includes(slip.id);
                                    return (
                                        <label
                                            key={slip.id}
                                            className={`flex items-center justify-between p-2.5 hover:bg-slate-100/80 cursor-pointer transition select-none ${
                                                isChecked ? 'bg-indigo-50/40' : ''
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={() => toggleModalSlip(slip.id)}
                                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                                />
                                                <div className="truncate">
                                                    <span className="font-semibold text-slate-900 block truncate">
                                                        {slip.employee?.name}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400">
                                                        {slip.slip_number} • {slip.employee?.type.toUpperCase()}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className="font-bold text-slate-900 shrink-0 ml-2">
                                                {formatCurrency(slip.net_amount)}
                                            </span>
                                        </label>
                                    );
                                })
                            ) : (
                                <div className="p-4 text-center text-slate-400 text-xs">
                                    Seluruh slip gaji pada periode ini sudah dicairkan.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Ringkasan Kalkulasi Nominal Batch */}
                    <div className="p-3.5 bg-emerald-50/90 border border-emerald-200 rounded-xl flex items-center justify-between gap-3 text-xs">
                        <div>
                            <span className="text-emerald-800 block text-[11px] font-semibold uppercase tracking-wider">
                                Total Pengeluaran Kas (Batch Ini)
                            </span>
                            <span className="text-lg font-extrabold text-emerald-950">
                                {formatCurrency(modalSelectedNetTotal)}
                            </span>
                        </div>
                        <div className="text-right text-[11px] text-slate-600 space-y-0.5">
                            <div>
                                <strong className="text-slate-900">{disburseForm.data.slip_ids.length}</strong> pegawai
                                terpilih
                            </div>
                            {unpaidSlips.length - disburseForm.data.slip_ids.length > 0 && (
                                <div className="text-amber-800">
                                    Sisa belum cair: {unpaidSlips.length - disburseForm.data.slip_ids.length} pegawai (
                                    {formatCurrency(unpaidNetAmount - modalSelectedNetTotal)})
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Rekening Sumber Pencairan & Pos Beban */}
                    <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                                    Rekening Sumber Pencairan
                                </span>
                                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5 mt-0.5">
                                    <svg
                                        className="w-4 h-4 text-emerald-600 shrink-0"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                                        />
                                    </svg>
                                    <span>{sourceAccount ? sourceAccount.name : 'Kas Utama Sekolah'}</span>
                                </div>
                                {sourceAccount && (
                                    <span className="text-[11px] text-slate-500 block mt-0.5">
                                        Saldo Kas Tersedia:{' '}
                                        <strong className="text-slate-800">
                                            {formatCurrency(sourceAccount.current_balance)}
                                        </strong>
                                    </span>
                                )}
                            </div>
                            <div className="text-right shrink-0">
                                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[10px] inline-block">
                                    ✓ Otomatis Sesuai Setting
                                </span>
                                <Link
                                    href="/finance/settings?tab=categories"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[11px] text-indigo-600 hover:text-indigo-800 hover:underline block mt-1 font-semibold"
                                    title="Buka Pengaturan Keuangan untuk mengatur rekening sumber kas dan pos beban gaji"
                                >
                                    Ubah di Setting ↗
                                </Link>
                            </div>
                        </div>
                        <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-600">
                            <span>Pos Beban Pengeluaran:</span>
                            <strong className="text-slate-800 font-semibold">
                                {initialPayrollCat
                                    ? `${initialPayrollCat.code} - ${initialPayrollCat.name}`
                                    : 'EXP-GAJI - Beban Gaji & Honor Pendidik/Staf'}
                            </strong>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Metode Pembayaran</label>
                            <select
                                value={disburseForm.data.payment_method}
                                onChange={(e) => disburseForm.setData('payment_method', e.target.value)}
                                className="w-full rounded-xl border-slate-300 text-xs"
                            >
                                <option value="transfer_bank">Transfer Bank Kolektif</option>
                                <option value="tunai">Tunai / Kas</option>
                                <option value="lainnya">Lainnya</option>
                            </select>
                        </div>
                        <div>
                            <label className="block font-semibold text-slate-700 mb-1">Tanggal Pencairan Kas</label>
                            <input
                                type="date"
                                value={disburseForm.data.transaction_date}
                                onChange={(e) => disburseForm.setData('transaction_date', e.target.value)}
                                className="w-full rounded-xl border-slate-300 text-xs"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={disburseForm.processing || disburseForm.data.slip_ids.length === 0}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold transition shadow-xs"
                        >
                            Konfirmasi Pencairan ({formatCurrency(modalSelectedNetTotal)})
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

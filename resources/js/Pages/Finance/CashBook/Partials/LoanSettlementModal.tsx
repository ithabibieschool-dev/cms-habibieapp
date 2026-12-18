import { InterAccountLoanItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEvent, useEffect } from 'react';

interface Props {
    isOpen: boolean;
    loans: InterAccountLoanItem[];
    onClose: () => void;
    formatCurrency: (amount: number) => string;
}

export default function LoanSettlementModal({ isOpen, loans, onClose, formatCurrency }: Props) {
    const isBulk = loans.length > 1;
    const primaryLoan = loans[0] || null;
    const totalRemaining = loans.reduce(
        (sum, l) => sum + Math.max(0, Number(l.amount) - Number(l.paid_amount)),
        0
    );

    const form = useForm<{
        loan_ids: number[];
        amount: string | number;
        transaction_date: string;
        payment_method: 'transfer_bank' | 'tunai';
        description: string;
        receipt_file: File | null;
    }>({
        loan_ids: [],
        amount: '',
        transaction_date: new Date().toISOString().slice(0, 10),
        payment_method: 'transfer_bank',
        description: '',
        receipt_file: null,
    });

    useEffect(() => {
        if (isOpen && loans.length > 0) {
            const first = loans[0];
            const defaultDesc =
                loans.length === 1
                    ? `Pelunasan ${first.loan_number} (${first.expense_category?.name || 'Dana Talangan'})${
                          first.description ? ` — ${first.description}` : ''
                      }`
                    : `Pelunasan gabungan ${loans
                          .map(
                              (l) =>
                                  `${l.loan_number} (${l.expense_category?.name || 'Talangan'}${
                                      l.description ? `: ${l.description}` : ''
                                  })`
                          )
                          .join('; ')}`.slice(0, 500);

            form.setData({
                loan_ids: loans.map((l) => l.id),
                amount: totalRemaining,
                transaction_date: new Date().toISOString().slice(0, 10),
                payment_method: 'transfer_bank',
                description: defaultDesc,
                receipt_file: null,
            });
            form.clearErrors();
        }
    }, [isOpen, loans]);

    if (!isOpen || !primaryLoan) return null;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (isBulk) {
            form.post(route('cash-book.loans.settle-bulk'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        } else {
            form.post(route('cash-book.loans.settle', primaryLoan.id), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-amber-50/70">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            {isBulk
                                ? `Pelunasan Gabungan (${loans.length} Transaksi)`
                                : 'Pelunasan Hutang–Piutang Antar Akun'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 font-mono">
                            {isBulk
                                ? loans.map((l) => l.loan_number).join(', ')
                                : `${primaryLoan.loan_number} • ${primaryLoan.expense_category?.name || 'Dana Talangan'}`}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    {/* Ringkasan Akun */}
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600">Dari (Akun Berhutang):</span>
                            <span className="font-bold text-rose-700">{primaryLoan.debtor_account?.name}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600">Ke (Akun Berpiutang):</span>
                            <span className="font-bold text-amber-800">{primaryLoan.creditor_account?.name}</span>
                        </div>
                        <div className="flex items-center justify-between border-t border-amber-200/70 pt-1.5">
                            <span className="text-slate-600">Total Sisa Kewajiban:</span>
                            <span className="font-extrabold text-slate-900">{formatCurrency(totalRemaining)}</span>
                        </div>
                    </div>

                    {isBulk && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5 max-h-36 overflow-y-auto">
                            <div className="text-[11px] font-bold text-slate-700">Rincian Transaksi yang Dilunasi:</div>
                            {loans.map((l) => {
                                const rem = Math.max(0, Number(l.amount) - Number(l.paid_amount));
                                return (
                                    <div key={l.id} className="flex items-center justify-between text-[11px] text-slate-600">
                                        <span className="truncate pr-2">
                                            <strong className="font-mono text-slate-800">{l.loan_number}</strong> —{' '}
                                            {l.description || l.expense_category?.name || 'Talangan'}
                                        </span>
                                        <span className="font-bold text-slate-800 shrink-0">{formatCurrency(rem)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Nominal Pelunasan (Rp) *
                            </label>
                            <input
                                type="number"
                                min={1}
                                max={totalRemaining}
                                step="any"
                                value={form.data.amount}
                                readOnly={isBulk}
                                onChange={(e) => form.setData('amount', e.target.value)}
                                className={`w-full text-xs rounded-xl border-slate-300 focus:border-amber-500 focus:ring-amber-500 font-bold ${
                                    isBulk ? 'bg-slate-100 text-slate-700 cursor-not-allowed' : ''
                                }`}
                                required
                            />
                            {isBulk && (
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                    Pelunasan gabungan otomatis melunasi seluruh sisa terpilih.
                                </p>
                            )}
                            {(form.errors.amount || form.errors.loan_ids) && (
                                <p className="text-[11px] text-rose-600 mt-1">
                                    {form.errors.amount || form.errors.loan_ids}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Tanggal Pelunasan *
                            </label>
                            <input
                                type="date"
                                value={form.data.transaction_date}
                                onChange={(e) => form.setData('transaction_date', e.target.value)}
                                className="w-full text-xs rounded-xl border-slate-300 focus:border-amber-500 focus:ring-amber-500"
                                required
                            />
                            {form.errors.transaction_date && (
                                <p className="text-[11px] text-rose-600 mt-1">{form.errors.transaction_date}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Metode Pembayaran
                        </label>
                        <select
                            value={form.data.payment_method}
                            onChange={(e) =>
                                form.setData('payment_method', e.target.value as 'transfer_bank' | 'tunai')
                            }
                            className="w-full text-xs rounded-xl border-slate-300 focus:border-amber-500 focus:ring-amber-500"
                        >
                            <option value="transfer_bank">Transfer Bank</option>
                            <option value="tunai">Tunai / Serah Terima Kas</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Keterangan Pelunasan (Tercatat di Jurnal Kas) *
                        </label>
                        <textarea
                            rows={3}
                            value={form.data.description}
                            onChange={(e) => form.setData('description', e.target.value)}
                            placeholder="Contoh: Pelunasan dana talangan pembelian ATK..."
                            className="w-full text-xs rounded-xl border-slate-300 focus:border-amber-500 focus:ring-amber-500"
                            required
                        />
                        {form.errors.description && (
                            <p className="text-[11px] text-rose-600 mt-1">{form.errors.description}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Bukti Transfer / Kuitansi (Opsional)
                        </label>
                        <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.pdf"
                            onChange={(e) => form.setData('receipt_file', e.target.files?.[0] || null)}
                            className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-800 hover:file:bg-amber-100"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">Format: JPG, PNG, atau PDF (maks. 4MB).</p>
                        {form.errors.receipt_file && (
                            <p className="text-[11px] text-rose-600 mt-1">{form.errors.receipt_file}</p>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition shadow-xs disabled:opacity-50 cursor-pointer"
                        >
                            {form.processing
                                ? 'Memproses...'
                                : isBulk
                                ? `Lunasi ${loans.length} Transaksi`
                                : 'Proses Pelunasan'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

import React, { FormEvent, useEffect, useState } from 'react';
import {
    CashAccountItem,
    CashTransactionSource,
    CashTransactionType,
    ExpenseCategoryItem,
    IncomeCategoryItem,
    PaymentMethod,
} from '@/types';
import { Link, useForm } from '@inertiajs/react';

interface CashTransactionCreateModalProps {
    isOpen: boolean;
    initialType?: CashTransactionType;
    onClose: () => void;
    formData: {
        accounts: CashAccountItem[];
        categories: ExpenseCategoryItem[];
        income_categories: IncomeCategoryItem[];
        active_academic_year?: {
            id: number;
            name: string;
        } | null;
    };
    formatCurrency: (amount: number) => string;
}

export default function CashTransactionCreateModal({
    isOpen,
    initialType = 'out',
    onClose,
    formData,
    formatCurrency,
}: CashTransactionCreateModalProps) {
    const [showAccountOverride, setShowAccountOverride] = useState(false);

    const txForm = useForm({
        cash_account_id: (formData.accounts[0]?.id || '') as string | number,
        type: initialType,
        expense_category_id: (formData.categories[0]?.id || '') as string | number,
        income_category_id: (formData.income_categories?.[0]?.id || '') as string | number,
        source_type: 'operational' as CashTransactionSource,
        transaction_date: new Date().toISOString().slice(0, 10),
        amount: '' as string | number,
        payment_method: 'tunai' as PaymentMethod,
        recipient_or_payer: '',
        reference_number: '',
        description: '',
        receipt_file: null as File | null,
        record_inter_account_loan: false as boolean,
        debtor_cash_account_id: '' as string | number,
    });

    useEffect(() => {
        if (!isOpen) return;

        setShowAccountOverride(false);
        if (initialType === 'out') {
            const firstCat = formData.categories[0];
            const defaultAccId = firstCat?.default_cash_account_id || formData.accounts[0]?.id || '';
            const acc = formData.accounts.find((a) => a.id === defaultAccId);

            txForm.setData({
                cash_account_id: defaultAccId,
                type: 'out',
                expense_category_id: firstCat?.id || '',
                income_category_id: '',
                source_type: 'operational',
                transaction_date: new Date().toISOString().slice(0, 10),
                amount: '',
                payment_method: acc?.type === 'bank' ? 'transfer_bank' : 'tunai',
                recipient_or_payer: '',
                reference_number: '',
                description: '',
                receipt_file: null,
                record_inter_account_loan: false,
                debtor_cash_account_id: firstCat?.default_cash_account_id || '',
            });
        } else {
            const firstIncomeCat = formData.income_categories?.[0];
            const defaultAccId = firstIncomeCat?.default_cash_account_id || formData.accounts[0]?.id || '';
            const acc = formData.accounts.find((a) => a.id === defaultAccId);

            let initialSource: CashTransactionSource = 'operational';
            if (firstIncomeCat?.type === 'spp_siswa') initialSource = 'student_billing';
            else if (firstIncomeCat?.type === 'bos' || firstIncomeCat?.type === 'hibah_donasi') initialSource = 'donation_grant';

            txForm.setData({
                cash_account_id: defaultAccId,
                type: 'in',
                expense_category_id: '',
                income_category_id: firstIncomeCat?.id || '',
                source_type: initialSource,
                transaction_date: new Date().toISOString().slice(0, 10),
                amount: '',
                payment_method: acc?.type === 'bank' ? 'transfer_bank' : 'tunai',
                recipient_or_payer: '',
                reference_number: '',
                description: '',
                receipt_file: null,
                record_inter_account_loan: false,
                debtor_cash_account_id: '',
            });
        }
    }, [isOpen, initialType]);

    if (!isOpen) return null;

    // Saat user memilih Pos Kategori Pengeluaran: Sistem otomatis mendeteksi rekening sumber!
    const handleCategoryChange = (categoryId: string | number) => {
        const selectedCat = formData.categories.find(
            (c) => String(c.id) === String(categoryId),
        );
        const defaultAccId = selectedCat?.default_cash_account_id;
        const currentAcc = formData.accounts.find(
            (a) => String(a.id) === String(defaultAccId || txForm.data.cash_account_id),
        );

        let newPaymentMethod = txForm.data.payment_method;
        if (defaultAccId && currentAcc) {
            if (currentAcc.type === 'bank' && txForm.data.payment_method === 'tunai') {
                newPaymentMethod = 'transfer_bank';
            } else if (currentAcc.type === 'tunai' && txForm.data.payment_method === 'transfer_bank') {
                newPaymentMethod = 'tunai';
            }
        }

        txForm.setData((prev) => ({
            ...prev,
            expense_category_id: categoryId,
            cash_account_id: defaultAccId ? defaultAccId : prev.cash_account_id,
            payment_method: newPaymentMethod,
        }));
    };

    // Saat user memilih Pos Kategori Pemasukan: Sistem otomatis mendeteksi rekening penampung default!
    const handleIncomeCategoryChange = (incomeCatId: string | number) => {
        const selectedIncomeCat = (formData.income_categories || []).find(
            (c) => String(c.id) === String(incomeCatId),
        );
        const defaultAccId = selectedIncomeCat?.default_cash_account_id;
        const currentAcc = formData.accounts.find(
            (a) => String(a.id) === String(defaultAccId || txForm.data.cash_account_id),
        );

        let newPaymentMethod = txForm.data.payment_method;
        if (defaultAccId && currentAcc) {
            if (currentAcc.type === 'bank' && txForm.data.payment_method === 'tunai') {
                newPaymentMethod = 'transfer_bank';
            } else if (currentAcc.type === 'tunai' && txForm.data.payment_method === 'transfer_bank') {
                newPaymentMethod = 'tunai';
            }
        }

        let mappedSource: CashTransactionSource = 'operational';
        if (selectedIncomeCat) {
            if (selectedIncomeCat.type === 'spp_siswa') mappedSource = 'student_billing';
            else if (selectedIncomeCat.type === 'bos' || selectedIncomeCat.type === 'hibah_donasi') mappedSource = 'donation_grant';
            else if (selectedIncomeCat.type === 'unit_usaha' || selectedIncomeCat.type === 'ppdb') mappedSource = 'operational';
            else mappedSource = 'other';
        }

        txForm.setData((prev) => ({
            ...prev,
            income_category_id: incomeCatId,
            source_type: mappedSource,
            cash_account_id: defaultAccId ? defaultAccId : prev.cash_account_id,
            payment_method: newPaymentMethod,
        }));
    };

    const handleStoreTransaction = (e: FormEvent) => {
        e.preventDefault();
        txForm.post(route('cash-book.store'), {
            onSuccess: () => {
                onClose();
                txForm.reset();
            },
        });
    };

    const selectedCat = formData.categories.find(
        (c) => String(c.id) === String(txForm.data.expense_category_id),
    );
    const selectedIncomeCat = (formData.income_categories || []).find(
        (c) => String(c.id) === String(txForm.data.income_category_id),
    );
    const detectedAcc = formData.accounts.find(
        (a) => String(a.id) === String(txForm.data.cash_account_id),
    );

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                        <h3 className="font-bold text-slate-900 text-base">
                            {txForm.data.type === 'in' ? 'Pencatatan Kas Masuk' : 'Pencatatan Kas Keluar (Beban)'}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                            {txForm.data.type === 'out'
                                ? 'Pilih pos kategori pengeluaran, sistem otomatis mendeteksi rekening sumbernya.'
                                : 'Pilih pos kategori pemasukan, sistem otomatis mendeteksi rekening penampungnya.'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Toggle Tipe Transaksi */}
                <div className="grid grid-cols-2 gap-2 mt-4 p-1 bg-slate-100 rounded-xl">
                    <button
                        type="button"
                        onClick={() => {
                            txForm.setData('type', 'out');
                            if (formData.categories.length > 0) {
                                handleCategoryChange(formData.categories[0].id);
                            }
                        }}
                        className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                            txForm.data.type === 'out'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Kas Keluar (Pengeluaran)
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            txForm.setData('type', 'in');
                            const firstInc = formData.income_categories?.[0];
                            if (firstInc) {
                                handleIncomeCategoryChange(firstInc.id);
                            } else if (formData.accounts.length > 0) {
                                txForm.setData('cash_account_id', formData.accounts[0].id);
                            }
                        }}
                        className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                            txForm.data.type === 'in'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                        Kas Masuk (Penerimaan)
                    </button>
                </div>

                <form onSubmit={handleStoreTransaction} className="mt-5 space-y-5">
                    {/* FORM KAS KELUAR */}
                    {txForm.data.type === 'out' ? (
                        <>
                            {/* LANGKAH 1: POS KATEGORI & DETEKSI REKENING SUMBER */}
                            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 text-rose-800">
                                        LANGKAH 1
                                    </span>
                                    <span className="text-xs font-bold text-slate-800">
                                        Pilih Pos Kategori Pengeluaran
                                    </span>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Pos Kategori Beban Pengeluaran *
                                    </label>
                                    <select
                                        value={txForm.data.expense_category_id}
                                        onChange={(e) => handleCategoryChange(e.target.value)}
                                        className="w-full text-xs font-medium rounded-xl border-slate-300 focus:border-rose-500 focus:ring-rose-500 py-2.5 bg-white"
                                        required
                                    >
                                        <option value="" disabled>-- Pilih Pos Beban Pengeluaran --</option>
                                        {formData.categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.code} - {cat.name} ({cat.type}) {cat.default_cash_account ? `[Bank: ${cat.default_cash_account.name}]` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="text-[11px] text-slate-400 mt-1 block">
                                        Sistem akan langsung mendeteksi akun bank / kas yang terhubung dengan pos ini.
                                    </span>
                                </div>

                                {/* KONDISI REALISASI & SISA PAGU ANGGARAN (RAPBS) */}
                                {selectedCat && (
                                    <div className={`p-3.5 rounded-xl border transition-all ${
                                        selectedCat.budget && selectedCat.budget.allocated_amount > 0
                                            ? selectedCat.budget.remaining_amount < 0 || selectedCat.budget.status === 'over_budget'
                                                ? 'bg-rose-50/70 border-rose-200'
                                                : selectedCat.budget.absorption_rate >= 85
                                                ? 'bg-amber-50/70 border-amber-200'
                                                : 'bg-indigo-50/60 border-indigo-200/80'
                                            : 'bg-slate-50 border-slate-200'
                                    }`}>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-sm">📊</span>
                                                <span className="text-xs font-bold text-slate-800">
                                                    Kondisi Pagu RAPBS
                                                    {formData.active_academic_year && (
                                                        <span className="text-[11px] font-normal text-slate-500 ml-1">
                                                            (TA {formData.active_academic_year.name})
                                                        </span>
                                                    )}
                                                </span>
                                            </div>

                                            {selectedCat.budget && selectedCat.budget.allocated_amount > 0 ? (
                                                selectedCat.budget.status === 'over_budget' || selectedCat.budget.remaining_amount < 0 ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                                                        ⚠️ Over-Budget
                                                    </span>
                                                ) : selectedCat.budget.status === 'critical' || selectedCat.budget.absorption_rate >= 90 ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                                                        Kritis ({selectedCat.budget.absorption_rate}%)
                                                    </span>
                                                ) : selectedCat.budget.status === 'warning' || selectedCat.budget.absorption_rate >= 75 ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                                        Waspada ({selectedCat.budget.absorption_rate}%)
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                                        ✓ Aman ({selectedCat.budget.absorption_rate}%)
                                                    </span>
                                                )
                                            ) : (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-200 text-slate-700">
                                                    Belum Ada Pagu
                                                </span>
                                            )}
                                        </div>

                                        {selectedCat.budget && selectedCat.budget.allocated_amount > 0 ? (
                                            <div className="mt-2.5 space-y-2">
                                                <div className="grid grid-cols-3 gap-2">
                                                    <div className="bg-white/85 p-2 rounded-lg border border-slate-200/70 shadow-2xs">
                                                        <span className="text-[10px] font-medium text-slate-500 block">Pagu Anggaran</span>
                                                        <span className="text-xs font-bold text-slate-900 block mt-0.5">
                                                            {formatCurrency(selectedCat.budget.allocated_amount)}
                                                        </span>
                                                    </div>
                                                    <div className="bg-white/85 p-2 rounded-lg border border-slate-200/70 shadow-2xs">
                                                        <span className="text-[10px] font-medium text-indigo-700 block">Realisasi Belanja</span>
                                                        <span className="text-xs font-bold text-indigo-700 block mt-0.5">
                                                            {formatCurrency(selectedCat.budget.spent_amount)}
                                                        </span>
                                                    </div>
                                                    <div className="bg-white/85 p-2 rounded-lg border border-slate-200/70 shadow-2xs">
                                                        <span className="text-[10px] font-medium text-slate-500 block">Sisa Pagu Anggaran</span>
                                                        <span className={`text-xs font-extrabold block mt-0.5 ${
                                                            selectedCat.budget.remaining_amount < 0
                                                                ? 'text-rose-600'
                                                                : 'text-emerald-700'
                                                        }`}>
                                                            {formatCurrency(selectedCat.budget.remaining_amount)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div>
                                                    <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                                                        <div
                                                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                                                selectedCat.budget.remaining_amount < 0 || selectedCat.budget.absorption_rate > 100
                                                                    ? 'bg-rose-500'
                                                                    : selectedCat.budget.absorption_rate >= 85
                                                                    ? 'bg-amber-500'
                                                                    : 'bg-emerald-500'
                                                            }`}
                                                            style={{ width: `${Math.min(100, selectedCat.budget.absorption_rate)}%` }}
                                                        />
                                                    </div>
                                                </div>

                                                {Number(txForm.data.amount) > 0 && (
                                                    <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                                                        <span className="text-slate-600 font-medium">
                                                            Estimasi sisa pagu setelah pengeluaran ini:
                                                        </span>
                                                        <span className={`font-bold ${
                                                            selectedCat.budget.remaining_amount - Number(txForm.data.amount) < 0
                                                                ? 'text-rose-600'
                                                                : 'text-slate-900'
                                                        }`}>
                                                            {formatCurrency(selectedCat.budget.remaining_amount - Number(txForm.data.amount))}
                                                            {selectedCat.budget.remaining_amount - Number(txForm.data.amount) < 0 && (
                                                                <span className="ml-1 text-[10px] font-bold text-rose-600">
                                                                    (Melampaui Pagu)
                                                                </span>
                                                            )}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="mt-2 text-[11px] text-slate-500">
                                                Pos belanja ini belum memiliki alokasi pagu di RAPBS.
                                                {selectedCat.budget && selectedCat.budget.spent_amount > 0 && (
                                                    <span> Realisasi tercatat saat ini: <strong className="text-slate-800 font-bold">{formatCurrency(selectedCat.budget.spent_amount)}</strong></span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* HASIL DETEKSI REKENING SUMBER */}
                                {selectedCat?.default_cash_account_id && detectedAcc ? (
                                    <div className="p-3.5 bg-emerald-50/90 border border-emerald-200 rounded-xl">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">
                                                        Rekening Sumber Terdeteksi Otomatis
                                                    </span>
                                                    <div className="text-xs font-bold text-slate-900 mt-0.5">
                                                        {detectedAcc.name} {detectedAcc.bank_name ? `(${detectedAcc.bank_name})` : ''}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setShowAccountOverride(!showAccountOverride)}
                                                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 underline shrink-0 cursor-pointer"
                                            >
                                                {showAccountOverride ? 'Tutup Pilihan' : 'Ganti Rekening'}
                                            </button>
                                        </div>

                                        <div className="mt-2 pt-2 border-t border-emerald-200/60 flex flex-wrap items-center justify-between text-[11px] text-slate-600 gap-1">
                                            <span>
                                                No. Rek: <strong className="font-mono text-slate-800">{detectedAcc.account_number || '-'}</strong>
                                                {detectedAcc.account_holder ? ` a/n ${detectedAcc.account_holder}` : ''}
                                            </span>
                                            <span>
                                                Saldo Tersedia: <strong className="font-bold text-emerald-700">{formatCurrency(detectedAcc.current_balance)}</strong>
                                            </span>
                                        </div>
                                    </div>
                                ) : selectedCat && !selectedCat.default_cash_account_id ? (
                                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                                        <div className="flex items-center gap-1.5 text-amber-800 text-xs font-semibold">
                                            <svg className="w-4 h-4 shrink-0 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                            </svg>
                                            <span>Pos ini belum memiliki rekening sumber default</span>
                                        </div>
                                        <p className="text-[11px] text-amber-700">
                                            Silakan pilih rekening sumber pengeluaran secara manual di bawah, atau atur rekening default di menu &ldquo;Kelola Pos Beban &amp; Bank&rdquo;.
                                        </p>
                                    </div>
                                ) : null}

                                {/* DROPDOWN MANUAL GANTI / PILIH REKENING KAS */}
                                {(showAccountOverride || !selectedCat?.default_cash_account_id) && (
                                    <div className="pt-2 space-y-2.5">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                Pilih Akun Kas / Rekening Sumber *
                                            </label>
                                            <select
                                                value={txForm.data.cash_account_id}
                                                onChange={(e) => {
                                                    const nextAccId = e.target.value;
                                                    const isDifferentFromDefault =
                                                        Boolean(selectedCat?.default_cash_account_id) &&
                                                        Number(nextAccId) !== Number(selectedCat?.default_cash_account_id);
                                                    txForm.setData((prev) => ({
                                                        ...prev,
                                                        cash_account_id: nextAccId,
                                                        record_inter_account_loan: isDifferentFromDefault,
                                                        debtor_cash_account_id: isDifferentFromDefault
                                                            ? (selectedCat?.default_cash_account_id || '')
                                                            : '',
                                                    }));
                                                }}
                                                className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2 bg-white"
                                                required
                                            >
                                                {formData.accounts.map((acc) => (
                                                    <option key={acc.id} value={acc.id}>
                                                        {acc.name} {acc.bank_name ? `(${acc.bank_name} - ${acc.account_number || '-'})` : ''} - Saldo: {formatCurrency(acc.current_balance)}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {selectedCat?.default_cash_account_id &&
                                            Number(txForm.data.cash_account_id) !== Number(selectedCat.default_cash_account_id) && (
                                                <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-3 space-y-1.5">
                                                    <label className="flex items-start gap-2 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={txForm.data.record_inter_account_loan}
                                                            onChange={(e) =>
                                                                txForm.setData('record_inter_account_loan', e.target.checked)
                                                            }
                                                            className="mt-0.5 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                                                        />
                                                        <div className="text-xs">
                                                            <span className="font-bold text-amber-900 block">
                                                                Catat sebagai Dana Talangan (Hutang–Piutang Antar Akun)
                                                            </span>
                                                            <span className="text-[11px] text-amber-800 leading-relaxed block mt-0.5">
                                                                Saldo riil{' '}
                                                                <strong>
                                                                    {formData.accounts.find((a) => String(a.id) === String(txForm.data.cash_account_id))?.name || 'akun terpilih'}
                                                                </strong>{' '}
                                                                akan berkurang, saldo{' '}
                                                                <strong>{selectedCat.default_cash_account?.name}</strong> tetap, dan{' '}
                                                                <strong>{selectedCat.default_cash_account?.name}</strong> dicatat berhutang kepada akun terpilih.
                                                            </span>
                                                        </div>
                                                    </label>
                                                </div>
                                            )}
                                    </div>
                                )}
                            </div>

                            {/* LANGKAH 2: RINCIAN NOMINAL & TRANSAKSI */}
                            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 text-slate-800">
                                        LANGKAH 2
                                    </span>
                                    <span className="text-xs font-bold text-slate-800">
                                        Rincian Nominal &amp; Pembayaran
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Tanggal Transaksi *
                                        </label>
                                        <input
                                            type="date"
                                            value={txForm.data.transaction_date}
                                            onChange={(e) => txForm.setData('transaction_date', e.target.value)}
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-rose-500 py-2 bg-white"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Nominal Pengeluaran (Rp) *
                                        </label>
                                        <input
                                            type="number"
                                            value={txForm.data.amount}
                                            onChange={(e) => txForm.setData('amount', e.target.value)}
                                            placeholder="Contoh: 1500000"
                                            min="1000"
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-rose-500 py-2 font-bold text-rose-700 bg-white"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Metode Pembayaran *
                                        </label>
                                        <select
                                            value={txForm.data.payment_method}
                                            onChange={(e) => txForm.setData('payment_method', e.target.value as PaymentMethod)}
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-rose-500 py-2 bg-white"
                                            required
                                        >
                                            <option value="transfer_bank">Transfer Bank</option>
                                            <option value="tunai">Tunai / Cash</option>
                                            <option value="qris">QRIS</option>
                                            <option value="lainnya">Lainnya</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Penerima Pembayaran
                                        </label>
                                        <input
                                            type="text"
                                            value={txForm.data.recipient_or_payer}
                                            onChange={(e) => txForm.setData('recipient_or_payer', e.target.value)}
                                            placeholder="Contoh: Toko ATK Bintang / PLN"
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-rose-500 py-2 bg-white"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Nomor Bukti / No. Referensi
                                    </label>
                                    <input
                                        type="text"
                                        value={txForm.data.reference_number}
                                        onChange={(e) => txForm.setData('reference_number', e.target.value)}
                                        placeholder="No. Struk / Resi Transfer Bank / Nota"
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-rose-500 py-2 bg-white"
                                    />
                                </div>
                            </div>

                            {/* LANGKAH 3: URAIAN & LAMPIRAN */}
                            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 text-slate-800">
                                        LANGKAH 3
                                    </span>
                                    <span className="text-xs font-bold text-slate-800">
                                        Uraian Keperluan &amp; Bukti Struk
                                    </span>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Uraian / Deskripsi Lengkap Pengeluaran *
                                    </label>
                                    <textarea
                                        value={txForm.data.description}
                                        onChange={(e) => txForm.setData('description', e.target.value)}
                                        rows={2}
                                        placeholder="Jelaskan rincian keperluan dan peruntukan pengeluaran ini..."
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-rose-500 py-2 bg-white"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Lampiran Berkas Nota / Kwitansi (Opsional)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,application/pdf"
                                        onChange={(e) => txForm.setData('receipt_file', e.target.files ? e.target.files[0] : null)}
                                        className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-200 file:text-slate-800 hover:file:bg-slate-300 cursor-pointer"
                                    />
                                    <span className="text-[10px] text-slate-400 mt-1 block">
                                        Format didukung: JPG, PNG, PDF (Maksimal 5MB).
                                    </span>
                                </div>
                            </div>
                        </>
                    ) : (
                        /* FORM KAS MASUK */
                        <>
                            {/* LANGKAH 1: POS KATEGORI PEMASUKAN & DETEKSI REKENING PENAMPUNG */}
                            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                        LANGKAH 1
                                    </span>
                                    <span className="text-xs font-bold text-slate-800">
                                        Pilih Pos Kategori Pemasukan
                                    </span>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Pos Kategori Penerimaan / Pemasukan *
                                    </label>
                                    <select
                                        value={txForm.data.income_category_id}
                                        onChange={(e) => handleIncomeCategoryChange(e.target.value)}
                                        className="w-full text-xs font-medium rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 py-2.5 bg-white"
                                        required
                                    >
                                        <option value="" disabled>-- Pilih Pos Kategori Pemasukan --</option>
                                        {(formData.income_categories || []).map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.code} - {cat.name} {cat.default_cash_account ? `[Penampung: ${cat.default_cash_account.name}]` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="text-[11px] text-slate-400 mt-1 block">
                                        Sistem otomatis mendeteksi rekening bank / kas penampung yang telah disetting untuk pos ini.
                                    </span>
                                </div>

                                {/* HASIL DETEKSI REKENING PENAMPUNG */}
                                {selectedIncomeCat?.default_cash_account_id && detectedAcc ? (
                                    <div className="p-3.5 bg-emerald-50/90 border border-emerald-200 rounded-xl">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">
                                                        Rekening Penampung Terdeteksi Otomatis
                                                    </span>
                                                    <div className="text-xs font-bold text-slate-900 mt-0.5">
                                                        {detectedAcc.name} {detectedAcc.bank_name ? `(${detectedAcc.bank_name})` : ''}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setShowAccountOverride(!showAccountOverride)}
                                                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 underline shrink-0 cursor-pointer"
                                            >
                                                {showAccountOverride ? 'Tutup Pilihan' : 'Ganti Rekening'}
                                            </button>
                                        </div>

                                        <div className="mt-2 pt-2 border-t border-emerald-200/60 flex flex-wrap items-center justify-between text-[11px] text-slate-600 gap-1">
                                            <span>
                                                No. Rek: <strong className="font-mono text-slate-800">{detectedAcc.account_number || '-'}</strong>
                                                {detectedAcc.account_holder ? ` a/n ${detectedAcc.account_holder}` : ''}
                                            </span>
                                            <span>
                                                Saldo Saat Ini: <strong className="font-bold text-emerald-700">{formatCurrency(detectedAcc.current_balance)}</strong>
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center justify-between gap-2">
                                        <span>Pos ini belum memiliki rekening penampung default terhubung.</span>
                                        <Link
                                            href={route('finance.settings.index') + '?tab=income_categories'}
                                            className="text-[11px] font-bold text-amber-900 underline shrink-0"
                                        >
                                            Atur di Setting Keuangan
                                        </Link>
                                    </div>
                                )}

                                {/* OPSI PILIH REKENING MANUAL */}
                                {(showAccountOverride || !selectedIncomeCat?.default_cash_account_id) && (
                                    <div className="pt-2 border-t border-slate-200/70">
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Pilih Rekening Penampung Kas / Bank Lain:
                                        </label>
                                        <select
                                            value={txForm.data.cash_account_id}
                                            onChange={(e) => txForm.setData('cash_account_id', e.target.value)}
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 bg-white"
                                            required
                                        >
                                            {formData.accounts.map((acc) => (
                                                <option key={acc.id} value={acc.id}>
                                                    {acc.name} ({acc.bank_name ? `${acc.bank_name} ` : ''}No: {acc.account_number || 'Kasir'} - Saldo: {formatCurrency(acc.current_balance)})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* LANGKAH 2: RINCIAN NOMINAL & TRANSAKSI */}
                            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 text-slate-800">
                                        LANGKAH 2
                                    </span>
                                    <span className="text-xs font-bold text-slate-800">
                                        Rincian Nominal &amp; Penerimaan
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Tanggal Transaksi *
                                        </label>
                                        <input
                                            type="date"
                                            value={txForm.data.transaction_date}
                                            onChange={(e) => txForm.setData('transaction_date', e.target.value)}
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 bg-white"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Nominal Uang Masuk (Rp) *
                                        </label>
                                        <input
                                            type="number"
                                            value={txForm.data.amount}
                                            onChange={(e) => txForm.setData('amount', e.target.value)}
                                            placeholder="Contoh: 5000000"
                                            min="1000"
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 font-bold text-emerald-700 bg-white"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Metode Penerimaan *
                                        </label>
                                        <select
                                            value={txForm.data.payment_method}
                                            onChange={(e) => txForm.setData('payment_method', e.target.value as PaymentMethod)}
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 bg-white"
                                            required
                                        >
                                            <option value="transfer_bank">Transfer Bank</option>
                                            <option value="tunai">Tunai / Cash</option>
                                            <option value="qris">QRIS</option>
                                            <option value="lainnya">Lainnya</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                                            Penyetor / Pihak Pembayar
                                        </label>
                                        <input
                                            type="text"
                                            value={txForm.data.recipient_or_payer}
                                            onChange={(e) => txForm.setData('recipient_or_payer', e.target.value)}
                                            placeholder="Contoh: Donatur Yayasan / Orang Tua Murid"
                                            className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 bg-white"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Nomor Bukti / No. Referensi
                                    </label>
                                    <input
                                        type="text"
                                        value={txForm.data.reference_number}
                                        onChange={(e) => txForm.setData('reference_number', e.target.value)}
                                        placeholder="No. Resi Bank / Bukti Setor"
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 bg-white"
                                    />
                                </div>
                            </div>

                            {/* LANGKAH 3: URAIAN & LAMPIRAN */}
                            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 text-slate-800">
                                        LANGKAH 3
                                    </span>
                                    <span className="text-xs font-bold text-slate-800">
                                        Uraian Penerimaan &amp; Bukti Setor
                                    </span>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Uraian / Deskripsi Lengkap Penerimaan *
                                    </label>
                                    <textarea
                                        value={txForm.data.description}
                                        onChange={(e) => txForm.setData('description', e.target.value)}
                                        rows={2}
                                        placeholder="Jelaskan peruntukan dan rincian penerimaan kas ini..."
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 bg-white"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Lampiran Berkas Bukti Transfer / Kwitansi (Opsional)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,application/pdf"
                                        onChange={(e) => txForm.setData('receipt_file', e.target.files ? e.target.files[0] : null)}
                                        className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-200 file:text-slate-800 hover:file:bg-slate-300 cursor-pointer"
                                    />
                                    <span className="text-[10px] text-slate-400 mt-1 block">
                                        Format didukung: JPG, PNG, PDF (Maksimal 5MB).
                                    </span>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Tombol Simpan */}
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={txForm.processing}
                            className={`px-5 py-2.5 rounded-xl text-white text-xs font-bold transition shadow-xs cursor-pointer ${
                                txForm.data.type === 'in'
                                    ? 'bg-emerald-600 hover:bg-emerald-700'
                                    : 'bg-rose-600 hover:bg-rose-700'
                            }`}
                        >
                            {txForm.processing ? 'Menyimpan...' : txForm.data.type === 'in' ? 'Simpan Kas Masuk' : 'Simpan Kas Keluar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


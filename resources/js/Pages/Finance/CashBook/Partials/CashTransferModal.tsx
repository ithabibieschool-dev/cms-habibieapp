import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { CashAccountItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    accounts: CashAccountItem[];
}

const formatCurrency = (val: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(val || 0);

export default function CashTransferModal({ isOpen, onClose, accounts }: Props) {
    const form = useForm({
        from_cash_account_id: (accounts[0]?.id || '') as string | number,
        to_cash_account_id: (accounts[1]?.id || '') as string | number,
        amount: '' as string | number,
        transaction_date: new Date().toISOString().slice(0, 10),
        payment_method: 'transfer_bank' as 'transfer_bank' | 'tunai',
        description: '',
        receipt_file: null as File | null,
    });

    useEffect(() => {
        if (isOpen) {
            form.clearErrors();
            const firstId = accounts[0]?.id || '';
            const secondId = accounts.find((a) => a.id !== firstId)?.id || '';
            form.setData({
                from_cash_account_id: firstId,
                to_cash_account_id: secondId,
                amount: '',
                transaction_date: new Date().toISOString().slice(0, 10),
                payment_method: 'transfer_bank',
                description: '',
                receipt_file: null,
            });
        }
    }, [isOpen, accounts.length]);

    const fromAccount = accounts.find((a) => Number(a.id) === Number(form.data.from_cash_account_id));
    const toAccount = accounts.find((a) => Number(a.id) === Number(form.data.to_cash_account_id));
    const transferAmount = Number(form.data.amount || 0);
    const isInsufficient = Boolean(fromAccount && transferAmount > Number(fromAccount.current_balance || 0));

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('cash-book.transfer'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                form.reset();
            },
        });
    };

    return (
        <Modal show={isOpen} onClose={onClose} maxWidth="xl">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Transfer Uang Antar Akun Kas / Bank
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Memindahkan saldo dari rekening asal ke rekening tujuan secara otomatis (mutasi keluar &amp; masuk tercatat berpasangan).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-xl font-bold px-2"
                    >
                        &times;
                    </button>
                </div>

                {accounts.length < 2 ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                        Minimal harus ada <strong>2 akun kas/bank aktif</strong> untuk melakukan transfer antar akun.
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="from_cash_account_id" value="Dari Akun (Asal) *" className="text-xs" />
                                <select
                                    id="from_cash_account_id"
                                    required
                                    value={form.data.from_cash_account_id}
                                    onChange={(e) => {
                                        const nextFrom = e.target.value;
                                        const nextTo =
                                            String(form.data.to_cash_account_id) === nextFrom
                                                ? (accounts.find((a) => String(a.id) !== nextFrom)?.id || '')
                                                : form.data.to_cash_account_id;
                                        form.setData((prev) => ({
                                            ...prev,
                                            from_cash_account_id: nextFrom,
                                            to_cash_account_id: nextTo,
                                        }));
                                    }}
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-xs"
                                >
                                    {accounts.map((acc) => (
                                        <option key={acc.id} value={acc.id}>
                                            {acc.name} ({formatCurrency(acc.current_balance)})
                                        </option>
                                    ))}
                                </select>
                                <InputError message={form.errors.from_cash_account_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="to_cash_account_id" value="Ke Akun (Tujuan) *" className="text-xs" />
                                <select
                                    id="to_cash_account_id"
                                    required
                                    value={form.data.to_cash_account_id}
                                    onChange={(e) => form.setData('to_cash_account_id', e.target.value)}
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-xs"
                                >
                                    {accounts
                                        .filter((acc) => String(acc.id) !== String(form.data.from_cash_account_id))
                                        .map((acc) => (
                                            <option key={acc.id} value={acc.id}>
                                                {acc.name} ({formatCurrency(acc.current_balance)})
                                            </option>
                                        ))}
                                </select>
                                <InputError message={form.errors.to_cash_account_id} className="mt-1" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <InputLabel htmlFor="transfer_amount" value="Nominal Transfer (Rp) *" className="text-xs" />
                                <TextInput
                                    id="transfer_amount"
                                    type="number"
                                    min={1}
                                    required
                                    value={form.data.amount}
                                    onChange={(e) => form.setData('amount', e.target.value)}
                                    placeholder="1000000"
                                    className="mt-1 block w-full text-xs font-mono"
                                />
                                <InputError message={form.errors.amount} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="transfer_date" value="Tanggal Transfer *" className="text-xs" />
                                <TextInput
                                    id="transfer_date"
                                    type="date"
                                    required
                                    value={form.data.transaction_date}
                                    onChange={(e) => form.setData('transaction_date', e.target.value)}
                                    className="mt-1 block w-full text-xs"
                                />
                                <InputError message={form.errors.transaction_date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="transfer_method" value="Metode" className="text-xs" />
                                <select
                                    id="transfer_method"
                                    value={form.data.payment_method}
                                    onChange={(e) => form.setData('payment_method', e.target.value as 'transfer_bank' | 'tunai')}
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-xs"
                                >
                                    <option value="transfer_bank">Transfer Bank</option>
                                    <option value="tunai">Setoran / Tarik Tunai</option>
                                </select>
                            </div>
                        </div>

                        {/* Preview Dampak Saldo */}
                        {fromAccount && toAccount && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs">
                                <div>
                                    <div className="text-[10px] font-bold uppercase text-slate-400">Proyeksi Saldo Asal</div>
                                    <div className="font-bold text-slate-800">{fromAccount.name}</div>
                                    <div className={`font-mono font-bold mt-0.5 ${isInsufficient ? 'text-rose-600' : 'text-slate-700'}`}>
                                        {formatCurrency(fromAccount.current_balance)} &rarr;{' '}
                                        {formatCurrency(Number(fromAccount.current_balance || 0) - transferAmount)}
                                    </div>
                                    {isInsufficient && (
                                        <div className="text-[11px] text-rose-600 font-semibold mt-0.5">
                                            Saldo akun asal tidak mencukupi!
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold uppercase text-slate-400">Proyeksi Saldo Tujuan</div>
                                    <div className="font-bold text-slate-800">{toAccount.name}</div>
                                    <div className="font-mono font-bold text-emerald-700 mt-0.5">
                                        {formatCurrency(toAccount.current_balance)} &rarr;{' '}
                                        {formatCurrency(Number(toAccount.current_balance || 0) + transferAmount)}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div>
                            <InputLabel htmlFor="transfer_desc" value="Keterangan (Opsional)" className="text-xs" />
                            <TextInput
                                id="transfer_desc"
                                type="text"
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                placeholder="Contoh: Setoran kas tunai ke Bank BSI / Pemindahan dana operasional"
                                className="mt-1 block w-full text-xs"
                            />
                            <InputError message={form.errors.description} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="transfer_receipt" value="Bukti Transfer / Struk (Opsional)" className="text-xs" />
                            <input
                                id="transfer_receipt"
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(e) => form.setData('receipt_file', e.target.files?.[0] || null)}
                                className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                            <InputError message={form.errors.receipt_file} className="mt-1" />
                        </div>
                    </>
                )}

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    {accounts.length >= 2 && (
                        <PrimaryButton type="submit" disabled={form.processing || isInsufficient}>
                            {form.processing ? 'Memproses...' : 'Proses Transfer'}
                        </PrimaryButton>
                    )}
                </div>
            </form>
        </Modal>
    );
}

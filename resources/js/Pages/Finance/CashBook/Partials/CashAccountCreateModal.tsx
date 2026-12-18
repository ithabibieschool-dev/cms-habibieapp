import React, { FormEvent } from 'react';
import { useForm } from '@inertiajs/react';

interface CashAccountCreateModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CashAccountCreateModal({
    isOpen,
    onClose,
}: CashAccountCreateModalProps) {
    const accountForm = useForm({
        name: '',
        type: 'bank',
        bank_name: '',
        account_number: '',
        account_holder: '',
        initial_balance: '' as string | number,
        fund_pocket: 'operasional_umum',
        entity_scope: 'yayasan',
        notes: '',
    });

    if (!isOpen) return null;

    const handleStoreAccount = (e: FormEvent) => {
        e.preventDefault();
        accountForm.post(route('cash-book.accounts.store'), {
            onSuccess: () => {
                accountForm.reset();
                onClose();
            },
        });
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 relative">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 text-sm">
                        Tambah Akun Kas / Bank Baru
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleStoreAccount} className="mt-4 space-y-3">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Nama Akun Kas / Rekening *
                        </label>
                        <input
                            type="text"
                            value={accountForm.data.name}
                            onChange={(e) => accountForm.setData('name', e.target.value)}
                            placeholder="Contoh: Bank BSI Operasional"
                            className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Jenis Akun *
                            </label>
                            <select
                                value={accountForm.data.type}
                                onChange={(e) => accountForm.setData('type', e.target.value)}
                                className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                            >
                                <option value="bank">Bank</option>
                                <option value="tunai">Kas Tunai</option>
                                <option value="dompet_digital">Dompet Digital</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Nama Bank
                            </label>
                            <input
                                type="text"
                                value={accountForm.data.bank_name}
                                onChange={(e) => accountForm.setData('bank_name', e.target.value)}
                                placeholder="BSI / Mandiri / BRI"
                                className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Nomor Rekening
                            </label>
                            <input
                                type="text"
                                value={accountForm.data.account_number}
                                onChange={(e) => accountForm.setData('account_number', e.target.value)}
                                placeholder="1234567890"
                                className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2 font-mono"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Atas Nama Rekening
                            </label>
                            <input
                                type="text"
                                value={accountForm.data.account_holder}
                                onChange={(e) => accountForm.setData('account_holder', e.target.value)}
                                placeholder="Yayasan / Sekolah..."
                                className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Saldo Awal Pembukaan (Rp) *
                        </label>
                        <input
                            type="number"
                            value={accountForm.data.initial_balance}
                            onChange={(e) => accountForm.setData('initial_balance', e.target.value)}
                            placeholder="0"
                            min="0"
                            className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Entitas Pembukuan
                        </label>
                        <select
                            value={accountForm.data.entity_scope}
                            onChange={(e) => accountForm.setData('entity_scope', e.target.value)}
                            className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                        >
                            <option value="yayasan">Yayasan (Pendidikan Inti)</option>
                            <option value="unit_pendukung">Unit Pendukung (Mitra Les / Ekskul)</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={accountForm.processing}
                            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer transition shadow-xs"
                        >
                            {accountForm.processing ? 'Menyimpan...' : 'Simpan Akun'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


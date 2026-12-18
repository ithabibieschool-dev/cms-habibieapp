import { formatCurrency } from '@/Utils/formatters';
import { useForm } from '@inertiajs/react';
import React, { useMemo } from 'react';
import { CashAccountOption, ExpenseCategoryOption } from '../types';

interface Props {
    cashAccounts: CashAccountOption[];
    expenseCategories: ExpenseCategoryOption[];
    payrollSettings?: {
        cash_account_id: number | null;
        expense_category_id: number | null;
    };
}

export default function PayrollSettingsCard({
    cashAccounts,
    expenseCategories,
    payrollSettings,
}: Props) {
    const initialPayrollCat =
        (payrollSettings?.expense_category_id
            ? expenseCategories.find((c) => c.id === payrollSettings.expense_category_id)
            : null) ||
        expenseCategories.find((c) => c.type === 'gaji_honor') ||
        expenseCategories[0];

    const initialCashAccount =
        (payrollSettings?.cash_account_id
            ? cashAccounts.find((a) => a.id === payrollSettings.cash_account_id)
            : null) ||
        (initialPayrollCat?.default_cash_account_id
            ? cashAccounts.find((a) => a.id === initialPayrollCat.default_cash_account_id)
            : null) ||
        cashAccounts[0];

    const settingsForm = useForm({
        expense_category_id: initialPayrollCat?.id || '',
        cash_account_id: initialCashAccount?.id || '',
    });

    const handleSaveSettings = (e: React.FormEvent) => {
        e.preventDefault();
        settingsForm.post(route('payroll.settings.save'), {
            preserveScroll: true,
        });
    };

    const selectedSettingsAccount = useMemo(() => {
        return cashAccounts.find((a) => a.id === Number(settingsForm.data.cash_account_id));
    }, [cashAccounts, settingsForm.data.cash_account_id]);

    return (
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                            />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            Setting Kas & Pos Beban Penggajian
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Otomatis Terintegrasi Kas
                            </span>
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Tentukan pos beban pengeluaran dan rekening kas/bank sekolah yang otomatis digunakan saat pencairan gaji.
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400">Status Pengaturan:</span>
                    <span className="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Aktif Terhubung
                    </span>
                </div>
            </div>

            <form onSubmit={handleSaveSettings} className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                <div className="md:col-span-5">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Pos Kategori Beban Pengeluaran *
                    </label>
                    <select
                        value={settingsForm.data.expense_category_id}
                        onChange={(e) => {
                            const catId = Number(e.target.value);
                            const foundCat = expenseCategories.find((c) => c.id === catId);
                            if (foundCat && foundCat.default_cash_account_id) {
                                settingsForm.setData({
                                    expense_category_id: catId,
                                    cash_account_id: foundCat.default_cash_account_id,
                                });
                            } else {
                                settingsForm.setData('expense_category_id', catId);
                            }
                        }}
                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 py-2.5 bg-white font-medium"
                    >
                        <option value="">-- Pilih Pos Kategori Beban --</option>
                        {expenseCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                [{cat.code}] {cat.name} {cat.type === 'gaji_honor' ? '★ (Pos Gaji/Honor)' : ''}
                            </option>
                        ))}
                    </select>
                    {settingsForm.errors.expense_category_id && (
                        <p className="text-[11px] text-rose-600 mt-1">{settingsForm.errors.expense_category_id}</p>
                    )}
                </div>

                <div className="md:col-span-5">
                    <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">Sumber Rekening Kas / Bank *</label>
                        {selectedSettingsAccount && (
                            <span className="text-[11px] text-slate-500">
                                Saldo:{' '}
                                <strong className="text-slate-800 font-semibold">
                                    {formatCurrency(selectedSettingsAccount.current_balance)}
                                </strong>
                            </span>
                        )}
                    </div>
                    <select
                        value={settingsForm.data.cash_account_id}
                        onChange={(e) => settingsForm.setData('cash_account_id', Number(e.target.value))}
                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 py-2.5 bg-white font-medium"
                    >
                        <option value="">-- Pilih Rekening Kas / Bank --</option>
                        {cashAccounts.map((acc) => (
                            <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.type === 'bank' ? 'Bank' : 'Tunai'} • Saldo: {formatCurrency(acc.current_balance)})
                            </option>
                        ))}
                    </select>
                    {settingsForm.errors.cash_account_id && (
                        <p className="text-[11px] text-rose-600 mt-1">{settingsForm.errors.cash_account_id}</p>
                    )}
                </div>

                <div className="md:col-span-2">
                    <button
                        type="submit"
                        disabled={settingsForm.processing}
                        className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                        {settingsForm.processing ? (
                            <>
                                <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                </svg>
                                <span>Menyimpan...</span>
                            </>
                        ) : (
                            <>
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Simpan Setting</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

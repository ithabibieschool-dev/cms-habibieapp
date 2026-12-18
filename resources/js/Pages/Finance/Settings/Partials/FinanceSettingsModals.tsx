import {
    CashAccountItem,
    CashAccountType,
    ExpenseCategoryItem,
    ExpenseCategoryType,
    IncomeCategoryItem,
    IncomeCategoryType,
} from '@/types';
import React, { FormEvent } from 'react';

interface AdmissionComponentRow {
    id: number;
    code: string;
    name: string;
    fee_type: 'entrance_fee' | 'spp_bulanan' | 'general';
    default_amount: number;
    billing_cycle: 'sekali_bayar' | 'bulanan' | 'semester' | 'tahunan';
    billing_day?: number | null;
    due_day?: number | null;
    auto_generate?: boolean;
    installment_eligible: boolean;
    income_category_id?: number | null;
    cash_account_id?: number | null;
    description?: string | null;
    is_active: boolean;
    sort_order: number;
}

interface FinanceSettingsModalsProps {
    accounts: CashAccountItem[];
    incomeCategories: IncomeCategoryItem[];
    formatCurrency: (val: number) => string;

    isAdmissionModalOpen: boolean;
    setIsAdmissionModalOpen: (v: boolean) => void;
    editingAdmissionComp: AdmissionComponentRow | null;
    admissionCompForm: any;
    handleSaveAdmissionComp: (e: FormEvent) => void;
    deletingAdmissionComp: AdmissionComponentRow | null;
    setDeletingAdmissionComp: (v: AdmissionComponentRow | null) => void;
    handleDeleteAdmissionComp: () => void;

    isAccountModalOpen: boolean;
    setIsAccountModalOpen: (v: boolean) => void;
    editingAccount: CashAccountItem | null;
    accountForm: any;
    handleSaveAccount: (e: FormEvent) => void;
    deletingAccount: CashAccountItem | null;
    setDeletingAccount: (v: CashAccountItem | null) => void;
    handleDeleteAccount: () => void;

    isCategoryModalOpen: boolean;
    setIsCategoryModalOpen: (v: boolean) => void;
    editingCategory: ExpenseCategoryItem | null;
    categoryForm: any;
    handleSaveCategory: (e: FormEvent) => void;
    deletingCategory: ExpenseCategoryItem | null;
    setDeletingCategory: (v: ExpenseCategoryItem | null) => void;
    handleDeleteCategory: () => void;

    isIncomeCategoryModalOpen: boolean;
    setIsIncomeCategoryModalOpen: (v: boolean) => void;
    editingIncomeCategory: IncomeCategoryItem | null;
    incomeCategoryForm: any;
    handleSaveIncomeCategory: (e: FormEvent) => void;
    deletingIncomeCategory: IncomeCategoryItem | null;
    setDeletingIncomeCategory: (v: IncomeCategoryItem | null) => void;
    handleDeleteIncomeCategory: () => void;
}

export default function FinanceSettingsModals({
    accounts,
    incomeCategories,
    formatCurrency,
    isAdmissionModalOpen,
    setIsAdmissionModalOpen,
    editingAdmissionComp,
    admissionCompForm,
    handleSaveAdmissionComp,
    deletingAdmissionComp,
    setDeletingAdmissionComp,
    handleDeleteAdmissionComp,
    isAccountModalOpen,
    setIsAccountModalOpen,
    editingAccount,
    accountForm,
    handleSaveAccount,
    deletingAccount,
    setDeletingAccount,
    handleDeleteAccount,
    isCategoryModalOpen,
    setIsCategoryModalOpen,
    editingCategory,
    categoryForm,
    handleSaveCategory,
    deletingCategory,
    setDeletingCategory,
    handleDeleteCategory,
    isIncomeCategoryModalOpen,
    setIsIncomeCategoryModalOpen,
    editingIncomeCategory,
    incomeCategoryForm,
    handleSaveIncomeCategory,
    deletingIncomeCategory,
    setDeletingIncomeCategory,
    handleDeleteIncomeCategory,
}: FinanceSettingsModalsProps) {
    return (
        <>
            {/* MODAL: TAMBAH / EDIT KOMPONEN BIAYA MASUK */}
            {isAdmissionModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="font-bold text-slate-900 text-base">
                                {editingAdmissionComp ? 'Edit Komponen Biaya Masuk' : 'Tambah Komponen Biaya Masuk'}
                            </h3>
                            <button type="button" onClick={() => setIsAdmissionModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-lg">&times;</button>
                        </div>
                        <form onSubmit={handleSaveAdmissionComp} className="mt-4 space-y-3 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Kode *</label>
                                    <input type="text" required value={admissionCompForm.data.code} onChange={(e) => admissionCompForm.setData('code', e.target.value)} placeholder="UANG-PANGKAL" className="w-full rounded-xl border-slate-300 text-xs" />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Nama Komponen *</label>
                                    <input type="text" required value={admissionCompForm.data.name} onChange={(e) => admissionCompForm.setData('name', e.target.value)} placeholder="Uang Pangkal / Gedung" className="w-full rounded-xl border-slate-300 text-xs" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Jenis Biaya *</label>
                                    <select value={admissionCompForm.data.fee_type} onChange={(e) => admissionCompForm.setData('fee_type', e.target.value as any)} className="w-full rounded-xl border-slate-300 text-xs">
                                        <option value="entrance_fee">Uang Pangkal / Masuk</option>
                                        <option value="spp_bulanan">SPP Bulanan</option>
                                        <option value="general">Biaya Umum / Modul / Seragam</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Siklus Tagihan *</label>
                                    <select value={admissionCompForm.data.billing_cycle} onChange={(e) => admissionCompForm.setData('billing_cycle', e.target.value as any)} className="w-full rounded-xl border-slate-300 text-xs">
                                        <option value="sekali_bayar">Sekali Bayar</option>
                                        <option value="bulanan">Bulanan</option>
                                        <option value="semester">Semester</option>
                                        <option value="tahunan">Tahunan</option>
                                    </select>
                                </div>
                            </div>
                            {admissionCompForm.data.billing_cycle === 'bulanan' && (
                                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 space-y-3">
                                    <div className="text-[11px] font-bold text-indigo-900">
                                        Jadwal Penagihan &amp; Deadline Bulanan
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Tanggal Terbit Tagihan (1–28)</label>
                                            <input
                                                type="number"
                                                min={1}
                                                max={28}
                                                value={admissionCompForm.data.billing_day}
                                                onChange={(e) => admissionCompForm.setData('billing_day', e.target.value)}
                                                className="w-full rounded-xl border-slate-300 text-xs"
                                            />
                                        </div>
                                        <div>
                                            <label className="block font-semibold text-slate-700 mb-1">Deadline / Jatuh Tempo (Tgl 1–28)</label>
                                            <input
                                                type="number"
                                                min={1}
                                                max={28}
                                                value={admissionCompForm.data.due_day}
                                                onChange={(e) => admissionCompForm.setData('due_day', e.target.value)}
                                                className="w-full rounded-xl border-slate-300 text-xs"
                                            />
                                        </div>
                                    </div>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={admissionCompForm.data.auto_generate}
                                            onChange={(e) => admissionCompForm.setData('auto_generate', e.target.checked)}
                                            className="rounded text-indigo-600"
                                        />
                                        <span className="font-semibold text-slate-700">
                                            Terbitkan tagihan otomatis setiap bulan saat tanggal penagihan tiba
                                        </span>
                                    </label>
                                </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Nominal Default (Rp) *</label>
                                    <input type="number" min={0} required value={admissionCompForm.data.default_amount} onChange={(e) => admissionCompForm.setData('default_amount', e.target.value)} className="w-full rounded-xl border-slate-300 text-xs" />
                                </div>
                                <div>
                                    <label className="block font-semibold text-slate-700 mb-1">Rekening Tujuan</label>
                                    <select value={admissionCompForm.data.cash_account_id} onChange={(e) => admissionCompForm.setData('cash_account_id', e.target.value)} className="w-full rounded-xl border-slate-300 text-xs">
                                        <option value="">-- Otomatis --</option>
                                        {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block font-semibold text-slate-700 mb-1">Pos Kategori Pemasukan</label>
                                <select value={admissionCompForm.data.income_category_id} onChange={(e) => admissionCompForm.setData('income_category_id', e.target.value)} className="w-full rounded-xl border-slate-300 text-xs">
                                    <option value="">-- Otomatis --</option>
                                    {incomeCategories.map((c) => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
                                </select>
                            </div>
                            <label className="flex items-center gap-2 pt-1 cursor-pointer">
                                <input type="checkbox" checked={admissionCompForm.data.installment_eligible} onChange={(e) => admissionCompForm.setData('installment_eligible', e.target.checked)} className="rounded text-indigo-600" />
                                <span className="font-semibold text-slate-700">Dapat dicicil saat penawaran masuk</span>
                            </label>
                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button type="button" onClick={() => setIsAdmissionModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold">Batal</button>
                                <button type="submit" disabled={admissionCompForm.processing} className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold">
                                    {admissionCompForm.processing ? 'Menyimpan...' : 'Simpan Komponen'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {deletingAdmissionComp && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-slate-200 space-y-4 text-xs">
                        <h3 className="font-bold text-slate-900 text-sm">Hapus Komponen Biaya Masuk?</h3>
                        <p className="text-slate-600">Komponen <strong>{deletingAdmissionComp.name}</strong> akan dihapus permanen.</p>
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setDeletingAdmissionComp(null)} className="px-3 py-1.5 rounded-lg bg-slate-100 font-semibold">Batal</button>
                            <button type="button" onClick={handleDeleteAdmissionComp} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">Hapus</button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: TAMBAH / EDIT AKUN KAS & REKENING BANK */}
            {isAccountModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <h3 className="font-bold text-slate-900 text-base">
                                    {editingAccount ? 'Edit Akun Kas / Bank' : 'Tambah Akun Kas / Bank Baru'}
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    {editingAccount
                                        ? `Perbarui informasi rekening: ${editingAccount.name}`
                                        : 'Daftarkan rekening bank atau kas tunai baru untuk operasional keuangan.'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsAccountModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleSaveAccount} className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Nama Akun Kas / Rekening *
                                </label>
                                <input
                                    type="text"
                                    value={accountForm.data.name}
                                    onChange={(e) => accountForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Bank Mandiri Operasional / Kas Tunai Yayasan"
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Jenis Akun *
                                    </label>
                                    <select
                                        value={accountForm.data.type}
                                        onChange={(e) => accountForm.setData('type', e.target.value as CashAccountType)}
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
                                        placeholder="Mandiri / BNI / BCA"
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Nomor Rekening
                                    </label>
                                    <input
                                        type="text"
                                        value={accountForm.data.account_number}
                                        onChange={(e) => accountForm.setData('account_number', e.target.value)}
                                        placeholder="137001928374"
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
                                        placeholder="SMK Karakter Bangsa"
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                    />
                                </div>
                            </div>

                            {!editingAccount && (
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
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2 font-semibold"
                                        required
                                    />
                                    <span className="text-[10px] text-slate-400 mt-1 block">
                                        Saldo awal akan otomatis menjadi saldo berjalan pertama akun ini.
                                    </span>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Entitas Pembukuan
                                </label>
                                <select
                                    value={accountForm.data.entity_scope}
                                    onChange={(e) => accountForm.setData('entity_scope', e.target.value as any)}
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                >
                                    <option value="yayasan">Yayasan (Pendidikan Inti)</option>
                                    <option value="unit_pendukung">Unit Pendukung (Mitra Les / Ekskul)</option>
                                </select>
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                    Setiap akun kas/bank otomatis menjadi kantong dana tersendiri.
                                </span>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Catatan / Keterangan
                                </label>
                                <textarea
                                    value={accountForm.data.notes}
                                    onChange={(e) => accountForm.setData('notes', e.target.value)}
                                    rows={2}
                                    placeholder="Catatan peruntukan akun..."
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                />
                            </div>

                            {editingAccount && (
                                <div className="flex items-center gap-2 pt-1">
                                    <input
                                        type="checkbox"
                                        id="account_is_active"
                                        checked={accountForm.data.is_active}
                                        onChange={(e) => accountForm.setData('is_active', e.target.checked)}
                                        className="rounded text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <label htmlFor="account_is_active" className="text-xs font-semibold text-slate-700 cursor-pointer">
                                        Akun Kas / Bank Berstatus Aktif
                                    </label>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsAccountModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={accountForm.processing}
                                    className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-xs cursor-pointer"
                                >
                                    {accountForm.processing ? 'Menyimpan...' : editingAccount ? 'Perbarui Akun' : 'Simpan Akun'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: TAMBAH / EDIT POS KATEGORI PENGELUARAN */}
            {isCategoryModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <h3 className="font-bold text-slate-900 text-base">
                                    {editingCategory ? 'Edit Pos Kategori Pengeluaran' : 'Tambah Pos Kategori Baru'}
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Atur kode pos beban dan tautkan ke rekening bank sumber default.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsCategoryModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleSaveCategory} className="mt-4 space-y-3.5">
                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Kode Pos (Unik) *
                                    </label>
                                    <input
                                        type="text"
                                        value={categoryForm.data.code}
                                        onChange={(e) => categoryForm.setData('code', e.target.value.toUpperCase())}
                                        placeholder="EXP-XXX"
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2 font-mono font-bold"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Tipe Beban *
                                    </label>
                                    <select
                                        value={categoryForm.data.type}
                                        onChange={(e) => categoryForm.setData('type', e.target.value as ExpenseCategoryType)}
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                    >
                                        <option value="operasional">Operasional Rutin</option>
                                        <option value="modal_aset">Belanja Aset/Sarana</option>
                                        <option value="gaji_honor">Gaji &amp; Honor</option>
                                        <option value="kegiatan_siswa">Kegiatan Siswa</option>
                                        <option value="lain_lain">Lain-lain</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Nama Pos Pengeluaran *
                                </label>
                                <input
                                    type="text"
                                    value={categoryForm.data.name}
                                    onChange={(e) => categoryForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Utilitas Listrik & Air / ATK Kantor"
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                    required
                                />
                            </div>

                            <div className="p-3 bg-indigo-50/80 border border-indigo-200/80 rounded-xl space-y-1.5">
                                <label className="block text-xs font-bold text-indigo-900">
                                    Rekening Kas / Bank Sumber Default
                                </label>
                                <select
                                    value={categoryForm.data.default_cash_account_id}
                                    onChange={(e) => categoryForm.setData('default_cash_account_id', e.target.value)}
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2 bg-white"
                                >
                                    <option value="">-- Tanpa Rekening Default (Pilih Manual) --</option>
                                    {accounts.filter((a) => a.is_active).map((acc) => (
                                        <option key={acc.id} value={acc.id}>
                                            {acc.name} {acc.bank_name ? `(${acc.bank_name} • ${acc.account_number || '-'})` : ''} - Saldo: {formatCurrency(acc.current_balance)}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-[11px] text-indigo-700">
                                    Setiap transaksi pengeluaran untuk pos ini akan otomatis mendeteksi dan memakai rekening ini.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Keterangan Deskripsi
                                </label>
                                <textarea
                                    value={categoryForm.data.description}
                                    onChange={(e) => categoryForm.setData('description', e.target.value)}
                                    rows={2}
                                    placeholder="Rincian pos pengeluaran..."
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                />
                            </div>

                            {editingCategory && (
                                <div className="flex items-center gap-2 pt-1">
                                    <input
                                        type="checkbox"
                                        id="category_is_active"
                                        checked={categoryForm.data.is_active}
                                        onChange={(e) => categoryForm.setData('is_active', e.target.checked)}
                                        className="rounded text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <label htmlFor="category_is_active" className="text-xs font-semibold text-slate-700 cursor-pointer">
                                        Pos Kategori Berstatus Aktif
                                    </label>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={categoryForm.processing}
                                    className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition shadow-xs cursor-pointer"
                                >
                                    {categoryForm.processing ? 'Menyimpan...' : editingCategory ? 'Perbarui Pos Beban' : 'Simpan Pos Beban'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL KONFIRMASI HAPUS / NONAKTIFKAN AKUN */}
            {deletingAccount && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
                        <h3 className="font-bold text-slate-900 text-base">
                            {(deletingAccount.transactions_count ?? 0) > 0
                                ? 'Ubah Status Akun Kas / Bank?'
                                : 'Hapus Akun Kas / Bank?'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-2">
                            {(deletingAccount.transactions_count ?? 0) > 0 ? (
                                <>
                                    Akun <strong className="text-slate-800">{deletingAccount.name}</strong> memiliki riwayat transaksi, sehingga statusnya akan diubah menjadi{' '}
                                    <strong className="text-slate-800">{deletingAccount.is_active ? 'NONAKTIF' : 'AKTIF'}</strong> tanpa merusak pembukuan kas yang ada.
                                </>
                            ) : (
                                <>
                                    Apakah Anda yakin ingin menghapus akun <strong className="text-slate-800">{deletingAccount.name}</strong>? Tindakan ini tidak dapat dibatalkan.
                                </>
                            )}
                        </p>
                        <div className="flex items-center justify-end gap-2 mt-5">
                            <button
                                type="button"
                                onClick={() => setDeletingAccount(null)}
                                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteAccount}
                                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition cursor-pointer"
                            >
                                Ya, Lanjutkan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL KONFIRMASI HAPUS / NONAKTIFKAN POS BEBAN */}
            {deletingCategory && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
                        <h3 className="font-bold text-slate-900 text-base">
                            {(deletingCategory.transactions_count ?? 0) > 0
                                ? 'Ubah Status Pos Pengeluaran?'
                                : 'Hapus Pos Pengeluaran?'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-2">
                            {(deletingCategory.transactions_count ?? 0) > 0 ? (
                                <>
                                    Pos beban <strong className="text-slate-800">{deletingCategory.code} - {deletingCategory.name}</strong> memiliki riwayat transaksi/anggaran, sehingga statusnya akan diubah menjadi{' '}
                                    <strong className="text-slate-800">{deletingCategory.is_active ? 'NONAKTIF' : 'AKTIF'}</strong>.
                                </>
                            ) : (
                                <>
                                    Apakah Anda yakin ingin menghapus pos <strong className="text-slate-800">{deletingCategory.code} - {deletingCategory.name}</strong>? Tindakan ini tidak dapat dibatalkan.
                                </>
                            )}
                        </p>
                        <div className="flex items-center justify-end gap-2 mt-5">
                            <button
                                type="button"
                                onClick={() => setDeletingCategory(null)}
                                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteCategory}
                                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition cursor-pointer"
                            >
                                Ya, Lanjutkan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: TAMBAH / EDIT POS PEMASUKAN & REKENING PENAMPUNG */}
            {isIncomeCategoryModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <h3 className="font-bold text-slate-900 text-base">
                                    {editingIncomeCategory ? 'Edit Pos Pemasukan & Rekening Penampung' : 'Tambah Pos Pemasukan Baru'}
                                </h3>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    {editingIncomeCategory
                                        ? `Perbarui informasi pos penerimaan: ${editingIncomeCategory.name}`
                                        : 'Daftarkan pos penerimaan kas baru dan tentukan rekening penampung defaultnya.'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsIncomeCategoryModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleSaveIncomeCategory} className="mt-4 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Kode Pos Pemasukan *
                                    </label>
                                    <input
                                        type="text"
                                        value={incomeCategoryForm.data.code}
                                        onChange={(e) => incomeCategoryForm.setData('code', e.target.value.toUpperCase())}
                                        placeholder="Contoh: INC-SPP, INC-BOS"
                                        className="w-full text-xs rounded-xl border-slate-300 font-mono focus:border-emerald-500 py-2"
                                        required
                                    />
                                    {incomeCategoryForm.errors.code && (
                                        <p className="text-[11px] text-rose-500 mt-1">{incomeCategoryForm.errors.code}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Jenis Sumber Penerimaan *
                                    </label>
                                    <select
                                        value={incomeCategoryForm.data.type}
                                        onChange={(e) => incomeCategoryForm.setData('type', e.target.value as IncomeCategoryType)}
                                        className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 bg-white"
                                        required
                                    >
                                        <option value="spp_siswa">SPP &amp; Biaya Pendidikan</option>
                                        <option value="bos">Dana BOS (Bantuan Operasional)</option>
                                        <option value="hibah_donasi">Hibah, Donasi &amp; Yayasan</option>
                                        <option value="unit_usaha">Unit Usaha &amp; Koperasi</option>
                                        <option value="ppdb">Biaya Formulir PPDB</option>
                                        <option value="lain_lain">Penerimaan Lain-lain</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Nama Pos Pemasukan *
                                </label>
                                <input
                                    type="text"
                                    value={incomeCategoryForm.data.name}
                                    onChange={(e) => incomeCategoryForm.setData('name', e.target.value)}
                                    placeholder="Contoh: Penerimaan SPP &amp; Biaya Pendidikan"
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2"
                                    required
                                />
                                {incomeCategoryForm.errors.name && (
                                    <p className="text-[11px] text-rose-500 mt-1">{incomeCategoryForm.errors.name}</p>
                                )}
                            </div>

                            <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl space-y-1.5">
                                <label className="block text-xs font-bold text-emerald-900">
                                    Rekening Bank / Kas Penampung Default *
                                </label>
                                <select
                                    value={incomeCategoryForm.data.default_cash_account_id}
                                    onChange={(e) => incomeCategoryForm.setData('default_cash_account_id', e.target.value)}
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2 bg-white font-medium"
                                >
                                    <option value="">-- Belum Ditentukan (Pilih Manual Saat Input) --</option>
                                    {accounts.filter((a) => a.is_active).map((acc) => (
                                        <option key={acc.id} value={acc.id}>
                                            {acc.name} ({acc.bank_name ? `${acc.bank_name} ` : ''}No. Rek: {acc.account_number || 'Kas Tunai'} - Saldo: {formatCurrency(acc.current_balance)})
                                        </option>
                                    ))}
                                </select>
                                <p className="text-[11px] text-emerald-700 leading-relaxed">
                                    💡 Saat kas masuk dicatat atau siswa melunasi tagihan untuk pos ini, sistem otomatis mengarahkan dana masuk ke rekening penampung ini.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Deskripsi / Catatan Peruntukan
                                </label>
                                <textarea
                                    value={incomeCategoryForm.data.description}
                                    onChange={(e) => incomeCategoryForm.setData('description', e.target.value)}
                                    rows={2}
                                    placeholder="Penjelasan sumber pemasukan dan aturan penampungan..."
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 py-2"
                                />
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                                <input
                                    type="checkbox"
                                    id="income_category_is_active"
                                    checked={incomeCategoryForm.data.is_active}
                                    onChange={(e) => incomeCategoryForm.setData('is_active', e.target.checked)}
                                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                                />
                                <label htmlFor="income_category_is_active" className="text-xs font-semibold text-slate-700 cursor-pointer">
                                    Pos Penerimaan Aktif (Dapat dipilih dalam transaksi dan pembayaran tagihan)
                                </label>
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsIncomeCategoryModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={incomeCategoryForm.processing}
                                    className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shadow-xs cursor-pointer"
                                >
                                    {incomeCategoryForm.processing ? 'Menyimpan...' : editingIncomeCategory ? 'Perbarui Pos Pemasukan' : 'Simpan Pos Pemasukan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL KONFIRMASI HAPUS / NONAKTIFKAN POS PEMASUKAN */}
            {deletingIncomeCategory && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
                        <h3 className="font-bold text-slate-900 text-base">
                            {(deletingIncomeCategory.transactions_count ?? 0) > 0
                                ? 'Ubah Status Pos Pemasukan?'
                                : 'Hapus Pos Pemasukan?'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-2">
                            {(deletingIncomeCategory.transactions_count ?? 0) > 0 ? (
                                <>
                                    Pos penerimaan <strong className="text-slate-800">{deletingIncomeCategory.code} - {deletingIncomeCategory.name}</strong> memiliki riwayat transaksi, sehingga statusnya akan diubah menjadi{' '}
                                    <strong className="text-slate-800">{deletingIncomeCategory.is_active ? 'NONAKTIF' : 'AKTIF'}</strong> tanpa menghapus riwayat buku kas.
                                </>
                            ) : (
                                <>
                                    Apakah Anda yakin ingin menghapus pos penerimaan <strong className="text-slate-800">{deletingIncomeCategory.code} - {deletingIncomeCategory.name}</strong>? Tindakan ini tidak dapat dibatalkan.
                                </>
                            )}
                        </p>
                        <div className="flex items-center justify-end gap-2 mt-5">
                            <button
                                type="button"
                                onClick={() => setDeletingIncomeCategory(null)}
                                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteIncomeCategory}
                                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition cursor-pointer"
                            >
                                Ya, Lanjutkan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

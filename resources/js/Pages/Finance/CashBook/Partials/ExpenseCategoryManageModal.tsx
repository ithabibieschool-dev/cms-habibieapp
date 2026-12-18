import React, { FormEvent, useState } from 'react';
import { CashAccountItem, ExpenseCategoryItem, ExpenseCategoryType } from '@/types';
import { useForm } from '@inertiajs/react';

interface ExpenseCategoryManageModalProps {
    isOpen: boolean;
    onClose: () => void;
    categories: ExpenseCategoryItem[];
    accounts: CashAccountItem[];
    formatCurrency: (amount: number) => string;
}

export default function ExpenseCategoryManageModal({
    isOpen,
    onClose,
    categories,
    accounts,
    formatCurrency,
}: ExpenseCategoryManageModalProps) {
    const [categoryModalTab, setCategoryModalTab] = useState<'list' | 'form'>('list');
    const [editingCategory, setEditingCategory] = useState<ExpenseCategoryItem | null>(null);

    const categoryForm = useForm({
        code: '',
        name: '',
        type: 'operasional' as ExpenseCategoryType,
        default_cash_account_id: '' as string | number,
        description: '',
    });

    if (!isOpen) return null;

    const handleStartEditCategory = (cat: ExpenseCategoryItem) => {
        setEditingCategory(cat);
        categoryForm.setData({
            code: cat.code,
            name: cat.name,
            type: cat.type,
            default_cash_account_id: cat.default_cash_account_id || '',
            description: cat.description || '',
        });
        setCategoryModalTab('form');
    };

    const handleNewCategory = () => {
        setEditingCategory(null);
        categoryForm.reset();
        setCategoryModalTab('form');
    };

    const handleSaveCategory = (e: FormEvent) => {
        e.preventDefault();
        if (editingCategory) {
            categoryForm.put(route('cash-book.categories.update', editingCategory.id), {
                onSuccess: () => {
                    setEditingCategory(null);
                    categoryForm.reset();
                    setCategoryModalTab('list');
                },
            });
        } else {
            categoryForm.post(route('cash-book.categories.store'), {
                onSuccess: () => {
                    categoryForm.reset();
                    setCategoryModalTab('list');
                },
            });
        }
    };

    const handleClose = () => {
        setEditingCategory(null);
        categoryForm.reset();
        setCategoryModalTab('list');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                        <h3 className="font-bold text-slate-900 text-base">
                            Kelola Pos Kategori &amp; Rekening Sumber
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                            Tentukan akun kas atau rekening bank sumber dana untuk masing-masing pos pengeluaran.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs Navigasi Modal Pos Beban */}
                <div className="flex items-center justify-between mt-4 border-b border-slate-100 pb-2">
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setCategoryModalTab('list')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                categoryModalTab === 'list'
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            Daftar Pos Beban ({categories.length})
                        </button>
                        <button
                            type="button"
                            onClick={handleNewCategory}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                categoryModalTab === 'form' && !editingCategory
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            + Tambah Pos Baru
                        </button>
                    </div>

                    {editingCategory && (
                        <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200">
                            Mode Edit: {editingCategory.code}
                        </span>
                    )}
                </div>

                {/* TAB 1: DAFTAR POS BEBAN */}
                {categoryModalTab === 'list' && (
                    <div className="mt-4 space-y-3">
                        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
                            <table className="w-full text-left text-xs text-slate-600">
                                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                                    <tr>
                                        <th className="py-2.5 px-3 font-semibold">Kode &amp; Nama Pos</th>
                                        <th className="py-2.5 px-3 font-semibold">Tipe Beban</th>
                                        <th className="py-2.5 px-3 font-semibold">Rekening Kas/Bank Sumber</th>
                                        <th className="py-2.5 px-3 font-semibold text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {categories.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="py-8 text-center text-slate-400">
                                                Belum ada pos kategori pengeluaran yang terdaftar.
                                            </td>
                                        </tr>
                                    ) : (
                                        categories.map((cat) => (
                                            <tr key={cat.id} className="hover:bg-slate-50/70 transition">
                                                <td className="py-2.5 px-3">
                                                    <div className="font-bold text-slate-800">
                                                        {cat.code}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500">
                                                        {cat.name}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">
                                                        {cat.type}
                                                    </span>
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    {cat.default_cash_account ? (
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                                            <div>
                                                                <div className="font-semibold text-slate-900 text-[11px]">
                                                                    {cat.default_cash_account.name}
                                                                </div>
                                                                <div className="text-[10px] text-slate-400">
                                                                    {cat.default_cash_account.bank_name ? `${cat.default_cash_account.bank_name} - ` : ''}
                                                                    {cat.default_cash_account.account_number || 'Kas Tunai'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-medium">
                                                            <svg className="w-3 h-3 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                            </svg>
                                                            <span>Belum Terhubung</span>
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleStartEditCategory(cat)}
                                                        className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition cursor-pointer"
                                                    >
                                                        Atur / Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 2: FORM TAMBAH / EDIT POS BEBAN */}
                {categoryModalTab === 'form' && (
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
                                    className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2 font-mono"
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
                                placeholder="Contoh: Utilitas Listrik &amp; Air / ATK Kantor"
                                className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2"
                                required
                            />
                        </div>

                        {/* REKENING KAS / BANK SUMBER DEFAULT */}
                        <div className="p-3 bg-indigo-50/70 border border-indigo-200/80 rounded-xl space-y-1.5">
                            <label className="block text-xs font-bold text-indigo-900">
                                Rekening Kas / Bank Sumber Default
                            </label>
                            <select
                                value={categoryForm.data.default_cash_account_id}
                                onChange={(e) => categoryForm.setData('default_cash_account_id', e.target.value)}
                                className="w-full text-xs rounded-xl border-slate-300 focus:border-indigo-500 py-2 bg-white"
                            >
                                <option value="">-- Tanpa Rekening Default (Pilih Manual Saat Transaksi) --</option>
                                {accounts.map((acc) => (
                                    <option key={acc.id} value={acc.id}>
                                        {acc.name} {acc.bank_name ? `(${acc.bank_name} • ${acc.account_number || '-'})` : ''} - Saldo: {formatCurrency(acc.current_balance)}
                                    </option>
                                ))}
                            </select>
                            <p className="text-[11px] text-indigo-700">
                                Setiap transaksi kas keluar untuk pos ini akan otomatis mendeteksi dan menggunakan rekening di atas sebagai sumber dana.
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

                        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingCategory(null);
                                    categoryForm.reset();
                                    setCategoryModalTab('list');
                                }}
                                className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                            >
                                Kembali ke Daftar
                            </button>
                            <button
                                type="submit"
                                disabled={categoryForm.processing}
                                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer shadow-xs transition"
                            >
                                {categoryForm.processing
                                    ? 'Menyimpan...'
                                    : editingCategory
                                    ? 'Perbarui Pos Beban'
                                    : 'Simpan Pos Beban Baru'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}


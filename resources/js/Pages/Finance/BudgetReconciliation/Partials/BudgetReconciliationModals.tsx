import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import React, { FormEventHandler } from 'react';

interface BudgetReconciliationModalsProps {
    showBudgetModal: boolean;
    setShowBudgetModal: (show: boolean) => void;
    showBudgetItemsModal: boolean;
    setShowBudgetItemsModal: (show: boolean) => void;
    showReconModal: boolean;
    setShowReconModal: (show: boolean) => void;
    showExpenseModal: boolean;
    setShowExpenseModal: (show: boolean) => void;
    editingBudgetItem: any;
    budgetData: any;
    reconData: any;
    budgetForm: any;
    reconForm: any;
    submitBudget: FormEventHandler;
    submitReconciliation: FormEventHandler;
    currentCategoryBudget: any;
    openBudgetCreateModal: (categoryId?: number) => void;
    openBudgetEditModal: (itemLine: any, categoryId: number) => void;
    deleteBudget: (id: number) => void;
    fetchSystemBalance: (accountId: number, dateStr: string) => void;
    previewLoading: boolean;
    systemBalancePreview: number | null;
    calculatedDiff: number | null;
    selectedBudgetItem: any;
    expenseDetails: any;
    filteredTransactions: any[];
    expenseSearch: string;
    setExpenseSearch: (val: string) => void;
    loadingExpenses: boolean;
    formatCurrency: (val: number) => string;
}

export default function BudgetReconciliationModals({
    showBudgetModal,
    setShowBudgetModal,
    showBudgetItemsModal,
    setShowBudgetItemsModal,
    showReconModal,
    setShowReconModal,
    showExpenseModal,
    setShowExpenseModal,
    editingBudgetItem,
    budgetData,
    reconData,
    budgetForm,
    reconForm,
    submitBudget,
    submitReconciliation,
    currentCategoryBudget,
    openBudgetCreateModal,
    openBudgetEditModal,
    deleteBudget,
    fetchSystemBalance,
    previewLoading,
    systemBalancePreview,
    calculatedDiff,
    selectedBudgetItem,
    expenseDetails,
    filteredTransactions,
    expenseSearch,
    setExpenseSearch,
    loadingExpenses,
    formatCurrency,
}: BudgetReconciliationModalsProps) {
    return (
        <>
            {/* ========================================================================= */}
            {/* MODAL 1: TETAPKAN / UBAH ITEM PAGU ANGGARAN RAPBS */}
            {/* ========================================================================= */}
            <Modal show={showBudgetModal} onClose={() => setShowBudgetModal(false)} maxWidth="lg">
                <form onSubmit={submitBudget} className="p-6 space-y-4">
                    <div>
                        <h3 className="text-base font-bold text-gray-900">
                            {editingBudgetItem ? 'Ubah Item Pagu Anggaran' : 'Tambah Item Pagu Anggaran Baru'}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {editingBudgetItem
                                ? 'Perbarui nominal atau rincian item pagu belanja.'
                                : `Alokasikan item pagu belanja untuk Tahun Ajaran ${budgetData.selectedYear?.name}. Item pada kategori yang sama akan terakumulasi otomatis.`}
                        </p>
                    </div>

                    <div>
                        <InputLabel value="Pos Belanja Pengeluaran *" />
                        {(() => {
                            const cat = budgetData.categories.find(
                                (c: any) => c.id === Number(budgetForm.data.expense_category_id)
                            );
                            return (
                                <div className="mt-1 flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50/80 px-3 py-2 text-xs text-gray-700 shadow-2xs">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                                            {cat?.code || '-'}
                                        </span>
                                        <span className="font-semibold text-gray-900">
                                            {cat?.name || 'Pos Belanja'}
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-gray-400 font-medium italic">
                                        Terkunci sesuai pos
                                    </span>
                                </div>
                            );
                        })()}
                        <InputError message={budgetForm.errors.expense_category_id} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Judul / Nama Alokasi Pagu *" />
                        <TextInput
                            type="text"
                            required
                            placeholder="Contoh: Pengadaan Kertas HVS & Tinta, Honor Tutor Tamu..."
                            value={budgetForm.data.title}
                            onChange={(e) => budgetForm.setData('title', e.target.value)}
                            className="mt-1 block w-full text-xs"
                        />
                        <InputError message={budgetForm.errors.title} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Nominal Pagu Anggaran (Rp) *" />
                        <TextInput
                            type="number"
                            min="0"
                            placeholder="Contoh: 15000000"
                            value={budgetForm.data.allocated_amount}
                            onChange={(e) => budgetForm.setData('allocated_amount', Number(e.target.value))}
                            className="mt-1 block w-full text-xs"
                        />
                        <InputError message={budgetForm.errors.allocated_amount} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Catatan / Justifikasi Anggaran (Opsional)" />
                        <textarea
                            rows={3}
                            placeholder="Keterangan alokasi pagu belanja..."
                            value={budgetForm.data.notes}
                            onChange={(e) => budgetForm.setData('notes', e.target.value)}
                            className="mt-1 block w-full rounded-lg border-gray-200 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-xs"
                        />
                    </div>

                    <div className="rounded-lg bg-indigo-50/70 p-3 text-[11px] text-indigo-700 flex items-start gap-2 border border-indigo-100">
                        <span className="text-base leading-none">💡</span>
                        <span>
                            <strong>Akumulasi Otomatis:</strong> Anda dapat membuat beberapa judul pagu berbeda pada pos/kategori belanja yang sama. Total pagu pada pos tersebut akan terakumulasi secara otomatis di RAPBS.
                        </span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                        <SecondaryButton onClick={() => setShowBudgetModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={budgetForm.processing}>
                            {editingBudgetItem ? 'Perbarui Item Pagu' : 'Simpan Item Pagu'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* ========================================================================= */}
            {/* MODAL: RINCIAN ITEM PAGU ANGGARAN PER POS BELANJA */}
            {/* ========================================================================= */}
            <Modal show={showBudgetItemsModal} onClose={() => setShowBudgetItemsModal(false)} maxWidth="2xl">
                <div className="p-6 space-y-4">
                    <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-bold text-gray-900">
                                    Rincian Item Pagu: {currentCategoryBudget?.category_name}
                                </h3>
                                <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100">
                                    {currentCategoryBudget?.category_code}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Daftar alokasi item belanja untuk pos ini. Total pagu terakumulasi otomatis ke RAPBS.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowBudgetItemsModal(false)}
                            className="rounded-lg p-1.5 text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition"
                            title="Tutup Modal"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Ringkasan Pagu Pos */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                            <span className="text-[11px] font-medium text-indigo-700">Total Pagu Pos</span>
                            <div className="mt-0.5 text-sm font-bold text-indigo-900">
                                {formatCurrency(currentCategoryBudget?.allocated_amount || 0)}
                            </div>
                        </div>
                        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
                            <span className="text-[11px] font-medium text-gray-500">Realisasi BKK</span>
                            <div className="mt-0.5 text-sm font-bold text-gray-700">
                                {formatCurrency(currentCategoryBudget?.spent_amount || 0)}
                            </div>
                        </div>
                        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
                            <span className="text-[11px] font-medium text-gray-500">Sisa Pagu</span>
                            <div className={`mt-0.5 text-sm font-bold ${
                                (currentCategoryBudget?.remaining_amount || 0) < 0 ? 'text-rose-600' : 'text-emerald-600'
                            }`}>
                                {formatCurrency(currentCategoryBudget?.remaining_amount || 0)}
                            </div>
                        </div>
                    </div>

                    {/* Tombol Tambah Item Baru di Modal */}
                    <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-semibold text-gray-700">
                            Daftar Item Alokasi ({currentCategoryBudget?.budget_items?.length || 0} item)
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                if (currentCategoryBudget) {
                                    openBudgetCreateModal(currentCategoryBudget.expense_category_id);
                                }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-2xs"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Tambah Item Pagu</span>
                        </button>
                    </div>

                    {/* Tabel Daftar Item Pagu */}
                    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xs">
                        {(!currentCategoryBudget?.budget_items || currentCategoryBudget.budget_items.length === 0) ? (
                            <div className="py-10 text-center text-gray-400">
                                <p className="text-xs font-medium text-gray-500">Belum ada item alokasi pagu pada pos belanja ini.</p>
                                <button
                                    type="button"
                                    onClick={() => currentCategoryBudget && openBudgetCreateModal(currentCategoryBudget.expense_category_id)}
                                    className="mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline"
                                >
                                    + Tambah Item Pagu Pertama
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto max-h-[350px]">
                                <table className="w-full text-left text-xs text-gray-600">
                                    <thead className="bg-gray-50/90 text-[11px] uppercase tracking-wider text-gray-500 font-semibold border-b border-gray-100 sticky top-0 bg-gray-50 z-10">
                                        <tr>
                                            <th className="py-2.5 px-3 w-8">No</th>
                                            <th className="py-2.5 px-3">Judul Item Pagu</th>
                                            <th className="py-2.5 px-3 text-right">Nominal</th>
                                            <th className="py-2.5 px-3">Catatan</th>
                                            <th className="py-2.5 px-3">Dicatat / Diubah</th>
                                            <th className="py-2.5 px-3 text-center w-20">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {currentCategoryBudget.budget_items.map((line: any, idx: number) => (
                                            <tr key={line.id} className="hover:bg-gray-50/60 transition">
                                                <td className="py-2.5 px-3 text-gray-400 text-center">{idx + 1}</td>
                                                <td className="py-2.5 px-3 font-medium text-gray-900">
                                                    {line.title}
                                                </td>
                                                <td className="py-2.5 px-3 text-right font-bold text-gray-900 whitespace-nowrap">
                                                    {formatCurrency(line.allocated_amount)}
                                                </td>
                                                <td className="py-2.5 px-3 text-gray-500 max-w-xs truncate" title={line.notes || ''}>
                                                    {line.notes || '-'}
                                                </td>
                                                <td className="py-2.5 px-3 text-gray-500 text-[11px] whitespace-nowrap">
                                                    <div>{line.updated_by || line.created_by || '-'}</div>
                                                    <div className="text-[10px] text-gray-400">{line.updated_at || line.created_at || '-'}</div>
                                                </td>
                                                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => openBudgetEditModal(line, currentCategoryBudget.expense_category_id)}
                                                            className="p-1 rounded-md text-indigo-600 hover:bg-indigo-50 transition"
                                                            title="Ubah Item Pagu"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteBudget(line.id)}
                                                            className="p-1 rounded-md text-rose-500 hover:bg-rose-50 transition"
                                                            title="Hapus Item Pagu"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50 font-bold border-t border-gray-200 sticky bottom-0">
                                        <tr>
                                            <td colSpan={2} className="py-2.5 px-3 text-right text-gray-700">
                                                Total Pagu Terakumulasi:
                                            </td>
                                            <td className="py-2.5 px-3 text-right text-indigo-700">
                                                {formatCurrency(currentCategoryBudget.allocated_amount)}
                                            </td>
                                            <td colSpan={3}></td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end pt-2 border-t border-gray-100">
                        <SecondaryButton onClick={() => setShowBudgetItemsModal(false)}>
                            Tutup
                        </SecondaryButton>
                    </div>
                </div>
            </Modal>

            {/* ========================================================================= */}
            {/* MODAL 2: TUTUP BUKU KAS & REKONSILIASI SALDO */}
            {/* ========================================================================= */}
            <Modal show={showReconModal} onClose={() => setShowReconModal(false)} maxWidth="xl">
                <form onSubmit={submitReconciliation} className="p-6 space-y-4">
                    <div>
                        <h3 className="text-base font-bold text-gray-900">
                            Tutup Buku Kas & Rekonsiliasi Saldo Riil
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Sinkronisasikan saldo tercatat sistem dengan rekening koran bank atau fisik uang kas brankas.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel value="Pilih Akun Kas / Bank *" />
                            <select
                                value={reconForm.data.cash_account_id}
                                onChange={(e) => {
                                    const val = Number(e.target.value);
                                    reconForm.setData('cash_account_id', val);
                                    fetchSystemBalance(val, reconForm.data.reconciliation_date);
                                }}
                                className="mt-1 block w-full rounded-lg border-gray-200 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-xs"
                            >
                                {reconData.accounts.map((acc: any) => (
                                    <option key={acc.id} value={acc.id}>
                                        {acc.name} ({acc.type === 'bank' ? acc.bank_name || 'Bank' : 'Kas Tunai'})
                                    </option>
                                ))}
                            </select>
                            <InputError message={reconForm.errors.cash_account_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel value="Tanggal Cut-Off Tutup Buku *" />
                            <TextInput
                                type="date"
                                value={reconForm.data.reconciliation_date}
                                onChange={(e) => {
                                    const dateVal = e.target.value;
                                    reconForm.setData('reconciliation_date', dateVal);
                                    if (reconForm.data.cash_account_id) {
                                        fetchSystemBalance(Number(reconForm.data.cash_account_id), dateVal);
                                    }
                                }}
                                className="mt-1 block w-full text-xs"
                            />
                            <InputError message={reconForm.errors.reconciliation_date} className="mt-1" />
                        </div>
                    </div>

                    {/* Preview Komparasi Saldo Sistem vs Saldo Riil */}
                    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-gray-700">Saldo Tercatat di Sistem:</span>
                            {previewLoading ? (
                                <span className="text-xs text-indigo-600 animate-pulse font-semibold">Menghitung saldo sistem...</span>
                            ) : (
                                <span className="font-bold text-gray-900 text-sm">
                                    {systemBalancePreview !== null ? formatCurrency(systemBalancePreview) : '-'}
                                </span>
                            )}
                        </div>

                        <div>
                            <InputLabel value="Saldo Riil Fisik / Rekening Koran *" />
                            <TextInput
                                type="number"
                                placeholder="Masukkan saldo riil rekening koran atau kas brankas..."
                                value={reconForm.data.actual_balance}
                                onChange={(e) => reconForm.setData('actual_balance', e.target.value ? Number(e.target.value) : '')}
                                className="mt-1 block w-full text-xs font-bold"
                            />
                            <InputError message={reconForm.errors.actual_balance} className="mt-1" />
                        </div>

                        {calculatedDiff !== null && (
                            <div className="flex items-center justify-between pt-2 border-t border-gray-200 text-xs">
                                <span className="font-semibold text-gray-700">Hasil Selisih Rekonsiliasi:</span>
                                <div className="text-right">
                                    <span className={`font-extrabold text-sm ${
                                        calculatedDiff === 0
                                            ? 'text-emerald-600'
                                            : calculatedDiff > 0
                                            ? 'text-amber-600'
                                            : 'text-rose-600'
                                    }`}>
                                        {formatCurrency(calculatedDiff)}
                                    </span>
                                    <div className="text-[10px] font-semibold mt-0.5">
                                        {calculatedDiff === 0 && <span className="text-emerald-700">✓ Saldo Cocok Sempurna (Balanced)</span>}
                                        {calculatedDiff > 0 && <span className="text-amber-700">▲ Saldo Riil Lebih Besar (Surplus)</span>}
                                        {calculatedDiff < 0 && <span className="text-rose-700">▼ Saldo Riil Lebih Kecil (Defisit)</span>}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div>
                        <InputLabel value="Unggah Bukti Saldo (Rekening Koran / Bukti Fisik)" />
                        <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => reconForm.setData('proof_file', e.target.files?.[0] || null)}
                            className="mt-1 block w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                        />
                        <p className="mt-1 text-[11px] text-gray-400">Format PDF, JPG, atau PNG (Maks 5 MB).</p>
                        <InputError message={reconForm.errors.proof_file} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel value="Keterangan / Alasan Selisih Rekonsiliasi" />
                        <textarea
                            rows={3}
                            placeholder="Catatan rekonsiliasi (wajib diisi jika terdapat selisih lebih/kurang)..."
                            value={reconForm.data.notes}
                            onChange={(e) => reconForm.setData('notes', e.target.value)}
                            className="mt-1 block w-full rounded-lg border-gray-200 text-xs focus:border-indigo-500 focus:ring-indigo-500 shadow-xs"
                        />
                        <InputError message={reconForm.errors.notes} className="mt-1" />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                        <SecondaryButton onClick={() => setShowReconModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={reconForm.processing}>
                            Sahkan Tutup Buku & Kunci Transaksi
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Rincian Pengeluaran Pos Belanja (BKK) */}
            <Modal
                show={showExpenseModal}
                onClose={() => setShowExpenseModal(false)}
                maxWidth="5xl"
            >
                <div className="p-6 space-y-6">
                    {/* Header Modal */}
                    <div className="flex items-start justify-between pb-4 border-b border-gray-100">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-mono font-bold text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                                    {selectedBudgetItem?.category_code || expenseDetails?.category.code}
                                </span>
                                <h3 className="text-base font-bold text-gray-900">
                                    {selectedBudgetItem?.category_name || expenseDetails?.category.name}
                                </h3>
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                                Rincian daftar transaksi kas keluar (BKK) untuk pos belanja ini pada Tahun Ajaran{' '}
                                <span className="font-semibold text-gray-700">
                                    {budgetData.selectedYear?.name}
                                </span>
                                {expenseDetails?.category.default_cash_account && (
                                    <span> • Rekening Default: <strong className="text-gray-700">{expenseDetails.category.default_cash_account}</strong></span>
                                )}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowExpenseModal(false)}
                            className="rounded-lg p-1.5 text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition"
                            title="Tutup Modal"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Ringkasan Finansial Mini Pos Belanja */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
                            <span className="text-[11px] font-medium text-gray-500">Pagu Anggaran</span>
                            <div className="mt-0.5 text-sm font-bold text-gray-900">
                                {formatCurrency(expenseDetails?.allocated_amount ?? selectedBudgetItem?.allocated_amount ?? 0)}
                            </div>
                        </div>
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                            <span className="text-[11px] font-medium text-indigo-700">Realisasi Belanja Riil</span>
                            <div className="mt-0.5 text-sm font-bold text-indigo-700">
                                {formatCurrency(expenseDetails?.total_spent ?? selectedBudgetItem?.spent_amount ?? 0)}
                            </div>
                        </div>
                        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
                            <span className="text-[11px] font-medium text-gray-500">Sisa Pagu</span>
                            <div className={`mt-0.5 text-sm font-bold ${
                                (expenseDetails?.remaining_amount ?? selectedBudgetItem?.remaining_amount ?? 0) < 0
                                    ? 'text-rose-600'
                                    : 'text-emerald-600'
                            }`}>
                                {formatCurrency(expenseDetails?.remaining_amount ?? selectedBudgetItem?.remaining_amount ?? 0)}
                            </div>
                        </div>
                        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
                            <span className="text-[11px] font-medium text-gray-500">Penyerapan Anggaran</span>
                            <div className="mt-0.5 flex items-center gap-2">
                                <span className="text-sm font-bold text-gray-900">
                                    {expenseDetails?.absorption_rate ?? selectedBudgetItem?.absorption_rate ?? 0}%
                                </span>
                                <div className="w-16 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                    <div
                                        className={`h-1.5 rounded-full ${
                                            (expenseDetails?.absorption_rate ?? 0) > 100
                                                ? 'bg-rose-500'
                                                : (expenseDetails?.absorption_rate ?? 0) >= 85
                                                ? 'bg-amber-500'
                                                : 'bg-emerald-500'
                                        }`}
                                        style={{ width: `${Math.min(100, expenseDetails?.absorption_rate ?? 0)}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filter Pencarian Transaksi */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-xs text-gray-500">
                            Menampilkan{' '}
                            <span className="font-semibold text-gray-900">
                                {filteredTransactions.length}
                            </span>{' '}
                            dari total {expenseDetails?.transactions.length ?? 0} transaksi pengeluaran
                        </div>
                        <div className="w-full sm:w-72">
                            <TextInput
                                type="text"
                                placeholder="Cari no. BKK, keterangan, penerima..."
                                value={expenseSearch}
                                onChange={(e) => setExpenseSearch(e.target.value)}
                                className="w-full text-xs py-1.5 px-3"
                            />
                        </div>
                    </div>

                    {/* Tabel Transaksi Pengeluaran */}
                    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xs">
                        {loadingExpenses ? (
                            <div className="py-16 text-center">
                                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                <p className="mt-2 text-xs text-gray-500">Memuat rincian transaksi pengeluaran...</p>
                            </div>
                        ) : filteredTransactions.length === 0 ? (
                            <div className="py-12 text-center text-gray-400">
                                <svg className="mx-auto h-10 w-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="mt-2 text-xs font-medium text-gray-600">
                                    {expenseSearch
                                        ? 'Tidak ditemukan transaksi yang cocok dengan kata kunci pencarian.'
                                        : 'Belum ada transaksi pengeluaran (BKK) yang dicatat pada pos belanja ini.'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto max-h-[380px]">
                                <table className="w-full text-left text-xs text-gray-600">
                                    <thead className="bg-gray-50/90 text-[11px] uppercase tracking-wider text-gray-500 font-semibold border-b border-gray-100 sticky top-0 z-10 bg-gray-50">
                                        <tr>
                                            <th className="py-2.5 px-3">Tanggal & No. Bukti</th>
                                            <th className="py-2.5 px-3">Rekening Kas</th>
                                            <th className="py-2.5 px-3">Penerima / Vendor</th>
                                            <th className="py-2.5 px-3">Uraian / Keterangan</th>
                                            <th className="py-2.5 px-3 text-right">Nominal</th>
                                            <th className="py-2.5 px-3 text-center">Bukti Nota</th>
                                            <th className="py-2.5 px-3">Dicatat Oleh</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {filteredTransactions.map((tx: any) => (
                                            <tr key={tx.id} className="hover:bg-gray-50/60 transition">
                                                <td className="py-2.5 px-3 whitespace-nowrap">
                                                    <div className="font-semibold text-gray-900 font-mono text-[11px]">
                                                        {tx.transaction_number}
                                                    </div>
                                                    <div className="text-[10px] text-gray-400">
                                                        {tx.transaction_date || '-'}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 px-3 text-gray-700 whitespace-nowrap">
                                                    <span className="font-medium">{tx.cash_account?.name || '-'}</span>
                                                </td>
                                                <td className="py-2.5 px-3 text-gray-700">
                                                    {tx.recipient_or_payer || '-'}
                                                </td>
                                                <td className="py-2.5 px-3 text-gray-700 max-w-xs">
                                                    <div className="truncate" title={tx.description}>
                                                        {tx.description}
                                                    </div>
                                                    {tx.reference_number && (
                                                        <span className="text-[10px] text-gray-400 font-mono">
                                                            Ref: {tx.reference_number}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3 text-right whitespace-nowrap font-bold text-indigo-700">
                                                    {formatCurrency(tx.amount)}
                                                </td>
                                                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                                    {tx.receipt_url ? (
                                                        <a
                                                            href={tx.receipt_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-md hover:bg-indigo-100 transition"
                                                        >
                                                            <span>📄</span> Bukti
                                                        </a>
                                                    ) : (
                                                        <span className="text-gray-300">-</span>
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap text-[11px]">
                                                    {tx.recorded_by || '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-gray-50 font-bold border-t border-gray-200 sticky bottom-0">
                                        <tr>
                                            <td colSpan={4} className="py-2.5 px-3 text-right text-gray-700">
                                                Total Belanja Riil Terfilter:
                                            </td>
                                            <td className="py-2.5 px-3 text-right text-indigo-700">
                                                {formatCurrency(filteredTransactions.reduce((acc, curr) => acc + curr.amount, 0))}
                                            </td>
                                            <td colSpan={2}></td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Footer Modal */}
                    <div className="flex items-center justify-end pt-2 border-t border-gray-100">
                        <SecondaryButton onClick={() => setShowExpenseModal(false)}>
                            Tutup
                        </SecondaryButton>
                    </div>
                </div>
            </Modal>
        </>
    );
}

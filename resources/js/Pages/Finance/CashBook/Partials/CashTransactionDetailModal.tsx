import React from 'react';
import { CashTransactionItem } from '@/types';

function terbilang(n: number): string {
    const bilangan = [
        '',
        'Satu',
        'Dua',
        'Tiga',
        'Empat',
        'Lima',
        'Enam',
        'Tujuh',
        'Delapan',
        'Sembilan',
        'Sepuluh',
        'Sebelas',
    ];
    const num = Math.floor(Math.abs(n));
    if (num === 0) return '';
    if (num < 12) return bilangan[num];
    if (num < 20) return (terbilang(num - 10) + ' Belas').trim();
    if (num < 100) return (terbilang(Math.floor(num / 10)) + ' Puluh ' + terbilang(num % 10)).trim();
    if (num < 200) return ('Seratus ' + terbilang(num - 100)).trim();
    if (num < 1000) return (terbilang(Math.floor(num / 100)) + ' Ratus ' + terbilang(num % 100)).trim();
    if (num < 2000) return ('Seribu ' + terbilang(num - 1000)).trim();
    if (num < 1000000) return (terbilang(Math.floor(num / 1000)) + ' Ribu ' + terbilang(num % 1000)).trim();
    if (num < 1000000000) return (terbilang(Math.floor(num / 1000000)) + ' Juta ' + terbilang(num % 1000000)).trim();
    if (num < 1000000000000) return (terbilang(Math.floor(num / 1000000000)) + ' Miliar ' + terbilang(num % 1000000000)).trim();
    return '';
}

function toWords(n: number): string {
    if (!n || n === 0) return 'Nol Rupiah';
    return terbilang(n).trim() + ' Rupiah';
}

interface CashTransactionDetailModalProps {
    transaction: CashTransactionItem | null;
    onClose: () => void;
    onPrintVoucher: (tx: CashTransactionItem) => void;
    onDelete: (tx: CashTransactionItem) => void;
    formatCurrency: (amount: number) => string;
}

export default function CashTransactionDetailModal({
    transaction,
    onClose,
    onPrintVoucher,
    onDelete,
    formatCurrency,
}: CashTransactionDetailModalProps) {
    if (!transaction) return null;

    const isIncome = transaction.type === 'in';
    const categoryName = isIncome
        ? transaction.income_category
            ? `${transaction.income_category.code} - ${transaction.income_category.name}`
            : transaction.source_type.replace('_', ' ').toUpperCase()
        : transaction.expense_category
        ? `${transaction.expense_category.code} - ${transaction.expense_category.name}`
        : 'Beban Operasional';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
            <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
                {/* Header Modal */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            transaction.source_type === 'account_transfer'
                                ? 'bg-amber-100 text-amber-700'
                                : isIncome
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                        }`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {isIncome ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 11l5-5m0 0l5 5m-5-5v12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                                )}
                            </svg>
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-bold text-slate-900">
                                    Detail Transaksi Kas
                                </h3>
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    transaction.source_type === 'account_transfer'
                                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                        : isIncome
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}>
                                    {transaction.source_type === 'account_transfer'
                                        ? 'TRANSFER ANTAR AKUN'
                                        : isIncome
                                        ? 'KAS MASUK (BKM)'
                                        : 'KAS KELUAR (BKK)'}
                                </span>
                            </div>
                            <p className="text-xs text-slate-400 font-mono mt-0.5">
                                {transaction.transaction_number} &bull; {transaction.transaction_date}
                            </p>
                        </div>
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

                {/* Konten Detail */}
                <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                    {/* Kartu Nominal & Terbilang */}
                    <div className={`p-4 rounded-2xl border ${
                        transaction.source_type === 'account_transfer'
                            ? 'bg-amber-50/60 border-amber-200/80'
                            : isIncome
                            ? 'bg-emerald-50/60 border-emerald-200/80'
                            : 'bg-rose-50/60 border-rose-200/80'
                    }`}>
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                {transaction.source_type === 'account_transfer'
                                    ? isIncome
                                        ? 'Transfer Masuk Antar Akun'
                                        : 'Transfer Keluar Antar Akun'
                                    : isIncome
                                    ? 'Jumlah Penerimaan Kas'
                                    : 'Jumlah Pengeluaran Kas'}
                            </span>
                            <span className="text-xs font-bold text-slate-400">
                                IDR
                            </span>
                        </div>
                        <div className={`text-2xl font-black mt-1 ${
                            isIncome ? 'text-emerald-700' : 'text-rose-700'
                        }`}>
                            {isIncome ? '+' : '-'} {formatCurrency(transaction.amount)}
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-200/60 text-xs italic text-slate-600 bg-white/70 p-2.5 rounded-xl">
                            Terbilang: &ldquo;{toWords(transaction.amount)}&rdquo;
                        </div>
                    </div>

                    {/* Informasi Grid Data Lengkap */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        {/* Kategori Pos */}
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <span className="text-[11px] text-slate-400 font-medium block">
                                Pos Kategori
                            </span>
                            <span className="text-sm font-bold text-slate-800 block mt-0.5">
                                {categoryName}
                            </span>
                        </div>

                        {/* Pihak Terkait (Penerima / Penyetor) */}
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <span className="text-[11px] text-slate-400 font-medium block">
                                {isIncome ? 'Penyetor / Pihak Pembayar' : 'Penerima Pembayaran'}
                            </span>
                            <span className="text-sm font-bold text-slate-800 block mt-0.5">
                                {transaction.recipient_or_payer || '-'}
                            </span>
                        </div>

                        {/* Akun Kas & Rekening */}
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <span className="text-[11px] text-slate-400 font-medium block">
                                Akun Kas / Bank
                            </span>
                            <span className="text-sm font-bold text-slate-800 block mt-0.5">
                                {transaction.cash_account?.name || 'Kas'}
                            </span>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                                {transaction.cash_account?.bank_name ? `${transaction.cash_account.bank_name} • ` : ''}
                                No. Rek: <strong className="font-mono text-slate-700">{transaction.cash_account?.account_number || '-'}</strong>
                                {transaction.cash_account?.account_holder ? ` a/n ${transaction.cash_account.account_holder}` : ''}
                            </div>
                        </div>

                        {/* Metode Pembayaran & Kode Referensi */}
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <span className="text-[11px] text-slate-400 font-medium block">
                                Metode &amp; No. Referensi
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800 uppercase">
                                    {transaction.payment_method.replace('_', ' ')}
                                </span>
                                {transaction.reference_number && (
                                    <span className="font-mono text-xs font-semibold text-slate-700">
                                        Ref: {transaction.reference_number}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Uraian Lengkap / Deskripsi */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                        <span className="text-[11px] text-slate-400 font-medium block">
                            Uraian / Deskripsi Keperluan
                        </span>
                        <p className="text-xs text-slate-800 leading-relaxed font-medium">
                            {transaction.description || '-'}
                        </p>
                    </div>

                    {transaction.inter_account_loan && (
                        <div className={`p-4 rounded-xl border space-y-1 text-xs ${
                            transaction.inter_account_loan.status === 'paid'
                                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                                : 'bg-amber-50/70 border-amber-200 text-amber-900'
                        }`}>
                            <div className="font-bold">
                                {transaction.inter_account_loan.status === 'paid'
                                    ? `✓ Lunas Talangan (${transaction.inter_account_loan.loan_number})`
                                    : `⏳ Dana Talangan (${transaction.inter_account_loan.loan_number})`}
                            </div>
                            <p className="text-[11px] leading-relaxed">
                                {transaction.inter_account_loan.status === 'paid'
                                    ? `Pengeluaran ini awalnya menggunakan ${transaction.inter_account_loan.creditor_account?.name}, dan telah dilunasi sehingga dibebankan ke ${transaction.inter_account_loan.debtor_account?.name}${transaction.inter_account_loan.settled_at ? ` pada ${transaction.inter_account_loan.settled_at}` : ''}.`
                                    : `Pengeluaran ini ditalangi oleh ${transaction.inter_account_loan.creditor_account?.name} untuk ${transaction.inter_account_loan.debtor_account?.name} (Status: ${transaction.inter_account_loan.status === 'partial' ? 'Cicilan Sebagian' : 'Belum Lunas'}).`}
                            </p>
                        </div>
                    )}

                    {/* Berkas Lampiran Nota / Kwitansi */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-400 font-medium">
                                Berkas Bukti Nota / Kwitansi Fisik
                            </span>
                            {transaction.receipt_file && (
                                <a
                                    href={`/storage/${transaction.receipt_file}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 underline"
                                >
                                    <span>Buka Dokumen Penuh</span>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                </a>
                            )}
                        </div>

                        {transaction.receipt_file ? (
                            <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200">
                                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                    </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-slate-900 truncate">
                                        {transaction.receipt_file.split('/').pop()}
                                    </p>
                                    <p className="text-[10px] text-slate-400 mt-0.5">
                                        Dokumen tersimpan di penyimpanan aman server sekolah
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-xs text-slate-400 italic py-1">
                                Tidak ada lampiran berkas nota/struk yang diunggah untuk transaksi ini.
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Modal: Tombol Aksi Lengkap */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/70">
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            onDelete(transaction);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold transition cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Hapus Transaksi</span>
                    </button>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition cursor-pointer shadow-2xs"
                        >
                            Tutup
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onPrintVoucher(transaction);
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer shadow-xs"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            <span>Cetak Voucher BKK/BKM</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}


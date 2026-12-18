import React from 'react';
import { CashBookStats, CashTransactionItem, PaginatedData } from '@/types';

interface CashBookPrintModalProps {
    isOpen: boolean;
    onClose: () => void;
    transactions: PaginatedData<CashTransactionItem>;
    stats: CashBookStats;
    startDate?: string;
    endDate?: string;
    systemSettings?: any;
    formatCurrency: (amount: number) => string;
}

export default function CashBookPrintModal({
    isOpen,
    onClose,
    transactions,
    stats,
    startDate,
    endDate,
    systemSettings,
    formatCurrency,
}: CashBookPrintModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto">
            <style>{`
                @media print {
                    body * {
                        visibility: hidden !important;
                    }
                    #cashbook-printable-area, #cashbook-printable-area * {
                        visibility: visible !important;
                    }
                    #cashbook-printable-area {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        margin: 0 !important;
                        padding: 1.5rem !important;
                        background: white !important;
                        box-shadow: none !important;
                        border: none !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>
            <div className="w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
                {/* Header Modal (no-print) */}
                <div className="no-print bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold tracking-wide">
                            Pratinjau Cetak Buku Kas Umum (BKU)
                        </h3>
                        <p className="text-[11px] text-slate-400">
                            Format Dokumen Cetak A4 Akuntansi Resmi ({transactions.total} total data mutasi)
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer"
                        >
                            Tutup
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition cursor-pointer"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            Cetak Buku Kas Sekarang (A4)
                        </button>
                    </div>
                </div>

                {/* Printable Area */}
                <div id="cashbook-printable-area" className="p-8 text-slate-800 bg-white space-y-6">
                    {/* KOP RESMI SEKOLAH */}
                    <div className="flex items-center gap-4 border-b-4 border-double border-slate-900 pb-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700">
                            {systemSettings?.school_logo ? (
                                <img src={systemSettings.school_logo} alt="Logo" className="h-12 w-12 object-contain" />
                            ) : (
                                <svg className="h-10 w-10 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.333A48.357 48.357 0 0012 9.75c-2.551 0-5.056.2-7.5.583V21" />
                                </svg>
                            )}
                        </div>
                        <div className="flex-1 text-center pr-12">
                            <h2 className="text-lg font-black tracking-wider text-slate-900 uppercase">
                                {systemSettings?.school_name || 'SEKOLAH KARAKTER BANGSA'}
                            </h2>
                            <p className="text-xs text-slate-600 mt-0.5">
                                NPSN: {systemSettings?.school_npsn || '10203040'} &bull; SK Izin Operasional Kemendikbudristek
                            </p>
                            <p className="text-[11px] text-slate-500">
                                {systemSettings?.school_address || 'Jl. Pendidikan No. 123, Nusantara'} &bull; Telp: {systemSettings?.school_phone || '021-12345678'}
                            </p>
                        </div>
                    </div>

                    {/* JUDUL DOKUMEN & TANGGAL */}
                    <div className="text-center">
                        <h3 className="text-base font-black tracking-wide text-slate-900 uppercase">
                            Buku Kas Umum (General Cash Ledger)
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Tanggal Cetak: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                            {startDate && endDate ? ` • Periode: ${startDate} s/d ${endDate}` : ''}
                        </p>
                    </div>

                    {/* RINGKASAN SALDO LIKUIDITAS */}
                    <div className="grid grid-cols-3 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-[10px] text-slate-500 font-semibold block uppercase">Total Saldo Likuiditas</span>
                            <span className="text-sm font-bold text-slate-900">{formatCurrency(stats.total_balance)}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                            <span className="text-[10px] text-emerald-700 font-semibold block uppercase">Kas Masuk Bulan Ini</span>
                            <span className="text-sm font-bold text-emerald-800">{formatCurrency(stats.income_this_month)}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                            <span className="text-[10px] text-rose-700 font-semibold block uppercase">Kas Keluar Bulan Ini</span>
                            <span className="text-sm font-bold text-rose-800">{formatCurrency(stats.expense_this_month)}</span>
                        </div>
                    </div>

                    {/* TABEL MUTASI BUKU KAS */}
                    <div className="overflow-hidden rounded-xl border border-slate-200">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                            <thead className="bg-slate-100 font-bold uppercase tracking-wider text-[10px] text-slate-600">
                                <tr>
                                    <th className="px-3 py-2 text-center w-8">No</th>
                                    <th className="px-3 py-2">Tanggal &amp; No. Bukti</th>
                                    <th className="px-3 py-2">Rekening Kas</th>
                                    <th className="px-3 py-2">Pos Kategori</th>
                                    <th className="px-3 py-2">Keterangan</th>
                                    <th className="px-3 py-2 text-right">Debit (Masuk)</th>
                                    <th className="px-3 py-2 text-right">Kredit (Keluar)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 bg-white text-[11px]">
                                {transactions.data.map((tx, idx) => {
                                    const categoryLabel = tx.type === 'out'
                                        ? (tx.expense_category?.name || 'Beban Umum')
                                        : (tx.income_category?.name || 'Pemasukan Umum');
                                    return (
                                        <tr key={tx.id}>
                                            <td className="px-3 py-2 text-center text-slate-400 font-mono">{idx + 1}</td>
                                            <td className="px-3 py-2">
                                                <div className="font-semibold text-slate-900">{tx.transaction_date}</div>
                                                <div className="text-[10px] font-mono text-slate-500">{tx.transaction_number}</div>
                                            </td>
                                            <td className="px-3 py-2">
                                                <div className="font-medium text-slate-800">{tx.cash_account?.name}</div>
                                                <div className="text-[10px] text-slate-400">{tx.cash_account?.account_number || tx.cash_account?.type}</div>
                                            </td>
                                            <td className="px-3 py-2 text-slate-700">
                                                <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                                    tx.type === 'in' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                                }`}>
                                                    {categoryLabel}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 text-slate-600 max-w-xs truncate">
                                                {tx.description}
                                            </td>
                                            <td className="px-3 py-2 text-right font-mono text-emerald-700 font-semibold">
                                                {tx.type === 'in' ? formatCurrency(tx.amount) : '-'}
                                            </td>
                                            <td className="px-3 py-2 text-right font-mono text-rose-700 font-semibold">
                                                {tx.type === 'out' ? formatCurrency(tx.amount) : '-'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* TANDA TANGAN / PENGESAHAN */}
                    <div className="flex justify-between items-end pt-8 text-xs text-center">
                        <div className="w-52">
                            <p className="text-slate-500">Mengetahui,</p>
                            <p className="font-bold text-slate-800 mt-0.5">Kepala Sekolah</p>
                            <div className="h-16" />
                            <p className="font-bold text-slate-900 border-t border-slate-400 pt-1">
                                ( .................................................. )
                            </p>
                            <p className="text-[10px] text-slate-500">NIP / NUPTK</p>
                        </div>
                        <div className="w-52">
                            <p className="text-slate-500">Nusantara, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="font-bold text-slate-800 mt-0.5">Bendahara / Pengelola Keuangan</p>
                            <div className="h-16" />
                            <p className="font-bold text-slate-900 border-t border-slate-400 pt-1">
                                {systemSettings?.finance_treasurer_name || 'Bendahara Sekolah'}
                            </p>
                            <p className="text-[10px] text-slate-500">NIP: {systemSettings?.finance_treasurer_nip || '-'}</p>
                        </div>
                    </div>
                </div>

                {/* Footer Modal (no-print) */}
                <div className="no-print flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
                    <span className="text-xs text-slate-500">
                        Gunakan printer A4 atau pilih "Save as PDF" di dialog cetak browser.
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                        >
                            Tutup
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition cursor-pointer"
                        >
                            Cetak Buku Kas A4
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}


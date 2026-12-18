import React, { useState } from 'react';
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

interface CashTransactionVoucherModalProps {
    transaction: CashTransactionItem | null;
    onClose: () => void;
    systemSettings?: any;
    formatCurrency: (amount: number) => string;
}

export default function CashTransactionVoucherModal({
    transaction,
    onClose,
    systemSettings,
    formatCurrency,
}: CashTransactionVoucherModalProps) {
    const [voucherFormat, setVoucherFormat] = useState<'formal_a4' | 'thermal'>('formal_a4');

    if (!transaction) return null;

    const isExpense = transaction.type === 'out';
    const docTitle = isExpense ? 'BUKTI KAS KELUAR (BKK)' : 'BUKTI KAS MASUK (BKM)';
    const partyLabel = isExpense ? 'Dibayarkan Kepada' : 'Diterima Dari';
    const categoryName = isExpense
        ? transaction.expense_category
            ? `${transaction.expense_category.code} - ${transaction.expense_category.name}`
            : 'Beban Operasional'
        : transaction.income_category
        ? `${transaction.income_category.code} - ${transaction.income_category.name}`
        : 'Penerimaan Kas';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-xs overflow-y-auto">
            <style>{`
                @media print {
                    body * {
                        visibility: hidden !important;
                    }
                    #voucher-printable-area, #voucher-printable-area * {
                        visibility: visible !important;
                    }
                    #voucher-printable-area {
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
            <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
                {/* Header Modal (No Print) */}
                <div className="no-print bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div>
                            <h3 className="text-sm font-bold tracking-wide">
                                Pratinjau Voucher Kas
                            </h3>
                            <p className="text-[11px] text-slate-400 font-mono">
                                {transaction.transaction_number}
                            </p>
                        </div>
                        <div className="ml-4 flex rounded-lg bg-slate-800 p-1 border border-slate-700">
                            <button
                                type="button"
                                onClick={() => setVoucherFormat('formal_a4')}
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                    voucherFormat === 'formal_a4'
                                        ? 'bg-indigo-600 text-white shadow-xs'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                Formal A4
                            </button>
                            <button
                                type="button"
                                onClick={() => setVoucherFormat('thermal')}
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                    voucherFormat === 'thermal'
                                        ? 'bg-indigo-600 text-white shadow-xs'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                Struk Thermal (80mm)
                            </button>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition"
                        >
                            Tutup
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            Cetak
                        </button>
                    </div>
                </div>

                {/* Printable Area */}
                <div id="voucher-printable-area" className="p-6 text-slate-800 bg-white">
                    {voucherFormat === 'formal_a4' ? (
                        /* FORMAT FORMAL A4 */
                        <div className="space-y-4">
                            {/* Kop Lembaga */}
                            <div className="flex items-center gap-4 border-b-2 border-slate-800 pb-3">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700">
                                    {systemSettings?.school_logo ? (
                                        <img
                                            src={systemSettings.school_logo}
                                            alt="Logo Sekolah"
                                            className="h-10 w-10 object-contain"
                                        />
                                    ) : (
                                        <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.333A48.357 48.357 0 0012 9.75c-2.551 0-5.056.2-7.5.583V21" />
                                        </svg>
                                    )}
                                </div>
                                <div className="flex-1 text-center pr-10">
                                    <h2 className="text-base font-black tracking-wider text-slate-900 uppercase">
                                        {systemSettings?.school_name || 'SEKOLAH KARAKTER BANGSA'}
                                    </h2>
                                    <p className="text-[11px] text-slate-600">
                                        {systemSettings?.school_address || 'Jl. Pendidikan No. 123, Nusantara'}
                                    </p>
                                    <p className="text-[10px] text-slate-500">
                                        NPSN: {systemSettings?.school_npsn || '10203040'} &bull; Telp: {systemSettings?.school_phone || '021-12345678'}
                                    </p>
                                </div>
                            </div>

                            {/* Judul & Nomor Voucher */}
                            <div className="text-center pt-1">
                                <h3 className={`text-sm font-black tracking-wider uppercase underline underline-offset-4 ${
                                    isExpense ? 'text-rose-700' : 'text-emerald-700'
                                }`}>
                                    {docTitle}
                                </h3>
                                <p className="text-xs font-mono font-bold text-slate-800 mt-1">
                                    No: {transaction.transaction_number}
                                </p>
                            </div>

                            {/* Rincian Voucher */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2.5 text-xs">
                                <div className="grid grid-cols-3 gap-2">
                                    <span className="text-slate-500 font-medium">Tanggal Transaksi</span>
                                    <span className="col-span-2 font-semibold text-slate-800">: {transaction.transaction_date}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <span className="text-slate-500 font-medium">{partyLabel}</span>
                                    <span className="col-span-2 font-bold text-slate-900">: {transaction.recipient_or_payer || '-'}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <span className="text-slate-500 font-medium">Pos Kategori</span>
                                    <span className="col-span-2 font-semibold text-slate-800">: {categoryName}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <span className="text-slate-500 font-medium">Akun Kas / Bank</span>
                                    <span className="col-span-2 font-semibold text-slate-800">
                                        : {transaction.cash_account?.name || 'Kas'}
                                        {transaction.cash_account?.bank_name ? ` (${transaction.cash_account.bank_name} - ${transaction.cash_account.account_number || '-'})` : ''}
                                    </span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <span className="text-slate-500 font-medium">Metode Pembayaran</span>
                                    <span className="col-span-2 font-semibold text-slate-800 uppercase">
                                        : {transaction.payment_method.replace('_', ' ')}
                                        {transaction.reference_number ? ` (Ref: ${transaction.reference_number})` : ''}
                                    </span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200/60">
                                    <span className="text-slate-500 font-medium">Keperluan / Uraian</span>
                                    <span className="col-span-2 text-slate-800 leading-relaxed font-medium">: {transaction.description}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                                    <span className="text-slate-700 font-bold self-center">Jumlah Pembayaran</span>
                                    <div className="col-span-2">
                                        <div className={`text-base font-black ${
                                            isExpense ? 'text-rose-700' : 'text-emerald-700'
                                        }`}>
                                            {formatCurrency(transaction.amount)}
                                        </div>
                                        <div className="text-[11px] text-slate-600 italic bg-white p-2 rounded-lg border border-slate-200 mt-1">
                                            Terbilang: &ldquo;{toWords(transaction.amount)}&rdquo;
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Lampiran Nota (Jika ada, no-print / thumbnail) */}
                            {transaction.receipt_file && (
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 no-print flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                        </svg>
                                        <span className="text-xs font-semibold text-slate-700">Lampiran Bukti Nota / Kwitansi Tersedia</span>
                                    </div>
                                    <a
                                        href={`/storage/${transaction.receipt_file}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline"
                                    >
                                        Buka Berkas Lampiran &rarr;
                                    </a>
                                </div>
                            )}

                            {/* Lembar Tanda Tangan */}
                            <div className="grid grid-cols-3 gap-4 pt-6 text-center text-[11px]">
                                <div>
                                    <p className="text-slate-500">Menyetujui,</p>
                                    <p className="font-bold text-slate-800 mt-0.5">Kepala Sekolah</p>
                                    <div className="h-16" />
                                    <p className="font-bold text-slate-900 border-t border-slate-400 pt-1">
                                        ( ..................................... )
                                    </p>
                                </div>
                                <div>
                                    <p className="text-slate-500">Dibukukan Oleh,</p>
                                    <p className="font-bold text-slate-800 mt-0.5">Bendahara / Kasir</p>
                                    <div className="h-16" />
                                    <p className="font-bold text-slate-900 border-t border-slate-400 pt-1">
                                        {systemSettings?.finance_treasurer_name || 'Bendahara'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-slate-500">{isExpense ? 'Penerima Uang,' : 'Penyetor Uang,'}</p>
                                    <p className="font-bold text-slate-800 mt-0.5">{partyLabel}</p>
                                    <div className="h-16" />
                                    <p className="font-bold text-slate-900 border-t border-slate-400 pt-1">
                                        {transaction.recipient_or_payer ? `( ${transaction.recipient_or_payer} )` : '( ..................................... )'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* FORMAT STRUK THERMAL 80MM */
                        <div className="mx-auto max-w-[320px] font-mono text-[11px] leading-tight text-slate-800 space-y-2">
                            <div className="text-center pb-2 border-b border-dashed border-slate-400">
                                <h2 className="font-black text-xs uppercase">
                                    {systemSettings?.school_name || 'SEKOLAH KARAKTER BANGSA'}
                                </h2>
                                <p className="text-[10px] text-slate-500">
                                    {systemSettings?.school_address || 'Nusantara'}
                                </p>
                                <p className="font-bold text-xs mt-1 underline">
                                    {docTitle}
                                </p>
                            </div>

                            <div className="space-y-1 text-[10px] pb-2 border-b border-dashed border-slate-400">
                                <div className="flex justify-between">
                                    <span>No. Bukti</span>
                                    <span className="font-bold">{transaction.transaction_number}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Tanggal</span>
                                    <span>{transaction.transaction_date}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Akun</span>
                                    <span>{transaction.cash_account?.name || 'Kas'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Metode</span>
                                    <span className="uppercase">{transaction.payment_method.replace('_', ' ')}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>{partyLabel}</span>
                                    <span className="font-bold">{transaction.recipient_or_payer || '-'}</span>
                                </div>
                            </div>

                            <div className="py-1">
                                <div className="text-[10px] text-slate-500">Kategori:</div>
                                <div className="font-semibold">{categoryName}</div>
                                <div className="text-[10px] text-slate-500 mt-1">Uraian:</div>
                                <div className="text-[10px] italic">{transaction.description}</div>
                            </div>

                            <div className="pt-2 border-t border-dashed border-slate-400">
                                <div className="flex justify-between items-center text-xs font-black">
                                    <span>TOTAL</span>
                                    <span className={isExpense ? 'text-rose-700' : 'text-emerald-700'}>
                                        {formatCurrency(transaction.amount)}
                                    </span>
                                </div>
                                <p className="text-[9px] text-slate-500 italic mt-1 text-center">
                                    &ldquo;{toWords(transaction.amount)}&rdquo;
                                </p>
                            </div>

                            <div className="pt-4 text-center text-[10px] border-t border-dashed border-slate-400 space-y-1">
                                <p>Tanda Tangan Petugas,</p>
                                <div className="h-10" />
                                <p className="font-bold">({systemSettings?.finance_treasurer_name || 'Bendahara'})</p>
                                <p className="text-[8px] text-slate-400 pt-1">
                                    Dicetak otomatis oleh Sistem Keuangan Sekolah
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Modal (No Print) */}
                <div className="no-print flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
                    <span className="text-xs text-slate-500">
                        Voucher resmi akuntansi sekolah &bull; Format BKK/BKM
                    </span>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
                    >
                        Cetak Sekarang
                    </button>
                </div>
            </div>
        </div>
    );
}


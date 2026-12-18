import React, { useState } from 'react';
import { StudentPaymentItem } from '@/types';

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

interface BillingReceiptModalProps {
    receiptPayment: StudentPaymentItem | null;
    onClose: () => void;
    systemSettings?: any;
    formatCurrency: (amount: number) => string;
}

export default function BillingReceiptModal({
    receiptPayment,
    onClose,
    systemSettings,
    formatCurrency,
}: BillingReceiptModalProps) {
    const [receiptFormat, setReceiptFormat] = useState<'formal_a4' | 'thermal'>('formal_a4');

    if (!receiptPayment) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-sm overflow-y-auto">
            <style>{`
                @media print {
                    body * {
                        visibility: hidden !important;
                    }
                    #receipt-printable-area, #receipt-printable-area * {
                        visibility: visible !important;
                    }
                    #receipt-printable-area {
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
                {/* Header Modal & Format Selector (Tidak dicetak) */}
                <div className="no-print bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div>
                            <h3 className="text-sm font-bold tracking-wide">
                                Pratinjau Kuitansi Pembayaran
                            </h3>
                            <p className="text-[11px] text-slate-400 font-mono">
                                {receiptPayment.payment_number}
                            </p>
                        </div>
                        <div className="ml-4 flex rounded-lg bg-slate-800 p-1 border border-slate-700">
                            <button
                                type="button"
                                onClick={() => setReceiptFormat('formal_a4')}
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                    receiptFormat === 'formal_a4'
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                Format Dokumen A4
                            </button>
                            <button
                                type="button"
                                onClick={() => setReceiptFormat('thermal')}
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                    receiptFormat === 'thermal'
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                Struk Mini Kasir
                            </button>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                        <svg
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {/* AREA CETAK KUITANSI RESMI */}
                <div id="receipt-printable-area" className="p-8 text-gray-800 bg-white">
                    {receiptFormat === 'formal_a4' ? (
                        <div className="space-y-6">
                            {/* 1. KOP SURAT RESMI SEKOLAH */}
                            <div className="flex items-center gap-4 border-b-4 border-double border-gray-900 pb-4">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700">
                                    {systemSettings?.school_logo ? (
                                        <img
                                            src={systemSettings.school_logo}
                                            alt="Logo Sekolah"
                                            className="h-12 w-12 object-contain"
                                        />
                                    ) : (
                                        <svg className="h-10 w-10 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.333A48.357 48.357 0 0012 9.75c-2.551 0-5.056.2-7.5.583V21" />
                                        </svg>
                                    )}
                                </div>
                                <div className="flex-1 text-center pr-12">
                                    <h2 className="text-lg font-black tracking-wider text-gray-900 uppercase">
                                        {systemSettings?.school_name || 'SEKOLAH KARAKTER BANGSA'}
                                    </h2>
                                    <p className="text-xs text-gray-600 mt-0.5">
                                        NPSN: {systemSettings?.school_npsn || '10203040'} &bull; SK Izin Operasional Kemendikbudristek
                                    </p>
                                    <p className="text-[11px] text-gray-500">
                                        {systemSettings?.school_address || 'Jl. Pendidikan No. 123, Nusantara'}
                                    </p>
                                    <p className="text-[11px] text-gray-500">
                                        Telp: {systemSettings?.school_phone || '021-12345678'} &bull; Email: {systemSettings?.school_email || 'info@sekolah.sch.id'}
                                    </p>
                                </div>
                            </div>

                            {/* 2. JUDUL DOKUMEN & NOMOR KUITANSI */}
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-base font-black tracking-wide text-gray-900 uppercase">
                                        Tanda Terima Pembayaran (Kuitansi Resmi)
                                    </h3>
                                    <div className="mt-1 flex items-center gap-2 text-xs">
                                        <span className="font-semibold text-gray-500">Nomor Kuitansi:</span>
                                        <span className="font-mono font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                                            {receiptPayment.payment_number}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right text-xs">
                                    <div className="text-gray-500">Tanggal Transaksi:</div>
                                    <div className="font-bold text-gray-900 text-sm">{receiptPayment.payment_date}</div>
                                </div>
                            </div>

                            {/* 3. RINCIAN DATA SISWA & IDENTITAS TAGIHAN */}
                            <div className="grid grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-xs">
                                <div className="space-y-1.5 border-r border-gray-200 pr-4">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        Telah Diterima Dari
                                    </div>
                                    <div className="font-bold text-gray-900 text-sm">
                                        {receiptPayment.student?.name}
                                    </div>
                                    <div className="text-gray-600">
                                        <span className="font-medium">NIS:</span> {receiptPayment.student?.nis || '-'}
                                        {receiptPayment.student?.nisn && ` / NISN: ${receiptPayment.student?.nisn}`}
                                    </div>
                                    <div className="text-gray-600">
                                        <span className="font-medium">Kelas / Rombel:</span>{' '}
                                        {receiptPayment.student?.current_class?.name || 'Tanpa Kelas'}
                                    </div>
                                    <div className="text-gray-600">
                                        <span className="font-medium">Jalur Pendidikan:</span>{' '}
                                        <span className="font-semibold uppercase text-indigo-700">
                                            {receiptPayment.student?.learning_type || 'Reguler'}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-1.5 pl-2">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        Peruntukan Pembayaran
                                    </div>
                                    <div className="font-bold text-gray-900 text-sm">
                                        {receiptPayment.student_invoice?.title || 'Pembayaran Tagihan Sekolah'}
                                    </div>
                                    <div className="text-gray-600 font-mono">
                                        <span className="font-medium font-sans">No. Invoice:</span>{' '}
                                        {receiptPayment.student_invoice?.invoice_number || '-'}
                                    </div>
                                    {receiptPayment.student_invoice?.period && (
                                        <div className="text-gray-600">
                                            <span className="font-medium">Periode Tagihan:</span>{' '}
                                            <span className="font-semibold text-gray-800">
                                                {receiptPayment.student_invoice?.period}
                                            </span>
                                        </div>
                                    )}
                                    <div className="text-gray-600">
                                        <span className="font-medium">Metode Setor:</span>{' '}
                                        <span className="font-semibold uppercase text-gray-800">
                                            {receiptPayment.payment_method.replace('_', ' ')}
                                        </span>
                                        {receiptPayment.reference_number && (
                                            <span className="ml-1 font-mono text-[11px] text-gray-500">
                                                ({receiptPayment.reference_number})
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* 4. TABEL RINCIAN NOMINAL & STATUS SISA */}
                            <div className="overflow-hidden rounded-xl border border-gray-200">
                                <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
                                    <thead className="bg-gray-100 font-bold uppercase tracking-wider text-[11px] text-gray-600">
                                        <tr>
                                            <th className="px-4 py-2.5">Deskripsi Komponen Keuangan</th>
                                            <th className="px-4 py-2.5 text-right">Nilai Tagihan</th>
                                            <th className="px-4 py-2.5 text-right">Terbayar Lalu</th>
                                            <th className="px-4 py-2.5 text-right bg-emerald-50 text-emerald-900">
                                                Dibayar Saat Ini
                                            </th>
                                            <th className="px-4 py-2.5 text-right">Sisa Kewajiban</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        <tr>
                                            <td className="px-4 py-3 font-medium text-gray-900">
                                                {receiptPayment.student_invoice?.title}
                                                {receiptPayment.notes && (
                                                    <div className="text-[11px] text-gray-500 italic mt-0.5">
                                                        Catatan: "{receiptPayment.notes}"
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono text-gray-700">
                                                {formatCurrency(receiptPayment.student_invoice?.total_amount || receiptPayment.amount)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono text-gray-500">
                                                {formatCurrency(
                                                    Math.max(
                                                        0,
                                                        (receiptPayment.student_invoice?.paid_amount || receiptPayment.amount) -
                                                            receiptPayment.amount,
                                                    ),
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700 bg-emerald-50/50 text-sm">
                                                {formatCurrency(receiptPayment.amount)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono font-bold text-gray-800">
                                                {formatCurrency(receiptPayment.student_invoice?.remaining_amount || 0)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            {/* 5. TERBILANG */}
                            <div className="rounded-xl border border-dashed border-gray-300 bg-amber-50/60 p-3.5 text-xs">
                                <span className="font-bold text-gray-700 uppercase tracking-wider text-[10px] block">
                                    Jumlah Pembayaran Diterima (Terbilang):
                                </span>
                                <div className="font-semibold italic text-amber-900 text-sm mt-0.5">
                                    "{toWords(receiptPayment.amount)}"
                                </div>
                            </div>

                            {/* 6. STEMPEL VALIDASI, QR CODE & TANDA TANGAN */}
                            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                {/* Stempel & QR Code */}
                                <div className="flex items-center gap-4">
                                    {/* Stylized QR Code SVG */}
                                    <div className="p-2 border border-gray-200 rounded-xl bg-white shadow-sm flex flex-col items-center">
                                        <svg className="w-16 h-16 text-gray-800" viewBox="0 0 100 100" fill="currentColor">
                                            {/* Corner Top-Left */}
                                            <rect x="5" y="5" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" rx="3" />
                                            <rect x="14" y="14" width="12" height="12" />
                                            {/* Corner Top-Right */}
                                            <rect x="65" y="5" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" rx="3" />
                                            <rect x="74" y="14" width="12" height="12" />
                                            {/* Corner Bottom-Left */}
                                            <rect x="5" y="65" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" rx="3" />
                                            <rect x="14" y="74" width="12" height="12" />
                                            {/* Data Matrix Dots */}
                                            <rect x="42" y="8" width="8" height="8" />
                                            <rect x="50" y="20" width="8" height="8" />
                                            <rect x="42" y="32" width="8" height="8" />
                                            <rect x="10" y="44" width="8" height="8" />
                                            <rect x="22" y="48" width="8" height="8" />
                                            <rect x="36" y="44" width="8" height="8" />
                                            <rect x="48" y="48" width="8" height="8" />
                                            <rect x="60" y="44" width="8" height="8" />
                                            <rect x="72" y="48" width="8" height="8" />
                                            <rect x="84" y="44" width="8" height="8" />
                                            <rect x="45" y="60" width="8" height="8" />
                                            <rect x="58" y="65" width="8" height="8" />
                                            <rect x="48" y="78" width="8" height="8" />
                                            <rect x="70" y="70" width="8" height="8" />
                                            <rect x="82" y="82" width="8" height="8" />
                                        </svg>
                                        <span className="text-[9px] font-mono text-gray-400 mt-1 uppercase">Scan Validasi</span>
                                    </div>

                                    {/* Status Stamp */}
                                    <div>
                                        {(receiptPayment.student_invoice?.remaining_amount === 0 || receiptPayment.student_invoice?.status === 'lunas') ? (
                                            <div className="rounded-xl border-2 border-emerald-600 bg-emerald-50/60 px-4 py-2 text-center rotate-[-3deg] shadow-sm">
                                                <div className="text-xs font-black uppercase tracking-widest text-emerald-700">
                                                    LUNAS / VERIFIED
                                                </div>
                                                <div className="text-[9px] text-emerald-800 font-mono">
                                                    Sah &bull; Masuk Kas Sekolah
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="rounded-xl border-2 border-amber-600 bg-amber-50/60 px-4 py-2 text-center rotate-[-3deg] shadow-sm">
                                                <div className="text-xs font-black uppercase tracking-widest text-amber-700">
                                                    CICILAN BERJALAN
                                                </div>
                                                <div className="text-[9px] text-amber-800 font-mono">
                                                    Sisa: {formatCurrency(receiptPayment.student_invoice?.remaining_amount || 0)}
                                                </div>
                                            </div>
                                        )}
                                        <p className="mt-1.5 text-[10px] text-gray-400">
                                            Dokumen digital ini diterbitkan secara otomatis dan sah.
                                        </p>
                                    </div>
                                </div>

                                {/* Tanda Tangan Kasir */}
                                <div className="text-center w-52">
                                    <div className="text-[11px] text-gray-500">
                                        Nusantara, {receiptPayment.payment_date}
                                    </div>
                                    <div className="text-[11px] font-semibold text-gray-700">
                                        Petugas Kasir / Keuangan,
                                    </div>
                                    <div className="h-14 flex items-end justify-center">
                                        <div className="font-mono text-[10px] text-gray-300 italic">
                                            [Digital Signature]
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-400 pt-1 font-bold text-gray-900 text-xs">
                                        {receiptPayment.recorded_by_user?.name || 'Bagian Keuangan Sekolah'}
                                    </div>
                                    <div className="text-[10px] text-gray-400">
                                        Bendahara Penerima
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* STRUK THERMAL 58-80MM MINI */
                        <div className="max-w-[340px] mx-auto font-mono text-xs text-gray-900 space-y-3 p-4 border border-dashed border-gray-300 bg-gray-50 rounded-xl">
                            <div className="text-center border-b border-dashed border-gray-400 pb-3">
                                <div className="font-black text-sm uppercase">
                                    {systemSettings?.school_name || 'SEKOLAH KARAKTER BANGSA'}
                                </div>
                                <div className="text-[10px] text-gray-600">
                                    {systemSettings?.school_address || 'Jl. Pendidikan No. 123'}
                                </div>
                                <div className="text-[10px] text-gray-600">
                                    Telp: {systemSettings?.school_phone || '021-12345678'}
                                </div>
                            </div>

                            <div className="text-[11px] space-y-0.5 border-b border-dashed border-gray-400 pb-2">
                                <div className="flex justify-between">
                                    <span>No:</span>
                                    <span className="font-bold">{receiptPayment.payment_number}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Tgl:</span>
                                    <span>{receiptPayment.payment_date}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Kasir:</span>
                                    <span>{receiptPayment.recorded_by_user?.name || 'Kasir TU'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Siswa:</span>
                                    <span className="font-bold">{receiptPayment.student?.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>NIS:</span>
                                    <span>{receiptPayment.student?.nis || '-'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Kelas:</span>
                                    <span>{receiptPayment.student?.current_class?.name || 'Reguler'}</span>
                                </div>
                            </div>

                            <div className="border-b border-dashed border-gray-400 pb-2 space-y-1">
                                <div className="font-bold text-gray-800">
                                    {receiptPayment.student_invoice?.title}
                                </div>
                                <div className="flex justify-between text-[11px]">
                                    <span>Total Tagihan:</span>
                                    <span>{formatCurrency(receiptPayment.student_invoice?.total_amount || receiptPayment.amount)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-sm text-emerald-800 border-t border-dotted border-gray-300 pt-1">
                                    <span>BAYAR ({receiptPayment.payment_method.toUpperCase()}):</span>
                                    <span>{formatCurrency(receiptPayment.amount)}</span>
                                </div>
                                <div className="flex justify-between text-[11px]">
                                    <span>Sisa Tagihan:</span>
                                    <span className="font-bold">{formatCurrency(receiptPayment.student_invoice?.remaining_amount || 0)}</span>
                                </div>
                            </div>

                            <div className="text-center pt-1 text-[10px] text-gray-500 space-y-1">
                                <div className="font-bold uppercase tracking-wider text-gray-700">
                                    {(receiptPayment.student_invoice?.remaining_amount === 0 || receiptPayment.student_invoice?.status === 'lunas')
                                        ? '*** LUNAS / VERIFIED ***'
                                        : '*** CICILAN TERCATAT ***'}
                                </div>
                                <div>Terima kasih atas pembayaran Anda.</div>
                                <div>Simpan struk ini sebagai bukti pembayaran yang sah.</div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Aksi Modal (Tidak dicetak) */}
                <div className="no-print flex items-center justify-between border-t border-gray-100 bg-gray-50 px-6 py-4">
                    <span className="text-xs text-gray-500">
                        Tekan Cetak untuk mencetak atau simpan ke file PDF via browser printer dialog.
                    </span>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100"
                        >
                            Tutup
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-700 transition"
                        >
                            <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                />
                            </svg>
                            Cetak Kuitansi Sekarang
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

import React from 'react';
import { BillingStats, PaginatedData, StudentInvoiceItem } from '@/types';

interface BillingRecapPrintModalProps {
    isOpen: boolean;
    onClose: () => void;
    invoices: PaginatedData<StudentInvoiceItem>;
    stats: BillingStats;
    systemSettings?: any;
    formatCurrency: (amount: number) => string;
    filterInfo?: {
        startDate?: string;
        endDate?: string;
        dateType?: string;
        selectedPeriod?: string;
    };
}

export default function BillingRecapPrintModal({
    isOpen,
    onClose,
    invoices,
    stats,
    systemSettings,
    formatCurrency,
    filterInfo,
}: BillingRecapPrintModalProps) {
    if (!isOpen) return null;

    const { startDate, endDate, dateType, selectedPeriod } = filterInfo || {};

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-sm overflow-y-auto">
            <style>{`
                @media print {
                    body * {
                        visibility: hidden !important;
                    }
                    #recap-printable-area, #recap-printable-area * {
                        visibility: visible !important;
                    }
                    #recap-printable-area {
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
            <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
                {/* Header Modal (no-print) */}
                <div className="no-print bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold tracking-wide">
                            Pratinjau Rekapitulasi Tagihan & Piutang Siswa
                        </h3>
                        <p className="text-[11px] text-slate-400">
                            Format Dokumen Cetak A4 Resmi ({invoices.total} total data tagihan)
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                        >
                            Tutup
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            Cetak Dokumen Sekarang (A4)
                        </button>
                    </div>
                </div>

                {/* Printable Document Area */}
                <div id="recap-printable-area" className="p-8 text-gray-800 bg-white space-y-6">
                    {/* KOP RESMI SEKOLAH */}
                    <div className="flex items-center gap-4 border-b-4 border-double border-gray-900 pb-4">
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
                            <h2 className="text-lg font-black tracking-wider text-gray-900 uppercase">
                                {systemSettings?.school_name || 'SEKOLAH KARAKTER BANGSA'}
                            </h2>
                            <p className="text-xs text-gray-600 mt-0.5">
                                NPSN: {systemSettings?.school_npsn || '10203040'} &bull; SK Izin Operasional Kemendikbudristek
                            </p>
                            <p className="text-[11px] text-gray-500">
                                {systemSettings?.school_address || 'Jl. Pendidikan No. 123, Nusantara'} &bull; Telp: {systemSettings?.school_phone || '021-12345678'}
                            </p>
                        </div>
                    </div>

                    {/* JUDUL REKAP & TANGGAL */}
                    <div className="text-center">
                        <h3 className="text-base font-black tracking-wide text-gray-900 uppercase">
                            Laporan Rekapitulasi Tagihan & Tunggakan Siswa
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Tanggal Cetak: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                            {startDate && endDate
                                ? ` • Tanggal (${dateType === 'due_date' ? 'Jatuh Tempo' : 'Terbit'}): ${startDate} s/d ${endDate}`
                                : startDate
                                ? ` • Dari Tanggal: ${startDate}`
                                : endDate
                                ? ` • Sampai Tanggal: ${endDate}`
                                : selectedPeriod
                                ? ` • Periode: ${selectedPeriod}`
                                : ''}
                        </p>
                    </div>

                    {/* RINGKASAN METRIK FINANSIAL */}
                    <div className="grid grid-cols-4 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                            <span className="text-[10px] text-gray-500 font-semibold block uppercase">Total Tagihan</span>
                            <span className="text-sm font-bold text-gray-900">{formatCurrency(stats.total_billed)}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                            <span className="text-[10px] text-emerald-700 font-semibold block uppercase">Kas Masuk</span>
                            <span className="text-sm font-bold text-emerald-800">{formatCurrency(stats.total_paid)}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                            <span className="text-[10px] text-amber-700 font-semibold block uppercase">Sisa Piutang</span>
                            <span className="text-sm font-bold text-amber-800">{formatCurrency(stats.total_unpaid)}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                            <span className="text-[10px] text-indigo-700 font-semibold block uppercase">Kolektibilitas</span>
                            <span className="text-sm font-bold text-indigo-800">{stats.collection_rate}%</span>
                        </div>
                    </div>

                    {/* TABEL DATA REKAP */}
                    <div className="overflow-hidden rounded-xl border border-gray-200">
                        <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
                            <thead className="bg-gray-100 font-bold uppercase tracking-wider text-[10px] text-gray-600">
                                <tr>
                                    <th className="px-3 py-2 text-center w-8">No</th>
                                    <th className="px-3 py-2">Siswa & Rombel</th>
                                    <th className="px-3 py-2">Invoice & Pos Tarif</th>
                                    <th className="px-3 py-2">Jatuh Tempo</th>
                                    <th className="px-3 py-2 text-right">Tagihan</th>
                                    <th className="px-3 py-2 text-right">Terbayar</th>
                                    <th className="px-3 py-2 text-right">Sisa Tunggakan</th>
                                    <th className="px-3 py-2 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white text-[11px]">
                                {invoices.data.map((inv, idx) => (
                                    <tr key={inv.id}>
                                        <td className="px-3 py-2 text-center text-gray-400 font-mono">{idx + 1}</td>
                                        <td className="px-3 py-2">
                                            <div className="font-bold text-gray-900">{inv.student?.name}</div>
                                            <div className="text-[10px] text-gray-500">
                                                NIS: {inv.student?.nis || '-'} &bull; {inv.student?.current_class?.name || 'Tanpa Kelas'}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2">
                                            <div className="font-semibold text-gray-800">{inv.title}</div>
                                            <div className="text-[10px] font-mono text-gray-500">{inv.invoice_number}</div>
                                        </td>
                                        <td className="px-3 py-2 text-gray-600 font-mono">{inv.due_date}</td>
                                        <td className="px-3 py-2 text-right font-mono text-gray-700">{formatCurrency(inv.total_amount)}</td>
                                        <td className="px-3 py-2 text-right font-mono text-emerald-600">{formatCurrency(inv.paid_amount)}</td>
                                        <td className="px-3 py-2 text-right font-mono font-bold text-rose-600">{formatCurrency(inv.remaining_amount)}</td>
                                        <td className="px-3 py-2 text-center">
                                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                                                inv.status === 'lunas' ? 'bg-emerald-100 text-emerald-800' :
                                                inv.status === 'sebagian' ? 'bg-amber-100 text-amber-800' :
                                                'bg-slate-100 text-slate-700'
                                            }`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* TANDA TANGAN / PENGESAHAN */}
                    <div className="flex justify-between items-end pt-8 text-xs text-center">
                        <div className="w-52">
                            <p className="text-gray-500">Mengetahui,</p>
                            <p className="font-bold text-gray-800 mt-0.5">Kepala Sekolah</p>
                            <div className="h-16"></div>
                            <p className="font-bold text-gray-900 border-t border-gray-400 pt-1">
                                ( .................................................. )
                            </p>
                            <p className="text-[10px] text-gray-500">NIP / NUPTK</p>
                        </div>
                        <div className="w-52">
                            <p className="text-gray-500">Nusantara, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p className="font-bold text-gray-800 mt-0.5">Bendahara / Bagian Keuangan</p>
                            <div className="h-16"></div>
                            <p className="font-bold text-gray-900 border-t border-gray-400 pt-1">
                                {systemSettings?.finance_treasurer_name || 'Bendahara Sekolah'}
                            </p>
                            <p className="text-[10px] text-gray-500">NIP: {systemSettings?.finance_treasurer_nip || '-'}</p>
                        </div>
                    </div>
                </div>

                {/* Footer Modal (no-print) */}
                <div className="no-print flex items-center justify-between border-t border-gray-100 bg-gray-50 px-6 py-4">
                    <span className="text-xs text-gray-500">
                        Gunakan dialog print browser untuk menyimpan langsung ke PDF atau mencetak ke printer A4.
                    </span>
                    <div className="flex items-center gap-2">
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
                            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-700"
                        >
                            Cetak Rekap A4
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

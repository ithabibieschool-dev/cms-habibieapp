import { ParentPortalOverview, Student, StudentPaymentItem } from '@/types';
import React, { useState } from 'react';
import { formatRupiah } from '../types';

interface Props {
    billing: ParentPortalOverview['billing'];
    student: Student;
    schoolName?: string;
    onSelectReceipt: (payment: StudentPaymentItem) => void;
}

export default function ParentBillingTab({
    billing,
    student,
    schoolName,
    onSelectReceipt,
}: Props) {
    const [copiedBankId, setCopiedBankId] = useState<number | null>(null);

    const handleCopyAccount = (bankId: number, accNumber: string) => {
        navigator.clipboard.writeText(accNumber);
        setCopiedBankId(bankId);
        setTimeout(() => setCopiedBankId(null), 2000);
    };

    return (
        <div className="space-y-6">
            {/* 1. Petunjuk Transfer & Rekening Bank Resmi Sekolah */}
            {billing.official_bank_accounts && billing.official_bank_accounts.length > 0 && (
                <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/40 p-5 shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-100/80 pb-3.5">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-xs">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                    />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Rekening Bank Resmi Penampung Pembayaran Sekolah
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Transfer pembayaran SPP & biaya pendidikan hanya melalui nomor rekening resmi di bawah ini.
                                </p>
                            </div>
                        </div>
                        <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-100/70 px-2.5 py-1 rounded-full w-fit">
                            Verifikasi otomatis / manual via bendahara
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-4">
                        {billing.official_bank_accounts.map((acc) => (
                            <div
                                key={acc.id}
                                className="rounded-xl border border-indigo-200/60 bg-white p-3.5 shadow-2xs hover:border-indigo-300 transition"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-indigo-900 uppercase tracking-wide">
                                        {acc.bank_name || acc.name}
                                    </span>
                                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full">
                                        Rekening Aktif
                                    </span>
                                </div>
                                <div className="mt-2 flex items-baseline justify-between gap-2">
                                    <span className="font-mono text-base font-bold text-slate-900 tracking-wider">
                                        {acc.account_number || '-'}
                                    </span>
                                    {acc.account_number && (
                                        <button
                                            type="button"
                                            onClick={() => handleCopyAccount(acc.id, acc.account_number || '')}
                                            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition"
                                            title="Salin nomor rekening"
                                        >
                                            {copiedBankId === acc.id ? 'Tersalin ✓' : 'Salin'}
                                        </button>
                                    )}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-500">
                                    a.n. <strong className="text-slate-700">{acc.account_holder || schoolName || 'Sekolah'}</strong>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-indigo-100/60 flex items-center gap-2 text-[11px] text-slate-500">
                        <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <span>
                            Harap cantumkan <strong>NIS ({student.nis})</strong> atau <strong>No. Invoice</strong> pada berita transfer untuk mempermudah penerbitan kuitansi sah.
                        </span>
                    </div>
                </div>
            )}

            {/* 2. Tabel Tagihan SPP & Biaya Pendidikan */}
            <div className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">Daftar Tagihan Biaya Pendidikan</h3>
                        <p className="text-xs text-slate-500">
                            Rincian tagihan SPP bulanan, modul, dan biaya ujian siswa terpadu.
                        </p>
                    </div>
                    <div className="text-right">
                        <span className="text-[11px] text-slate-500">Sisa Tunggakan:</span>
                        <div
                            className={`font-mono font-bold text-sm ${
                                billing.total_arrears > 0 ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                        >
                            {formatRupiah(billing.total_arrears)}
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                        <thead className="bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3">No. Invoice & Tagihan</th>
                                <th className="px-5 py-3">Pos & Rekening Penampung</th>
                                <th className="px-5 py-3">Jatuh Tempo</th>
                                <th className="px-5 py-3 text-right">Total Tagihan</th>
                                <th className="px-5 py-3 text-right">Terbayar</th>
                                <th className="px-5 py-3 text-right">Sisa Tunggakan</th>
                                <th className="px-5 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-600">
                            {billing.invoices.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                                        Belum ada invoice tagihan yang diterbitkan untuk siswa ini.
                                    </td>
                                </tr>
                            ) : (
                                billing.invoices.map((inv) => {
                                    const hasCustomTariff =
                                        billing.student_custom_tariffs?.some(
                                            (ct) => ct.fee_tariff_id === inv.fee_tariff_id
                                        ) ||
                                        (inv.fee_tariff?.amount && inv.total_amount < inv.fee_tariff.amount);

                                    return (
                                        <tr key={inv.id} className="hover:bg-slate-50/50">
                                            <td className="px-5 py-3.5">
                                                <div className="font-semibold text-slate-900">{inv.title}</div>
                                                <div className="font-mono text-[11px] text-slate-400">
                                                    {inv.invoice_number}
                                                </div>
                                                {hasCustomTariff && (
                                                    <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                        ✨ Beasiswa / Tarif Khusus
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="font-medium text-slate-800">
                                                    {inv.fee_tariff?.name || 'Pos Standar'}
                                                </div>
                                                {inv.fee_tariff?.cash_account ? (
                                                    <div className="text-[11px] text-indigo-600 font-medium mt-0.5">
                                                        🏦{' '}
                                                        {inv.fee_tariff.cash_account.bank_name ||
                                                            inv.fee_tariff.cash_account.name}{' '}
                                                        {inv.fee_tariff.cash_account.account_number && (
                                                            <span className="font-mono text-[10px] text-slate-500">
                                                                ({inv.fee_tariff.cash_account.account_number})
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="text-[11px] text-slate-400 italic">
                                                        Kas Utama Sekolah
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-700">{inv.due_date}</td>
                                            <td className="px-5 py-3.5 text-right font-mono font-semibold text-slate-900">
                                                {formatRupiah(inv.total_amount)}
                                                {inv.fee_tariff?.amount && inv.fee_tariff.amount !== inv.total_amount && (
                                                    <div className="text-[10px] text-slate-400 line-through">
                                                        {formatRupiah(inv.fee_tariff.amount)}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-mono font-semibold text-emerald-600">
                                                {formatRupiah(inv.paid_amount)}
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-mono font-bold text-amber-700">
                                                {formatRupiah(inv.remaining_amount)}
                                            </td>
                                            <td className="px-5 py-3.5 text-center">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                                                        inv.status === 'lunas'
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : inv.status === 'sebagian'
                                                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                                                    }`}
                                                >
                                                    {inv.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 3. Riwayat Pembayaran Sah (Kuitansi Resmi) */}
            <div className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">Riwayat Pembayaran Sah (Kuitansi Resmi)</h3>
                        <p className="text-xs text-slate-500">
                            Daftar kuitansi pembayaran resmi yang telah disahkan oleh kasir/bendahara sekolah.
                        </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">
                        {billing.recent_payments.length} Kuitansi Diterbitkan
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                        <thead className="bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3">No. Kuitansi</th>
                                <th className="px-5 py-3">Tanggal Bayar</th>
                                <th className="px-5 py-3">Tagihan Terkait</th>
                                <th className="px-5 py-3">Metode & Rekening</th>
                                <th className="px-5 py-3 text-right">Nominal</th>
                                <th className="px-5 py-3 text-center">Dokumen Kuitansi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-600">
                            {billing.recent_payments.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                                        Belum ada riwayat pembayaran yang tercatat.
                                    </td>
                                </tr>
                            ) : (
                                billing.recent_payments.map((pay) => (
                                    <tr key={pay.id} className="hover:bg-slate-50/50">
                                        <td className="px-5 py-3.5 font-mono font-bold text-indigo-700">
                                            {pay.payment_number}
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-800">{pay.payment_date}</td>
                                        <td className="px-5 py-3.5 font-medium text-slate-900">
                                            {pay.student_invoice?.title || 'Tagihan Sekolah'}
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-700">
                                            <span className="font-semibold uppercase text-xs">
                                                {pay.payment_method.replace('_', ' ')}
                                            </span>
                                            {pay.student_invoice?.fee_tariff?.cash_account && (
                                                <div className="text-[10px] text-slate-500 font-medium">
                                                    via {pay.student_invoice.fee_tariff.cash_account.name}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-mono font-bold text-emerald-600 text-sm">
                                            {formatRupiah(pay.amount)}
                                        </td>
                                        <td className="px-5 py-3.5 text-center">
                                            <button
                                                type="button"
                                                onClick={() => onSelectReceipt(pay)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition shadow-2xs"
                                                title="Cetak Kuitansi Pembayaran Sah"
                                            >
                                                <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                                    />
                                                </svg>
                                                <span>Cetak Kuitansi</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

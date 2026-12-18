import React from 'react';

export interface StepDetailItem {
    label: string;
    value: string;
}

export interface StepItem {
    id: string;
    number: number;
    title: string;
    subtitle: string;
    status: 'completed' | 'current' | 'upcoming' | 'rejected';
    date: string | null;
    badge: string;
    badge_color: 'emerald' | 'blue' | 'amber' | 'violet' | 'indigo' | 'rose' | 'slate';
    summary: string;
    details: StepDetailItem[];
    offer_data?: any;
    payment_data?: any;
    deal_data?: any;
}

interface Props {
    steps: StepItem[];
    getStepIcon: (status: StepItem['status'], num: number) => React.ReactNode;
    getBadgeClass: (color: StepItem['badge_color']) => string;
}

export default function CandidateTimelineTab({
    steps,
    getStepIcon,
    getBadgeClass,
}: Props) {
    return (
        <div className="space-y-4">
            {steps.map((st) => (
                <div
                    key={st.id}
                    className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                        st.status === 'completed'
                            ? 'border-slate-200/90 shadow-xs'
                            : st.status === 'current'
                            ? 'border-indigo-300 ring-2 ring-indigo-50 shadow-sm'
                            : 'border-slate-200/60 opacity-80'
                    }`}
                >
                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 border-b border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="shrink-0">{getStepIcon(st.status, st.number)}</div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h4 className="text-sm sm:text-base font-bold text-slate-900">
                                        Tahap {st.number}: {st.title}
                                    </h4>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getBadgeClass(
                                            st.badge_color
                                        )}`}
                                    >
                                        {st.badge}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">{st.subtitle}</p>
                            </div>
                        </div>

                        {st.date && (
                            <div className="text-xs text-slate-500 font-medium sm:text-right shrink-0">
                                Tanggal: <strong className="text-slate-800">{st.date}</strong>
                            </div>
                        )}
                    </div>

                    <div className="p-4 sm:p-5 space-y-4">
                        {/* Ringkasan status */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-700 leading-relaxed">
                            {st.summary}
                        </div>

                        {/* Data Fields */}
                        {st.details.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                {st.details.map((d, dIdx) => (
                                    <div key={dIdx} className="p-2.5 rounded-lg border border-slate-100 bg-white">
                                        <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                                            {d.label}
                                        </div>
                                        <div className="text-xs font-bold text-slate-800 mt-0.5 break-words">
                                            {d.value}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Rincian Khusus Tahap Penawaran Biaya (Offer Data) */}
                        {st.offer_data && (
                            <div className="mt-3 p-4 rounded-xl border border-purple-200 bg-purple-50/40 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                                        <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <span>Rincian Biaya Kesepakatan (No: {st.offer_data.offer_number})</span>
                                    </div>
                                    {st.offer_data.print_url && (
                                        <a
                                            href={st.offer_data.print_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-2.5 py-1 rounded-lg bg-white border border-purple-200 hover:bg-purple-100 text-purple-700 font-bold text-xs transition inline-flex items-center gap-1 shadow-2xs"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                            </svg>
                                            <span>Cetak Surat Penawaran A4</span>
                                        </a>
                                    )}
                                </div>

                                {/* Item custom tambahan jika ada */}
                                {st.offer_data.custom_fee_items && st.offer_data.custom_fee_items.length > 0 && (
                                    <div className="overflow-x-auto bg-white rounded-lg border border-purple-100">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-purple-50 text-purple-900 font-semibold border-b border-purple-100">
                                                <tr>
                                                    <th className="py-2 px-3">Komponen Biaya</th>
                                                    <th className="py-2 px-3 text-right">Nominal Acuan</th>
                                                    <th className="py-2 px-3 text-right">Hasil Negosiasi</th>
                                                    <th className="py-2 px-3">Tujuan Kas & Kategori</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-purple-50">
                                                {st.offer_data.custom_fee_items.map((it: any, iIdx: number) => (
                                                    <tr key={iIdx}>
                                                        <td className="py-2 px-3 font-semibold text-slate-800">{it.name}</td>
                                                        <td className="py-2 px-3 text-right text-slate-500">
                                                            Rp {Number(it.standard_amount || 0).toLocaleString('id-ID')}
                                                        </td>
                                                        <td className="py-2 px-3 text-right font-bold text-purple-700">
                                                            Rp {Number(it.negotiated_amount || 0).toLocaleString('id-ID')}
                                                        </td>
                                                        <td className="py-2 px-3 text-slate-600 text-[11px]">
                                                            {it.cash_account_name || 'Kas Utama'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Rincian cicilan termin jika ada */}
                                {st.offer_data.installment_details && st.offer_data.installment_details.length > 0 && (
                                    <div className="bg-white p-3 rounded-lg border border-purple-100 space-y-2">
                                        <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                                            <span>Jadwal Termin Pembayaran ({st.offer_data.installment_count}x Cicilan):</span>
                                            {st.offer_data.down_payment > 0 && (
                                                <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                                    DP: Rp {Number(st.offer_data.down_payment).toLocaleString('id-ID')}
                                                </span>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                            {st.offer_data.installment_details.map((inst: any, instIdx: number) => (
                                                <div key={instIdx} className="p-2 rounded border border-slate-100 bg-slate-50 text-xs">
                                                    <div className="font-bold text-slate-800">{inst.name}</div>
                                                    <div className="text-purple-700 font-extrabold mt-0.5">
                                                        Rp {Number(inst.amount || 0).toLocaleString('id-ID')}
                                                    </div>
                                                    <div className="text-[10px] text-slate-400 mt-0.5">
                                                        Jatuh Tempo: {inst.due_date}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Rincian Khusus Tahap Verifikasi Pembayaran (Payment Data) */}
                        {st.payment_data && (
                            <div className="mt-3 p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                        <span>Daftar Verifikasi Item Pembayaran</span>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                        st.payment_data.verification_status === 'lunas'
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : st.payment_data.verification_status === 'sebagian_lunas'
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-amber-100 text-amber-800'
                                    }`}>
                                        {st.payment_data.verification_status === 'lunas'
                                            ? '✓ LUNAS SEMUA'
                                            : st.payment_data.verification_status === 'sebagian_lunas'
                                            ? 'SEBAGIAN LUNAS'
                                            : 'BELUM BAYAR'}
                                    </span>
                                </div>

                                {/* List Item Pembayaran */}
                                {st.payment_data.items && st.payment_data.items.length > 0 && (
                                    <div className="overflow-x-auto bg-white rounded-lg border border-blue-100">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-blue-50 text-blue-900 font-semibold border-b border-blue-100">
                                                <tr>
                                                    <th className="py-2 px-3">Item Pembayaran</th>
                                                    <th className="py-2 px-3">Kategori</th>
                                                    <th className="py-2 px-3 text-right">Nominal</th>
                                                    <th className="py-2 px-3 text-center">Status Pembayaran</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-blue-50">
                                                {st.payment_data.items.map((item: any, itmIdx: number) => (
                                                    <tr key={itmIdx} className={item.is_paid ? 'bg-emerald-50/20' : ''}>
                                                        <td className="py-2 px-3 font-medium text-slate-900">
                                                            {item.name}
                                                            {item.subtext && (
                                                                <span className="block text-[10px] text-slate-400 mt-0.5">{item.subtext}</span>
                                                            )}
                                                        </td>
                                                        <td className="py-2 px-3">
                                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                                                                {item.badge}
                                                            </span>
                                                        </td>
                                                        <td className="py-2 px-3 text-right font-bold text-slate-900">
                                                            Rp {Number(item.amount || 0).toLocaleString('id-ID')}
                                                        </td>
                                                        <td className="py-2 px-3 text-center">
                                                            {item.is_paid ? (
                                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                                                    <svg className="w-3 h-3 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                    Lunas
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                                                    Belum Lunas
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                {/* Bukti Transfer / Pembayaran */}
                                {st.payment_data.payment_receipt_urls && st.payment_data.payment_receipt_urls.length > 0 && (
                                    <div className="pt-2 border-t border-blue-100 space-y-1.5">
                                        <div className="text-[11px] font-bold text-blue-900 flex items-center justify-between">
                                            <span>Berkas Bukti Transfer / Pembayaran Terlampir:</span>
                                            <span className="text-[10px] text-slate-500 font-normal">
                                                {st.payment_data.payment_receipt_urls.length} file diunggah
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {st.payment_data.payment_receipt_urls.map((url: string, pIdx: number) => (
                                                <a
                                                    key={pIdx}
                                                    href={url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-2.5 py-1.5 rounded-lg bg-white border border-blue-200 hover:bg-blue-100/80 text-blue-800 font-semibold text-xs transition inline-flex items-center gap-1.5 shadow-2xs"
                                                >
                                                    <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                    </svg>
                                                    <span>Bukti Transfer #{pIdx + 1}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Rincian Khusus Tahap Deal & Kontrak (Deal Data) */}
                        {st.deal_data && (
                            <div className="mt-3 p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-3">
                                <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                                    <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>Berkas Kontrak & Bukti Pembayaran Resmi</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {/* Surat Kontrak */}
                                    <div className="p-3 rounded-lg bg-white border border-emerald-200 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold text-slate-800 truncate">
                                                    {st.deal_data.contract_file_name}
                                                </div>
                                                <div className="text-[10px] text-slate-400">
                                                    Ditandatangani: {st.deal_data.contract_signed_at || st.deal_data.deal_date}
                                                </div>
                                            </div>
                                        </div>

                                        {st.deal_data.contract_file_url && (
                                            <a
                                                href={st.deal_data.contract_file_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shrink-0 inline-flex items-center gap-1 shadow-2xs"
                                            >
                                                <span>Lihat Kontrak</span>
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                </svg>
                                            </a>
                                        )}
                                    </div>

                                    {/* Bukti Pembayaran */}
                                    <div className="p-3 rounded-lg bg-white border border-emerald-200 space-y-2">
                                        <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                                            <span>Bukti Transfer / Pembayaran:</span>
                                            <span className="text-[10px] text-slate-400 font-normal">
                                                {st.deal_data.payment_receipt_urls.length} file
                                            </span>
                                        </div>

                                        {st.deal_data.payment_receipt_urls.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {st.deal_data.payment_receipt_urls.map((url: string, pIdx: number) => (
                                                    <a
                                                        key={pIdx}
                                                        href={url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] border border-slate-200 transition inline-flex items-center gap-1"
                                                    >
                                                        <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                        </svg>
                                                        <span>Kuitansi #{pIdx + 1}</span>
                                                    </a>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-slate-400 italic">
                                                Tidak ada berkas bukti bayar terlampir
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

import { SystemSettings, TrialClassItem, TrialClassOfferItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import React from 'react';

interface Props {
    offer: TrialClassOfferItem;
    trialClass: TrialClassItem;
    school: SystemSettings;
}

export default function PrintOffer({ offer, trialClass, school }: Props) {
    const handlePrint = () => {
        window.print();
    };

    // Breakdowns
    const hasCustomItems = offer.custom_fee_items && offer.custom_fee_items.length > 0;
    const uangPangkalNet = Math.max(0, Number(offer.nominal_uang_pangkal) - Number(offer.discount_uang_pangkal));
    const sppNet = Math.max(0, Number(offer.nominal_spp_bulanan) - Number(offer.discount_spp));
    const totalOriginal = hasCustomItems
        ? offer.custom_fee_items!.reduce((acc, item) => acc + Number(item.amount || 0), 0)
        : Number(offer.nominal_uang_pangkal) +
          Number(offer.nominal_spp_bulanan) +
          Number(offer.nominal_uang_seragam) +
          Number(offer.nominal_uang_buku_modul) +
          Number(offer.nominal_uang_kegiatan);
    const totalDiscount = hasCustomItems
        ? offer.custom_fee_items!.reduce((acc, item) => acc + Number(item.discount || 0), 0)
        : Number(offer.discount_uang_pangkal) + Number(offer.discount_spp);
    const totalFinal = Math.max(0, totalOriginal - totalDiscount);

    return (
        <div className="min-h-screen bg-slate-100 text-slate-800 print:bg-white print:min-h-0 print:p-0">
            <Head title={`Surat Penawaran Biaya - ${trialClass.student_name} (${offer.offer_number})`} />

            {/* Action Bar (Hidden on print) */}
            <div className="bg-white border-b border-slate-200 shadow-xs px-6 py-4 sticky top-0 z-50 print:hidden">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('trial-classes.index')}
                            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            <span>Kembali ke Pipeline</span>
                        </Link>
                        <span className="text-slate-300">|</span>
                        <div className="text-xs">
                            <span className="font-bold text-slate-900">Pratinjau Surat Penawaran:</span>{' '}
                            <span className="text-slate-500 font-mono">{offer.offer_number}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <a
                            href={route('public.trial-offer.show', offer.offer_number)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
                        >
                            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            <span>Buka Versi Ortu</span>
                        </a>

                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            <span>Cetak Dokumen (Ctrl+P)</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Document A4 Container */}
            <div className="max-w-4xl mx-auto my-8 p-10 bg-white rounded-2xl shadow-md border border-slate-200 print:m-0 print:p-0 print:border-none print:shadow-none text-slate-900 font-sans">
                {/* KOP SURAT SEKOLAH */}
                <div className="flex items-center justify-between pb-6 border-b-2 border-slate-900 gap-6">
                    <div className="flex items-center gap-4">
                        {school.school_logo_url ? (
                            <img
                                src={school.school_logo_url}
                                alt="Logo Sekolah"
                                className="w-16 h-16 object-contain"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-2xl shadow-xs">
                                {school.school_name?.charAt(0) || 'S'}
                            </div>
                        )}
                        <div>
                            <h1 className="text-xl font-black uppercase tracking-tight text-slate-900">
                                {school.school_name}
                            </h1>
                            <p className="text-xs text-slate-600 max-w-lg mt-0.5">
                                {school.school_address || 'Jl. Pendidikan Terpadu No. 1'}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                                NPSN: {school.school_npsn || '-'} • Telp: {school.school_phone || '-'} • Email: {school.school_email || '-'}
                            </p>
                        </div>
                    </div>

                    <div className="text-right">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
                            SURAT PENAWARAN RESMI
                        </span>
                        <div className="mt-2 text-xs font-mono font-bold text-slate-700">
                            No: {offer.offer_number}
                        </div>
                        <div className="text-[11px] text-slate-500">
                            Tanggal: {new Date(offer.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                    </div>
                </div>

                {/* TUJUAN SURAT */}
                <div className="mt-6 flex flex-col sm:flex-row justify-between text-xs gap-4">
                    <div>
                        <span className="text-slate-400 font-medium">Kepada Yth. Bapak/Ibu Orang Tua/Wali:</span>
                        <h2 className="text-base font-bold text-slate-900 mt-0.5">{trialClass.parent_name}</h2>
                        <p className="text-slate-600">Orang Tua dari Calon Siswa: <strong>{trialClass.student_name}</strong></p>
                        <p className="text-slate-500">Target Jenjang: {trialClass.target_grade_level?.name} | No. Telp: {trialClass.parent_phone}</p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/70 sm:text-right text-xs">
                        <span className="text-slate-500 font-medium">Masa Berlaku Penawaran:</span>
                        <div className="text-sm font-black text-rose-600 mt-0.5">
                            s/d {new Date(offer.valid_until).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                        <span className="text-[11px] text-slate-500">Status: {offer.status.toUpperCase()}</span>
                    </div>
                </div>

                {/* HASIL TRIAL CLASS SINGKAT */}
                <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">Ringkasan Hasil Observasi Trial Class:</span>
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded text-[10px]">
                            {trialClass.recommendation === 'recommended' ? 'DIREKOMENDASIKAN' : 'DISETUJUI DENGAN CATATAN'}
                        </span>
                    </div>
                    {trialClass.assigned_teacher && (
                        <p className="text-slate-500 text-[11px]">
                            Guru Pendamping: {trialClass.assigned_teacher.name} | Skor Observasi: {trialClass.observation_score ?? 85}/100
                        </p>
                    )}
                    {trialClass.teacher_notes && (
                        <p className="text-slate-700 italic text-[11px] bg-white p-2 rounded border border-slate-200">
                            &ldquo;{trialClass.teacher_notes}&rdquo;
                        </p>
                    )}
                </div>

                {/* TABEL RINCIAN BIAYA PENDIDIKAN */}
                <div className="mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                        Rincian Komponen Biaya Pendidikan
                    </h3>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                                <tr>
                                    <th className="py-2.5 px-3">Komponen Biaya</th>
                                    <th className="py-2.5 px-3 text-right">Tarif Standar</th>
                                    <th className="py-2.5 px-3 text-right">Potongan / Diskon</th>
                                    <th className="py-2.5 px-3 text-right">Nominal Akhir</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {hasCustomItems ? (
                                    offer.custom_fee_items!.map((item, idx) => {
                                        const itemAmt = Number(item.amount || 0);
                                        const itemDisc = Number(item.discount || 0);
                                        const itemNet = Math.max(0, itemAmt - itemDisc);

                                        return (
                                            <tr key={item.id || idx}>
                                                <td className="py-2.5 px-3">
                                                    <div className="font-semibold text-slate-900">{item.name}</div>
                                                    {item.notes && (
                                                        <div className="text-[10px] text-slate-500 italic mt-0.5">{item.notes}</div>
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3 text-right">Rp {itemAmt.toLocaleString('id-ID')}</td>
                                                <td className="py-2.5 px-3 text-right text-rose-600">
                                                    {itemDisc > 0 ? `- Rp ${itemDisc.toLocaleString('id-ID')}` : '-'}
                                                </td>
                                                <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                                                    Rp {itemNet.toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <>
                                        <tr>
                                            <td className="py-2.5 px-3 font-semibold">Uang Pangkal / Biaya Masuk (Sekali di awal)</td>
                                            <td className="py-2.5 px-3 text-right">Rp {Number(offer.nominal_uang_pangkal).toLocaleString('id-ID')}</td>
                                            <td className="py-2.5 px-3 text-right text-rose-600">
                                                {offer.discount_uang_pangkal > 0 ? `- Rp ${Number(offer.discount_uang_pangkal).toLocaleString('id-ID')}` : '-'}
                                            </td>
                                            <td className="py-2.5 px-3 text-right font-bold">
                                                Rp {uangPangkalNet.toLocaleString('id-ID')}
                                            </td>
                                        </tr>

                                        <tr>
                                            <td className="py-2.5 px-3 font-semibold">SPP Bulan Pertama</td>
                                            <td className="py-2.5 px-3 text-right">Rp {Number(offer.nominal_spp_bulanan).toLocaleString('id-ID')}</td>
                                            <td className="py-2.5 px-3 text-right text-rose-600">
                                                {offer.discount_spp > 0 ? `- Rp ${Number(offer.discount_spp).toLocaleString('id-ID')}` : '-'}
                                            </td>
                                            <td className="py-2.5 px-3 text-right font-bold">
                                                Rp {sppNet.toLocaleString('id-ID')}
                                            </td>
                                        </tr>

                                        {offer.nominal_uang_seragam > 0 && (
                                            <tr>
                                                <td className="py-2.5 px-3">Perlengkapan Seragam Lengkap Siswa</td>
                                                <td className="py-2.5 px-3 text-right">Rp {Number(offer.nominal_uang_seragam).toLocaleString('id-ID')}</td>
                                                <td className="py-2.5 px-3 text-right text-slate-400">-</td>
                                                <td className="py-2.5 px-3 text-right font-bold">
                                                    Rp {Number(offer.nominal_uang_seragam).toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        )}

                                        {offer.nominal_uang_buku_modul > 0 && (
                                            <tr>
                                                <td className="py-2.5 px-3">Buku & Modul Pembelajaran Semester</td>
                                                <td className="py-2.5 px-3 text-right">Rp {Number(offer.nominal_uang_buku_modul).toLocaleString('id-ID')}</td>
                                                <td className="py-2.5 px-3 text-right text-slate-400">-</td>
                                                <td className="py-2.5 px-3 text-right font-bold">
                                                    Rp {Number(offer.nominal_uang_buku_modul).toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        )}

                                        {offer.nominal_uang_kegiatan > 0 && (
                                            <tr>
                                                <td className="py-2.5 px-3">Biaya Kegiatan Tahunan & Pembinaan</td>
                                                <td className="py-2.5 px-3 text-right">Rp {Number(offer.nominal_uang_kegiatan).toLocaleString('id-ID')}</td>
                                                <td className="py-2.5 px-3 text-right text-slate-400">-</td>
                                                <td className="py-2.5 px-3 text-right font-bold">
                                                    Rp {Number(offer.nominal_uang_kegiatan).toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                )}
                            </tbody>
                            <tfoot className="bg-slate-50 border-t-2 border-slate-300 font-black">
                                <tr>
                                    <td className="py-3 px-3 text-slate-900" colSpan={3}>
                                        TOTAL KESEPAKATAN PENDIDIKAN TAHAP AWAL
                                    </td>
                                    <td className="py-3 px-3 text-right text-sm text-indigo-900">
                                        Rp {totalFinal.toLocaleString('id-ID')}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>

                {/* SKEMA PEMBAYARAN KESEPAKATAN / TERMIN CICILAN */}
                <div className="mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                        Skema Pembayaran Disepakati: {offer.payment_scheme.replace('_', ' ').toUpperCase()}
                    </h3>

                    {offer.installment_details && offer.installment_details.length > 0 ? (
                        <div className="border border-slate-200 rounded-xl overflow-hidden">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-indigo-50/70 text-indigo-900 font-bold border-b border-slate-200">
                                    <tr>
                                        <th className="py-2 px-3">Termin</th>
                                        <th className="py-2 px-3">Keterangan Tagihan</th>
                                        <th className="py-2 px-3">Batas Jatuh Tempo</th>
                                        <th className="py-2 px-3 text-right">Nominal Angsuran</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {offer.installment_details.map((inst) => (
                                        <tr key={inst.installment_number || inst.term}>
                                            <td className="py-2 px-3 font-semibold text-slate-700">
                                                {inst.is_dp ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                                        Uang Muka (DP)
                                                    </span>
                                                ) : (
                                                    `Angsuran #${inst.installment_number || inst.term}`
                                                )}
                                            </td>
                                            <td className="py-2 px-3 text-slate-600">{inst.name || inst.description}</td>
                                            <td className="py-2 px-3 font-mono text-slate-700">
                                                {new Date(inst.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td className="py-2 px-3 text-right font-bold text-slate-900">
                                                Rp {Number(inst.amount).toLocaleString('id-ID')}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                            Pembayaran dilakukan <strong>secara tunai/lunas</strong> sebelum batas waktu penawaran berakhir.
                        </div>
                    )}
                </div>

                {/* REKENING PEMBAYARAN RESMI */}
                <div className="mt-6 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 text-xs space-y-1">
                    <div className="font-bold text-indigo-900">Instruksi Pembayaran Resmi:</div>
                    <p className="text-slate-600">
                        {school.finance_payment_instructions || 'Pembayaran dapat ditransfer ke rekening resmi sekolah:'}
                    </p>
                    <div className="font-semibold text-slate-800">
                        Bank Mandiri / BSI / BCA a.n. {school.school_name}
                    </div>
                </div>

                {/* TANDA TANGAN & PENGESAHAN */}
                <div className="mt-10 pt-6 border-t border-slate-200 flex justify-between items-start text-xs">
                    <div className="text-center w-56">
                        <p className="text-slate-500">Mengetahui & Menyetujui,</p>
                        <p className="font-semibold text-slate-800 mt-0.5">Orang Tua / Wali Siswa</p>
                        <div className="h-16" />
                        <p className="font-bold border-t border-slate-400 pt-1 text-slate-900">
                            ({trialClass.parent_name})
                        </p>
                    </div>

                    <div className="text-center w-56">
                        <p className="text-slate-500">
                            Diterbitkan pada {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                        <p className="font-semibold text-slate-800 mt-0.5">Tim Admisi & PPDB Sekolah</p>
                        <div className="h-16" />
                        <p className="font-bold border-t border-slate-400 pt-1 text-slate-900">
                            ({school.school_principal_name || 'Kepala Sekolah / Panitia PPDB'})
                        </p>
                        {school.school_principal_nip && (
                            <p className="text-[10px] text-slate-500">NIP: {school.school_principal_nip}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

import { SystemSettings, TrialClassItem, TrialClassOfferItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import React from 'react';

interface Props {
    offer: TrialClassOfferItem;
    trialClass: TrialClassItem;
    school: SystemSettings;
}

export default function TrialOfferDocument({ offer, trialClass, school }: Props) {
    const schoolName = school.school_name || 'Sekolah Terpadu Unggulan';
    const schoolPhone = school.school_phone || '081234567890';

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

    const waNegotiateText = `Halo Panitia PPDB ${schoolName}, saya ${trialClass.parent_name} (Orang tua dari ananda ${trialClass.student_name}). Mengenai Surat Penawaran Biaya No ${offer.offer_number}, saya ingin berdiskusi lebih lanjut mengenai skema pembayaran / negosiasi biaya.`;
    const waLink = `https://wa.me/${schoolPhone.replace(/\D/g, '')}?text=${encodeURIComponent(waNegotiateText)}`;

    return (
        <div className="min-h-screen bg-linear-to-b from-indigo-50/50 via-white to-slate-50 text-slate-800">
            <Head title={`Surat Penawaran Biaya Pendidikan - ${trialClass.student_name}`} />

            {/* Header */}
            <header className="bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {school.school_logo_url ? (
                            <img
                                src={school.school_logo_url}
                                alt="Logo Sekolah"
                                className="w-9 h-9 object-contain"
                            />
                        ) : (
                            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-base shadow-xs">
                                {schoolName.charAt(0)}
                            </div>
                        )}
                        <div>
                            <span className="font-extrabold text-sm text-slate-900 block leading-tight">
                                {schoolName}
                            </span>
                            <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">
                                Surat Penawaran Biaya Resmi
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
                    >
                        <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        <span>Cetak</span>
                    </button>
                </div>
            </header>

            {/* Main Document Content */}
            <main className="max-w-3xl mx-auto px-4 py-8 sm:px-6 space-y-6">
                {/* Greeting banner */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl shadow-indigo-100/30 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                                Surat Penawaran No: {offer.offer_number}
                            </span>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                                Penawaran Biaya Pendidikan Ananda {trialClass.student_name}
                            </h1>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Jenjang Target: <strong>{trialClass.target_grade_level?.name}</strong> • Orang Tua: {trialClass.parent_name}
                            </p>
                        </div>

                        <div className="text-left sm:text-right">
                            <span className="text-[11px] text-slate-400 block">Berlaku Hingga:</span>
                            <span className="text-sm font-black text-rose-600">
                                {new Date(offer.valid_until).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                        </div>
                    </div>

                    {/* Feedback summary */}
                    {trialClass.teacher_notes && (
                        <div className="p-4 bg-purple-50/60 border border-purple-100 rounded-2xl text-xs space-y-1">
                            <span className="font-bold text-purple-900 block">Catatan Observasi Hasil Trial Class:</span>
                            <p className="text-slate-700 italic">
                                &ldquo;{trialClass.teacher_notes}&rdquo;
                            </p>
                            {trialClass.assigned_teacher && (
                                <span className="text-[11px] text-purple-700 font-semibold block pt-1">
                                    — Guru Pendamping: {trialClass.assigned_teacher.name}
                                </span>
                            )}
                        </div>
                    )}

                    {/* Fee Component Table */}
                    <div className="space-y-2">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                            Komponen Investasi Pendidikan
                        </h2>
                        <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                                    <tr>
                                        <th className="py-2.5 px-3.5">Komponen</th>
                                        <th className="py-2.5 px-3.5 text-right">Tarif</th>
                                        <th className="py-2.5 px-3.5 text-right">Potongan</th>
                                        <th className="py-2.5 px-3.5 text-right">Biaya Disepakati</th>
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
                                                    <td className="py-2.5 px-3.5">
                                                        <div className="font-bold text-slate-800">{item.name}</div>
                                                        {item.notes && (
                                                            <div className="text-[10px] text-slate-500 italic mt-0.5">{item.notes}</div>
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 px-3.5 text-right text-slate-700">
                                                        Rp {itemAmt.toLocaleString('id-ID')}
                                                    </td>
                                                    <td className="py-2.5 px-3.5 text-right text-rose-600">
                                                        {itemDisc > 0 ? `- Rp ${itemDisc.toLocaleString('id-ID')}` : '-'}
                                                    </td>
                                                    <td className="py-2.5 px-3.5 text-right font-black text-slate-900">
                                                        Rp {itemNet.toLocaleString('id-ID')}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <>
                                            <tr>
                                                <td className="py-2.5 px-3.5 font-bold text-slate-800">
                                                    Uang Pangkal Pendidikan
                                                </td>
                                                <td className="py-2.5 px-3.5 text-right">
                                                    Rp {Number(offer.nominal_uang_pangkal).toLocaleString('id-ID')}
                                                </td>
                                                <td className="py-2.5 px-3.5 text-right text-rose-600">
                                                    {offer.discount_uang_pangkal > 0
                                                        ? `- Rp ${Number(offer.discount_uang_pangkal).toLocaleString('id-ID')}`
                                                        : '-'}
                                                </td>
                                                <td className="py-2.5 px-3.5 text-right font-black text-slate-900">
                                                    Rp {uangPangkalNet.toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td className="py-2.5 px-3.5 font-bold text-slate-800">
                                                    SPP Bulan Pertama
                                                </td>
                                                <td className="py-2.5 px-3.5 text-right">
                                                    Rp {Number(offer.nominal_spp_bulanan).toLocaleString('id-ID')}
                                                </td>
                                                <td className="py-2.5 px-3.5 text-right text-rose-600">
                                                    {offer.discount_spp > 0
                                                        ? `- Rp ${Number(offer.discount_spp).toLocaleString('id-ID')}`
                                                        : '-'}
                                                </td>
                                                <td className="py-2.5 px-3.5 text-right font-black text-slate-900">
                                                    Rp {sppNet.toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                            {offer.nominal_uang_seragam > 0 && (
                                                <tr>
                                                    <td className="py-2.5 px-3.5 text-slate-700">Perlengkapan Seragam</td>
                                                    <td className="py-2.5 px-3.5 text-right">
                                                        Rp {Number(offer.nominal_uang_seragam).toLocaleString('id-ID')}
                                                    </td>
                                                    <td className="py-2.5 px-3.5 text-right text-slate-400">-</td>
                                                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-900">
                                                        Rp {Number(offer.nominal_uang_seragam).toLocaleString('id-ID')}
                                                    </td>
                                                </tr>
                                            )}
                                            {offer.nominal_uang_buku_modul > 0 && (
                                                <tr>
                                                    <td className="py-2.5 px-3.5 text-slate-700">Buku & Bahan Belajar Modul</td>
                                                    <td className="py-2.5 px-3.5 text-right">
                                                        Rp {Number(offer.nominal_uang_buku_modul).toLocaleString('id-ID')}
                                                    </td>
                                                    <td className="py-2.5 px-3.5 text-right text-slate-400">-</td>
                                                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-900">
                                                        Rp {Number(offer.nominal_uang_buku_modul).toLocaleString('id-ID')}
                                                    </td>
                                                </tr>
                                            )}
                                            {offer.nominal_uang_kegiatan > 0 && (
                                                <tr>
                                                    <td className="py-2.5 px-3.5 text-slate-700">Biaya Kegiatan Tahunan</td>
                                                    <td className="py-2.5 px-3.5 text-right">
                                                        Rp {Number(offer.nominal_uang_kegiatan).toLocaleString('id-ID')}
                                                    </td>
                                                    <td className="py-2.5 px-3.5 text-right text-slate-400">-</td>
                                                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-900">
                                                        Rp {Number(offer.nominal_uang_kegiatan).toLocaleString('id-ID')}
                                                    </td>
                                                </tr>
                                            )}
                                        </>
                                    )}
                                </tbody>
                                <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                                    <tr>
                                        <td colSpan={3} className="py-3 px-3.5 font-black text-slate-900">
                                            TOTAL BIAYA TAHAP AWAL
                                        </td>
                                        <td className="py-3 px-3.5 text-right font-black text-sm text-indigo-700">
                                            Rp {totalFinal.toLocaleString('id-ID')}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    {/* Installment breakdown if any */}
                    {offer.installment_details && offer.installment_details.length > 0 && (
                        <div className="space-y-2 pt-2">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                                Rincian Termin Cicilan ({offer.payment_scheme.replace('_', ' ').toUpperCase()})
                            </h2>
                            <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                                <table className="w-full text-left">
                                    <thead className="bg-indigo-50 text-indigo-900 font-semibold border-b border-indigo-100">
                                        <tr>
                                            <th className="py-2 px-3">Termin</th>
                                            <th className="py-2 px-3">Keterangan</th>
                                            <th className="py-2 px-3">Batas Waktu</th>
                                            <th className="py-2 px-3 text-right">Nominal Angsuran</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {offer.installment_details.map((inst) => (
                                            <tr key={inst.installment_number || inst.term}>
                                                <td className="py-2 px-3 font-bold text-slate-800">
                                                    {inst.is_dp ? (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                                            Uang Muka (DP)
                                                        </span>
                                                    ) : (
                                                        `Termin #${inst.installment_number || inst.term}`
                                                    )}
                                                </td>
                                                <td className="py-2 px-3 text-slate-600">{inst.name || inst.description}</td>
                                                <td className="py-2 px-3 font-mono text-slate-700">
                                                    {new Date(inst.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </td>
                                                <td className="py-2 px-3 text-right font-black text-slate-900">
                                                    Rp {Number(inst.amount).toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* WhatsApp CTA */}
                    <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-xs text-slate-500 text-center sm:text-left">
                            <strong className="text-slate-800 block">Ada pertanyaan atau ingin menyesuaikan skema?</strong>
                            Tim keuangan dan admisi kami siap membantu diskusi penjadwalan pembayaran ananda.
                        </div>

                        <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-emerald-200 transition"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                            </svg>
                            <span>Diskusikan Penawaran Ini</span>
                        </a>
                    </div>
                </div>
            </main>
        </div>
    );
}

import { SystemSettings, TrialClassItem, TrialClassOfferItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import React from 'react';

interface Props {
    offer: TrialClassOfferItem;
    trialClass: TrialClassItem;
    targetClass?: { id: number; name: string } | null;
    school: SystemSettings;
}

export default function PrintContract({ offer, trialClass, targetClass, school }: Props) {
    const handlePrint = () => {
        window.print();
    };

    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount || 0);

    const hasCustomItems = offer.custom_fee_items && offer.custom_fee_items.length > 0;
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
            <Head title={`Kontrak Siswa - ${trialClass.student_name} (${offer.offer_number})`} />

            <div className="bg-white border-b border-slate-200 shadow-xs px-6 py-4 sticky top-0 z-50 print:hidden">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('trial-classes.index')}
                            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
                        >
                            <span>&larr; Kembali ke Pipeline</span>
                        </Link>
                        <span className="text-slate-300">|</span>
                        <div className="text-xs">
                            <span className="font-bold text-slate-900">Kontrak Siswa:</span>{' '}
                            <span className="text-slate-500 font-mono">{offer.offer_number}</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
                    >
                        <span>Cetak Kontrak Siswa (Ctrl+P)</span>
                    </button>
                </div>
            </div>

            <div className="max-w-4xl mx-auto my-8 p-10 bg-white rounded-2xl shadow-md border border-slate-200 print:m-0 print:p-0 print:border-none print:shadow-none text-slate-900 font-sans">
                <div className="flex items-center justify-between pb-5 border-b-2 border-slate-900 gap-6">
                    <div className="flex items-center gap-4">
                        {school.school_logo_url ? (
                            <img src={school.school_logo_url} alt="Logo Sekolah" className="w-16 h-16 object-contain" />
                        ) : (
                            <div className="w-16 h-16 rounded-2xl bg-emerald-700 flex items-center justify-center text-white font-black text-2xl">
                                {school.school_name?.charAt(0) || 'S'}
                            </div>
                        )}
                        <div>
                            <h1 className="text-xl font-black uppercase tracking-tight text-slate-900">
                                {school.school_name || 'Homeschooling & Pendidikan'}
                            </h1>
                            <p className="text-xs text-slate-600 mt-0.5">{school.school_address || '-'}</p>
                            <p className="text-xs text-slate-500">
                                Telp: {school.school_phone || '-'} | Email: {school.school_email || '-'}
                            </p>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase rounded-lg tracking-wider">
                            KONTRAK SISWA
                        </span>
                        <p className="text-xs font-mono text-slate-600 mt-1">Ref: {offer.offer_number}</p>
                    </div>
                </div>

                <div className="text-center my-6">
                    <h2 className="text-lg font-black uppercase underline decoration-2 underline-offset-4">
                        SURAT PERJANJIAN & KONTRAK PENDIDIKAN SISWA
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                        Tanggal Penerbitan: {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                </div>

                <div className="space-y-4 text-xs leading-relaxed text-slate-700">
                    <p>Yang bertanda tangan di bawah ini:</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="space-y-1">
                            <p className="font-bold text-slate-900 uppercase text-[11px]">Data Orang Tua / Wali (Pihak Kedua)</p>
                            <p>Nama: <strong>{trialClass.parent_name}</strong></p>
                            <p>No. Telepon: <strong>{trialClass.parent_phone}</strong></p>
                            <p>Alamat: {trialClass.parent_address || '-'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="font-bold text-slate-900 uppercase text-[11px]">Data Calon Siswa</p>
                            <p>Nama Siswa: <strong>{trialClass.student_name}</strong></p>
                            <p>Jenjang / Program: <strong>{trialClass.target_grade_level?.name || '-'} ({trialClass.learning_type || 'reguler'})</strong></p>
                            <p>Penempatan Rombel: <strong>{targetClass?.name || '-'}</strong></p>
                        </div>
                    </div>

                    <p>
                        Menyatakan sepakat untuk mendaftarkan calon siswa tersebut di atas sebagai peserta didik aktif pada{' '}
                        <strong>{school.school_name || 'Lembaga Pendidikan'}</strong> (Pihak Pertama) dengan rincian kesepakatan biaya pendidikan sebagai berikut:
                    </p>

                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                                <tr>
                                    <th className="py-2 px-3">Komponen Biaya</th>
                                    <th className="py-2 px-3 text-right">Nominal Neto</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {hasCustomItems ? (
                                    offer.custom_fee_items!.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="py-2 px-3 font-medium">{item.name}</td>
                                            <td className="py-2 px-3 text-right font-semibold">
                                                {formatRupiah(Math.max(0, Number(item.amount || 0) - Number(item.discount || 0)))}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td className="py-2 px-3 font-medium">Paket Biaya Pendidikan & SPP Perdana</td>
                                        <td className="py-2 px-3 text-right font-semibold">{formatRupiah(totalFinal)}</td>
                                    </tr>
                                )}
                                <tr className="bg-emerald-50/70 font-bold text-emerald-950">
                                    <td className="py-2.5 px-3">Total Kesepakatan Biaya</td>
                                    <td className="py-2.5 px-3 text-right">{formatRupiah(totalFinal)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="space-y-1.5 text-[11px] text-slate-600">
                        <p className="font-bold text-slate-800">Ketentuan Umum:</p>
                        <ol className="list-decimal pl-5 space-y-1">
                            <li>Pihak Kedua bersedia mematuhi seluruh tata tertib akademik dan administrasi yang berlaku di sekolah.</li>
                            <li>Pembayaran kewajiban administrasi dilakukan sesuai jadwal dan skema yang telah disepakati pada Surat Penawaran ({offer.offer_number}).</li>
                            <li>Status siswa resmi aktif di Buku Induk Siswa berlaku sejak Kontrak Siswa ini ditandatangani dan diarsipkan oleh pihak sekolah.</li>
                        </ol>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-8 mt-12 pt-6 text-center text-xs">
                    <div>
                        <p className="font-semibold text-slate-700">Pihak Pertama (Sekolah)</p>
                        <div className="h-20" />
                        <p className="font-bold text-slate-900 underline">
                            Kepala Sekolah / Pimpinan
                        </p>
                    </div>
                    <div>
                        <p className="font-semibold text-slate-700">Pihak Kedua (Orang Tua / Wali)</p>
                        <div className="h-20 flex items-end justify-center pb-2">
                            <span className="text-[10px] text-slate-400 italic">(Materai & Tanda Tangan)</span>
                        </div>
                        <p className="font-bold text-slate-900 underline">{trialClass.parent_name}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

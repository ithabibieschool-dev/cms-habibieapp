import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { CustomFeeItem, PaymentScheme, TrialClassOfferItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    offer: TrialClassOfferItem | null;
}

const getNextMonthString = () => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
};

export default function NegotiateModal({ show, onClose, offer }: Props) {
    const form = useForm({
        custom_fee_items: [] as CustomFeeItem[],
        nominal_uang_pangkal: 0,
        nominal_spp_bulanan: 0,
        nominal_uang_seragam: 0,
        nominal_uang_buku_modul: 0,
        nominal_uang_kegiatan: 0,
        discount_uang_pangkal: 0,
        discount_spp: 0,
        payment_scheme: 'lunas_tunai' as PaymentScheme,
        installment_count: 1,
        down_payment: 0,
        installment_start_month: getNextMonthString(),
        installment_due_day: 10,
        notes: '',
        status: 'negotiation' as 'negotiation' | 'accepted' | 'rejected',
    });

    useEffect(() => {
        if (offer) {
            let items: CustomFeeItem[] = [];
            if (offer.custom_fee_items && Array.isArray(offer.custom_fee_items) && offer.custom_fee_items.length > 0) {
                items = JSON.parse(JSON.stringify(offer.custom_fee_items));
            } else {
                items = [
                    {
                        id: 'item_leg_1',
                        name: 'Uang Pangkal / Biaya Masuk',
                        type: 'entrance_fee',
                        amount: Number(offer.nominal_uang_pangkal || 0),
                        discount: Number(offer.discount_uang_pangkal || 0),
                        final_amount: Math.max(0, Number(offer.nominal_uang_pangkal || 0) - Number(offer.discount_uang_pangkal || 0)),
                        billing_type: 'sekali_bayar',
                        installment_eligible: true,
                    },
                    {
                        id: 'item_leg_2',
                        name: 'SPP Bulan Pertama',
                        type: 'spp_bulanan',
                        amount: Number(offer.nominal_spp_bulanan || 0),
                        discount: Number(offer.discount_spp || 0),
                        final_amount: Math.max(0, Number(offer.nominal_spp_bulanan || 0) - Number(offer.discount_spp || 0)),
                        billing_type: 'bulanan',
                        installment_eligible: false,
                    },
                ];
                if (Number(offer.nominal_uang_seragam || 0) > 0) {
                    items.push({
                        id: 'item_leg_3',
                        name: 'Perlengkapan Seragam & Buku',
                        type: 'general',
                        amount: Number(offer.nominal_uang_seragam || 0),
                        discount: 0,
                        final_amount: Number(offer.nominal_uang_seragam || 0),
                        billing_type: 'sekali_bayar',
                        installment_eligible: false,
                    });
                }
            }

            form.setData({
                custom_fee_items: items,
                nominal_uang_pangkal: offer.nominal_uang_pangkal,
                nominal_spp_bulanan: offer.nominal_spp_bulanan,
                nominal_uang_seragam: offer.nominal_uang_seragam,
                nominal_uang_buku_modul: offer.nominal_uang_buku_modul,
                nominal_uang_kegiatan: offer.nominal_uang_kegiatan,
                discount_uang_pangkal: offer.discount_uang_pangkal,
                discount_spp: offer.discount_spp,
                payment_scheme: offer.payment_scheme,
                installment_count: offer.installment_count,
                down_payment: offer.down_payment || 0,
                installment_start_month: offer.installment_start_month || getNextMonthString(),
                installment_due_day: offer.installment_due_day || 10,
                notes: offer.notes || '',
                status: offer.status === 'draft' || offer.status === 'sent' ? 'negotiation' : (offer.status as any),
            });
            form.clearErrors();
        }
    }, [offer]);

    const handleUpdateNegotiateItem = (index: number, field: keyof CustomFeeItem, value: any) => {
        const updated = [...form.data.custom_fee_items];
        const item = updated[index];
        if (item) {
            (item as any)[field] = value;
            const amt = Number(item.amount || 0);
            const disc = Number(item.discount || 0);
            item.final_amount = Math.max(0, amt - disc);
            form.setData('custom_fee_items', updated);
        }
    };

    const hasNegotiateCustomItems = form.data.custom_fee_items && form.data.custom_fee_items.length > 0;

    const customInstallmentBase = hasNegotiateCustomItems
        ? form.data.custom_fee_items
              .filter((i) => i.installment_eligible || i.type === 'entrance_fee')
              .reduce((acc, i) => acc + Number(i.final_amount ?? (i.amount - i.discount)), 0)
        : Math.max(0, Number(form.data.nominal_uang_pangkal) - Number(form.data.discount_uang_pangkal));

    const customNonInstallmentBase = hasNegotiateCustomItems
        ? form.data.custom_fee_items
              .filter((i) => !i.installment_eligible && i.type !== 'entrance_fee')
              .reduce((acc, i) => acc + Number(i.final_amount ?? (i.amount - i.discount)), 0)
        : Math.max(0, Number(form.data.nominal_spp_bulanan) - Number(form.data.discount_spp)) +
          Number(form.data.nominal_uang_seragam) +
          Number(form.data.nominal_uang_buku_modul) +
          Number(form.data.nominal_uang_kegiatan);

    const calcNetSPP = hasNegotiateCustomItems
        ? form.data.custom_fee_items
              .filter((i) => i.type === 'spp_bulanan' || i.billing_type === 'bulanan')
              .reduce((acc, i) => acc + Number(i.final_amount ?? (i.amount - i.discount)), 0)
        : Math.max(0, Number(form.data.nominal_spp_bulanan) - Number(form.data.discount_spp));

    const calcTotalDeal = customInstallmentBase + customNonInstallmentBase;
    const isInstallmentScheme = form.data.payment_scheme !== 'lunas_tunai' && form.data.installment_count > 1;
    const calcDownPayment = isInstallmentScheme ? Math.min(customInstallmentBase, Math.max(0, Number(form.data.down_payment || 0))) : 0;
    const calcInstallmentRemaining = Math.max(0, customInstallmentBase - calcDownPayment);
    const calcInstallmentAmount = isInstallmentScheme
        ? Math.round(calcInstallmentRemaining / form.data.installment_count)
        : customInstallmentBase;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!offer) return;
        form.put(route('trial-classes.offers.negotiate', offer.id), {
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={submit} className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Negosiasi Biaya & Skema Pembayaran
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Surat: <strong>{offer?.offer_number}</strong> | Calon Siswa: {offer?.trial_class?.student_name}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                    >
                        &times;
                    </button>
                </div>

                {/* Skema Pembayaran Selector */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                    <InputLabel value="Pilih Kesepakatan Skema Pembayaran *" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                            { key: 'lunas_tunai', label: 'Lunas Tunai (1x)', count: 1 },
                            { key: 'cicilan_3x', label: 'Cicilan 3x (3 Bln)', count: 3 },
                            { key: 'cicilan_6x', label: 'Cicilan 6x (6 Bln)', count: 6 },
                            { key: 'cicilan_12x', label: 'Cicilan 12x (1 Thn)', count: 12 },
                        ].map((scheme) => (
                            <button
                                key={scheme.key}
                                type="button"
                                onClick={() => {
                                    form.setData({
                                        ...form.data,
                                        payment_scheme: scheme.key as PaymentScheme,
                                        installment_count: scheme.count,
                                        down_payment: scheme.count > 1 ? form.data.down_payment : 0,
                                    });
                                }}
                                className={`p-2.5 rounded-xl text-xs font-bold border text-center transition ${
                                    form.data.payment_scheme === scheme.key
                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                                {scheme.label}
                            </button>
                        ))}
                    </div>

                    {/* Otomatis muncul field DP jika skema pembiayaannya cicilan */}
                    {isInstallmentScheme && (
                        <div className="pt-3 border-t border-slate-200/80 space-y-2">
                            <div className="flex items-center justify-between">
                                <InputLabel value="Uang Muka / DP (Down Payment) (Rp) *" />
                                <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                                    Total Cicilan Dikurangi DP
                                </span>
                            </div>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-xs font-bold text-slate-400">
                                    Rp
                                </span>
                                <TextInput
                                    type="number"
                                    min="0"
                                    max={customInstallmentBase}
                                    value={form.data.down_payment}
                                    onChange={(e) => {
                                        const val = Math.max(0, Number(e.target.value));
                                        form.setData('down_payment', val);
                                    }}
                                    className="w-full pl-9 text-xs font-bold text-slate-900 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500"
                                    placeholder="Masukkan nominal DP awal..."
                                />
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                                <div className="flex items-center gap-1">
                                    <span className="text-slate-500">Pilihan Cepat DP:</span>
                                    <button
                                        type="button"
                                        onClick={() => form.setData('down_payment', 0)}
                                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                                    >
                                        Tanpa DP (Rp 0)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => form.setData('down_payment', Math.round(customInstallmentBase * 0.2))}
                                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                                    >
                                        DP 20%
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => form.setData('down_payment', Math.round(customInstallmentBase * 0.3))}
                                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                                    >
                                        DP 30%
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => form.setData('down_payment', Math.round(customInstallmentBase * 0.5))}
                                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                                    >
                                        DP 50%
                                    </button>
                                </div>
                                <div className="text-slate-600 font-medium">
                                    Sisa yang Dicicil: <strong className="text-slate-900 font-bold">Rp {calcInstallmentRemaining.toLocaleString('id-ID')}</strong>
                                </div>
                            </div>

                            {/* Bulan Mulai Cicilan & Tanggal Jatuh Tempo */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-indigo-100">
                                <div>
                                    <InputLabel value="Bulan Mulai Cicilan *" />
                                    <TextInput
                                        type="month"
                                        value={form.data.installment_start_month}
                                        onChange={(e) => form.setData('installment_start_month', e.target.value)}
                                        className="w-full text-xs font-semibold mt-1"
                                        required
                                    />
                                    <span className="text-[10px] text-slate-500 mt-0.5 block">
                                        Termin cicilan ke-1 dimulai pada bulan ini
                                    </span>
                                </div>
                                <div>
                                    <InputLabel value="Tanggal Jatuh Tempo Per Bulan *" />
                                    <TextInput
                                        type="number"
                                        min={1}
                                        max={28}
                                        value={form.data.installment_due_day}
                                        onChange={(e) => {
                                            const day = Math.min(28, Math.max(1, Number(e.target.value)));
                                            form.setData('installment_due_day', day);
                                        }}
                                        className="w-full text-xs font-semibold mt-1"
                                        placeholder="10"
                                        required
                                    />
                                    <span className="text-[10px] text-slate-500 mt-0.5 block">
                                        Tanggal batas pembayaran tiap bulan (1 - 28)
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Rincian Komponen Biaya yang dinegosiasikan */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                            Penyesuaian Komponen & Potongan Biaya Negosiasi
                        </h3>
                        <span className="text-[11px] text-slate-500">
                            Alokasi kas & pos pemasukan otomatis mengikuti konfigurasi penawaran
                        </span>
                    </div>

                    {form.data.custom_fee_items && form.data.custom_fee_items.length > 0 ? (
                        <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                            {form.data.custom_fee_items.map((item, idx) => {
                                const netAmt = Math.max(0, Number(item.amount || 0) - Number(item.discount || 0));

                                return (
                                    <div
                                        key={item.id || idx}
                                        className="p-3 bg-slate-50/70 border border-slate-200 rounded-2xl space-y-2 text-xs"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-900">{item.name}</span>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                item.installment_eligible ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-700'
                                            }`}>
                                                {item.installment_eligible ? 'Bisa Dicicil' : 'Non-Cicilan'}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            <div>
                                                <label className="text-[10px] text-slate-500 font-medium">Nominal Penawaran (Rp)</label>
                                                <TextInput
                                                    type="number"
                                                    min={0}
                                                    value={item.amount}
                                                    onChange={(e) => handleUpdateNegotiateItem(idx, 'amount', Number(e.target.value))}
                                                    className="w-full mt-0.5 text-xs font-semibold"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-[10px] text-slate-500 font-medium">Diskon Disetujui (Rp)</label>
                                                <TextInput
                                                    type="number"
                                                    min={0}
                                                    value={item.discount}
                                                    onChange={(e) => handleUpdateNegotiateItem(idx, 'discount', Number(e.target.value))}
                                                    className="w-full mt-0.5 text-xs text-rose-600 font-semibold"
                                                />
                                            </div>

                                            <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col justify-center">
                                                <span className="text-[10px] text-slate-400">Net Final Disepakati:</span>
                                                <span className="text-xs font-black text-slate-900">
                                                    Rp {netAmt.toLocaleString('id-ID')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <InputLabel value="Nominal Uang Pangkal Negosiasi (Rp)" />
                                <TextInput
                                    type="number"
                                    value={form.data.nominal_uang_pangkal}
                                    onChange={(e) => form.setData('nominal_uang_pangkal', Number(e.target.value))}
                                    className="w-full mt-1"
                                />
                            </div>

                            <div>
                                <InputLabel value="Potongan Diskon Uang Pangkal (Rp)" />
                                <TextInput
                                    type="number"
                                    value={form.data.discount_uang_pangkal}
                                    onChange={(e) => form.setData('discount_uang_pangkal', Number(e.target.value))}
                                    className="w-full mt-1 text-red-600 font-semibold"
                                />
                            </div>

                            <div>
                                <InputLabel value="Nominal SPP Bulanan (Rp)" />
                                <TextInput
                                    type="number"
                                    value={form.data.nominal_spp_bulanan}
                                    onChange={(e) => form.setData('nominal_spp_bulanan', Number(e.target.value))}
                                    className="w-full mt-1"
                                />
                            </div>

                            <div>
                                <InputLabel value="Diskon SPP Bulanan (Rp)" />
                                <TextInput
                                    type="number"
                                    value={form.data.discount_spp}
                                    onChange={(e) => form.setData('discount_spp', Number(e.target.value))}
                                    className="w-full mt-1 text-red-600 font-semibold"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <InputLabel value="Catatan Hasil Negosiasi & Kesepakatan Ortu" />
                        <textarea
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            rows={2}
                            placeholder="Misal: Disepakati uang pangkal dicicil 3x setiap tanggal 10 mulai bulan depan..."
                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                        />
                    </div>
                </div>

                {/* Summary Live Calculation Box */}
                <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-2.5">
                    <div className="flex justify-between items-center text-xs text-slate-700">
                        <span>Total Biaya Masuk (Pangkal):</span>
                        <span className="font-bold text-slate-900">Rp {customInstallmentBase.toLocaleString('id-ID')}</span>
                    </div>

                    {isInstallmentScheme && (
                        <>
                            {calcDownPayment > 0 && (
                                <div className="flex justify-between items-center text-xs text-amber-800 bg-amber-50/70 px-3 py-2 rounded-xl border border-amber-200/70">
                                    <span>Uang Muka / DP (Dibayar Awal):</span>
                                    <span className="font-black text-amber-900">Rp {calcDownPayment.toLocaleString('id-ID')}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-center text-xs text-indigo-700 bg-indigo-50/60 p-3 rounded-xl border border-indigo-100">
                                <div>
                                    <span className="block font-bold">
                                        Sisa Tagihan Cicilan ({form.data.installment_count}x Termin):
                                    </span>
                                    <span className="text-[10px] text-indigo-500 font-normal">
                                        (Rp {customInstallmentBase.toLocaleString('id-ID')} {calcDownPayment > 0 ? `- DP Rp ${calcDownPayment.toLocaleString('id-ID')}` : ''}) ÷ {form.data.installment_count} bulan
                                    </span>
                                </div>
                                <span className="font-black text-sm">± Rp {calcInstallmentAmount.toLocaleString('id-ID')} / bulan</span>
                            </div>
                            <div className="text-[11px] text-indigo-700 bg-indigo-50/70 p-2.5 rounded-xl border border-indigo-100/80 flex items-center justify-between">
                                <span>Jadwal Penagihan Jatuh Tempo:</span>
                                <span className="font-bold">
                                    Mulai {form.data.installment_start_month || '-'}, setiap tanggal {form.data.installment_due_day}
                                </span>
                            </div>
                        </>
                    )}

                    <div className="flex justify-between items-center text-xs text-slate-700">
                        <span>SPP Bulanan Netto:</span>
                        <span className="font-bold text-slate-900">Rp {calcNetSPP.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="pt-2 border-t border-emerald-200 flex justify-between items-center font-black text-sm text-emerald-900">
                        <span>Estimasi Total Deal Pendidikan:</span>
                        <span>Rp {calcTotalDeal.toLocaleString('id-ID')}</span>
                    </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                    <SecondaryButton onClick={onClose}>
                        Tutup
                    </SecondaryButton>
                    <PrimaryButton disabled={form.processing}>
                        {form.processing ? 'Menyimpan...' : 'Simpan Perubahan Negosiasi'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}


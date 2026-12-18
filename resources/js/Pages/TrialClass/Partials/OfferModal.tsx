import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AdmissionFeeComponent, CustomFeeItem, PaymentScheme, TrialClassItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    trialClass: TrialClassItem | null;
    admissionFeeComponents?: AdmissionFeeComponent[];
}

const defaultInitialOfferItems: CustomFeeItem[] = [
    {
        id: 'item_init_1',
        name: 'Uang Pangkal / Biaya Masuk',
        type: 'entrance_fee',
        amount: 5000000,
        discount: 0,
        final_amount: 5000000,
        billing_type: 'sekali_bayar',
        installment_eligible: true,
        income_category_id: null,
        cash_account_id: null,
        notes: 'Biaya pengembangan & fasilitas institusi',
    },
    {
        id: 'item_init_2',
        name: 'SPP Bulan Pertama',
        type: 'spp_bulanan',
        amount: 500000,
        discount: 0,
        final_amount: 500000,
        billing_type: 'bulanan',
        installment_eligible: false,
        income_category_id: null,
        cash_account_id: null,
        notes: 'SPP reguler bulan masuk perdana',
    },
    {
        id: 'item_init_3',
        name: 'Seragam & Modul Buku Belajar',
        type: 'general',
        amount: 1250000,
        discount: 0,
        final_amount: 1250000,
        billing_type: 'sekali_bayar',
        installment_eligible: false,
        income_category_id: null,
        cash_account_id: null,
        notes: 'Paket seragam lengkap dan materi modul',
    },
];

export default function OfferModal({ show, onClose, trialClass, admissionFeeComponents = [] }: Props) {
    const form = useForm({
        valid_until: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        custom_fee_items: defaultInitialOfferItems as CustomFeeItem[],
        notes: 'Penawaran biaya pendidikan resmi untuk tahun ajaran baru.',
        nominal_uang_pangkal: 5000000,
        nominal_spp_bulanan: 500000,
        nominal_uang_seragam: 750000,
        nominal_uang_buku_modul: 500000,
        nominal_uang_kegiatan: 0,
        discount_uang_pangkal: 0,
        discount_spp: 0,
        payment_scheme: 'lunas_tunai' as PaymentScheme,
        installment_count: 1,
    });

    useEffect(() => {
        if (trialClass) {
            form.setData({
                valid_until: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                custom_fee_items: JSON.parse(JSON.stringify(defaultInitialOfferItems)),
                notes: 'Penawaran biaya pendidikan resmi untuk tahun ajaran baru.',
                nominal_uang_pangkal: 5000000,
                nominal_spp_bulanan: 500000,
                nominal_uang_seragam: 750000,
                nominal_uang_buku_modul: 500000,
                nominal_uang_kegiatan: 0,
                discount_uang_pangkal: 0,
                discount_spp: 0,
                payment_scheme: 'lunas_tunai',
                installment_count: 1,
            });
            form.clearErrors();
        }
    }, [trialClass]);

    const handleToggleAdmissionComponent = (comp: AdmissionFeeComponent) => {
        const existingIdx = form.data.custom_fee_items.findIndex(
            (i) => i.admission_fee_component_id === comp.id || i.name === comp.name
        );

        if (existingIdx >= 0) {
            const updated = [...form.data.custom_fee_items];
            updated.splice(existingIdx, 1);
            form.setData('custom_fee_items', updated);
        } else {
            const newItem: CustomFeeItem = {
                id: 'comp_' + comp.id + '_' + Date.now(),
                admission_fee_component_id: comp.id,
                name: comp.name,
                type: comp.fee_type || 'general',
                amount: Number(comp.default_amount || 0),
                discount: 0,
                final_amount: Number(comp.default_amount || 0),
                billing_type: comp.billing_cycle || 'sekali_bayar',
                installment_eligible: comp.installment_eligible ?? true,
                income_category_id: comp.income_category_id || null,
                cash_account_id: comp.cash_account_id || null,
                notes: comp.description || '',
            };
            form.setData('custom_fee_items', [...form.data.custom_fee_items, newItem]);
        }
    };

    const handleUpdateItemAmount = (index: number, newAmount: number) => {
        const updated = [...form.data.custom_fee_items];
        const item = updated[index];
        if (item) {
            item.amount = Math.max(0, newAmount);
            item.final_amount = Math.max(0, item.amount - (item.discount || 0));
            form.setData('custom_fee_items', updated);
        }
    };

    const handleRemoveOfferItem = (index: number) => {
        const updated = [...form.data.custom_fee_items];
        updated.splice(index, 1);
        form.setData('custom_fee_items', updated);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!trialClass) return;
        form.post(route('trial-classes.offer', trialClass.id), {
            onSuccess: () => {
                onClose();
            },
        });
    };

    const totalNetOffer = form.data.custom_fee_items.reduce((acc, i) => acc + Number(i.amount || 0), 0);

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={submit} className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Buat Surat Penawaran Biaya Pendidikan
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Untuk: <strong>{trialClass?.student_name}</strong> (Ortu: {trialClass?.parent_name})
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

                <div className="space-y-4">
                    {/* Masa Berlaku */}
                    <div>
                        <InputLabel value="Masa Berlaku Penawaran *" />
                        <TextInput
                            type="date"
                            value={form.data.valid_until}
                            onChange={(e) => form.setData('valid_until', e.target.value)}
                            className="w-full mt-1"
                            required
                        />
                    </div>

                    {/* Pilih Komponen Penawaran */}
                    <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-bold uppercase tracking-wider text-slate-800">
                                Klik Komponen Biaya yang Akan Dimasukkan:
                            </label>
                            <a
                                href={route('admission-fee-components.index')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition"
                            >
                                ⚙️ Atur Komponen di Keuangan
                            </a>
                        </div>

                        {admissionFeeComponents.length > 0 ? (
                            <div className="flex flex-wrap gap-2 p-3 bg-slate-50/80 rounded-2xl border border-slate-200">
                                {admissionFeeComponents.map((c) => {
                                    const isSelected = form.data.custom_fee_items.some(
                                        (it) => it.admission_fee_component_id === c.id || it.name === c.name
                                    );

                                    return (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => handleToggleAdmissionComponent(c)}
                                            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                                                isSelected
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                                            }`}
                                        >
                                            <span>{isSelected ? '✓' : '+'}</span>
                                            <span>{c.name}</span>
                                            <span className={isSelected ? 'text-indigo-200 text-[10px]' : 'text-slate-500 text-[10px]'}>
                                                (Rp {Number(c.default_amount).toLocaleString('id-ID')})
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
                                <span>Belum ada master komponen biaya penawaran diatur di menu Keuangan.</span>
                                <a
                                    href={route('admission-fee-components.index')}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-bold underline"
                                >
                                    Buka Pengaturan Keuangan
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Komponen yang Terpilih & Nominalnya */}
                    <div className="space-y-2 pt-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-800 block">
                            Rincian Komponen & Nominal Penawaran:
                        </label>

                        {form.data.custom_fee_items.length === 0 ? (
                            <div className="py-8 px-4 text-center border-2 border-dashed border-slate-200 rounded-2xl text-xs text-slate-500">
                                Belum ada komponen yang dipilih. Klik tombol komponen di atas untuk memasukkannya ke dalam penawaran.
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                                {form.data.custom_fee_items.map((item, idx) => (
                                    <div
                                        key={item.id || idx}
                                        className="flex items-center justify-between gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                                            <p className="text-[10px] text-slate-400 capitalize">
                                                {item.type === 'entrance_fee' ? 'Uang Pangkal / Masuk' : item.type === 'spp_bulanan' ? 'SPP Bulanan' : 'Biaya Umum'}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-slate-500">Rp</span>
                                            <TextInput
                                                type="number"
                                                min={0}
                                                value={item.amount}
                                                onChange={(e) => handleUpdateItemAmount(idx, Number(e.target.value))}
                                                className="w-36 text-xs font-bold text-slate-900 text-right"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveOfferItem(idx)}
                                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                                title="Hapus komponen ini"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Ringkasan Total Penawaran */}
                    <div className="p-3.5 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">Total Biaya Penawaran:</span>
                        <span className="text-base font-black text-indigo-900">
                            Rp {totalNetOffer.toLocaleString('id-ID')}
                        </span>
                    </div>

                    <div>
                        <InputLabel value="Catatan / Syarat Ketentuan Penawaran" />
                        <textarea
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            rows={2}
                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                    <SecondaryButton onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={form.processing}>
                        {form.processing ? 'Menerbitkan...' : 'Terbitkan Surat Penawaran'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}


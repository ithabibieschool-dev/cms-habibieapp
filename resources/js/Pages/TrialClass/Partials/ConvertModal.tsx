import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { TrialClassOfferItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';
import { getConvertPayableItems } from './trialClassHelpers';

interface Props {
    show: boolean;
    onClose: () => void;
    offer: TrialClassOfferItem | null;
    classes: Array<{ id: number; name: string; grade_level_id: number; capacity: number }>;
}

export default function ConvertModal({ show, onClose, offer, classes }: Props) {
    const [showReplaceContract, setShowReplaceContract] = useState(false);

    const form = useForm<{
        class_id: string;
        contract_file: File | null;
        paid_items: string[];
        payment_method: 'transfer_bank' | 'tunai';
        payment_receipt_files: File[];
        payment_notes: string;
    }>({
        class_id: '',
        contract_file: null,
        paid_items: [],
        payment_method: 'transfer_bank',
        payment_receipt_files: [],
        payment_notes: '',
    });

    useEffect(() => {
        if (offer) {
            const gradeId = offer.trial_class?.target_grade_level_id;
            const matchingClass = classes.find((c) => c.grade_level_id === gradeId);
            form.setData({
                class_id: matchingClass ? String(matchingClass.id) : classes[0] ? String(classes[0].id) : '',
                contract_file: null,
                paid_items: offer.verified_paid_items || [],
                payment_method: 'transfer_bank',
                payment_receipt_files: [],
                payment_notes: offer.initial_payment_notes || '',
            });
            form.clearErrors();
            setShowReplaceContract(false);
        }
    }, [offer]);

    const payableItems = getConvertPayableItems(offer);
    const isAllSelected = payableItems.length > 0 && payableItems.every((p) => form.data.paid_items.includes(p.key));
    const totalSelectedAmount = payableItems
        .filter((p) => form.data.paid_items.includes(p.key))
        .reduce((sum, p) => sum + p.amount, 0);

    const hasContractFromStep4 = !!offer?.contract_file_url;
    const isReadyToSubmit = !!form.data.class_id && (!!form.data.contract_file || hasContractFromStep4) && !form.processing;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!offer) return;
        form.post(route('trial-classes.offers.convert-deal', offer.id), {
            forceFormData: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="xl">
            <form onSubmit={submit} className="flex flex-col max-h-[88vh]">
                {/* Sticky Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white rounded-t-2xl">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                                Step 5 &rarr; Step 6
                            </span>
                            <h2 className="text-base font-bold text-slate-900">
                                Terima Siswa & Terbitkan Kontrak Siswa
                            </h2>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Calon Siswa: <strong className="text-slate-800">{offer?.trial_class?.student_name}</strong> &bull; No. Surat:{' '}
                            <span className="font-mono">{offer?.offer_number}</span>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 text-lg font-bold transition"
                    >
                        &times;
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="px-6 py-4 space-y-4 overflow-y-auto flex-1">
                    {/* Info Banner */}
                    <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
                        <svg className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="text-[11px] leading-relaxed text-slate-700">
                            Menyimpan form ini akan menerbitkan <strong>Kontrak Siswa</strong> dan memindahkan calon siswa ke{' '}
                            <strong>Step 6 (Menunggu Tanda Tangan Kontrak)</strong>. Siswa resmi masuk <strong>Buku Induk Siswa</strong> setelah berkas Kontrak Siswa bertandatangan diunggah di Step 6.
                        </div>
                    </div>

                    {/* Section 1: Rombel & Surat Persetujuan */}
                    <div className="grid grid-cols-1 gap-3.5 p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
                        <div>
                            <InputLabel value="Rombongan Belajar (Kelas Tujuan) *" />
                            <select
                                value={form.data.class_id}
                                onChange={(e) => form.setData('class_id', e.target.value)}
                                className="w-full text-xs rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 mt-1 bg-white"
                                required
                            >
                                <option value="">-- Pilih Rombel Kelas --</option>
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} (Kapasitas: {c.capacity})
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.class_id} className="mt-1" />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <InputLabel value={`Surat Persetujuan Penawaran ${hasContractFromStep4 ? '(Terlampir dari Step 4)' : '*'}`} />
                                {hasContractFromStep4 && !showReplaceContract && (
                                    <button
                                        type="button"
                                        onClick={() => setShowReplaceContract(true)}
                                        className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                                    >
                                        Ganti Berkas
                                    </button>
                                )}
                            </div>

                            {hasContractFromStep4 && !showReplaceContract && !form.data.contract_file ? (
                                <div className="px-3 py-2.5 bg-white rounded-xl border border-emerald-200 flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                                        <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>Berkas persetujuan orang tua sudah tersimpan</span>
                                    </div>
                                    <a
                                        href={offer!.contract_file_url!}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold underline shrink-0"
                                    >
                                        Lihat Berkas &rarr;
                                    </a>
                                </div>
                            ) : (
                                <div className="p-3 rounded-xl border-2 border-dashed bg-white border-slate-300 hover:border-slate-400 transition">
                                    {form.data.contract_file ? (
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-900 truncate">{form.data.contract_file.name}</p>
                                                <p className="text-[10px] text-emerald-700 font-medium">
                                                    {(form.data.contract_file.size / 1024).toFixed(1)} KB &bull; Berkas siap diunggah
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    form.setData('contract_file', null);
                                                    if (hasContractFromStep4) setShowReplaceContract(false);
                                                }}
                                                className="text-xs text-rose-600 hover:text-rose-800 font-semibold px-2 py-1 hover:bg-rose-50 rounded-lg shrink-0"
                                            >
                                                Batal
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="flex items-center justify-between gap-3 cursor-pointer">
                                            <div>
                                                <span className="text-xs font-semibold text-indigo-600 hover:underline block">
                                                    Pilih berkas surat persetujuan (PDF/JPG/PNG, maks 5 MB)
                                                </span>
                                                <span className="text-[10px] text-slate-400">
                                                    {hasContractFromStep4 ? 'Opsional jika ingin mengganti berkas lama' : 'Wajib diunggah'}
                                                </span>
                                            </div>
                                            {hasContractFromStep4 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowReplaceContract(false)}
                                                    className="text-[11px] text-slate-500 hover:text-slate-700 font-semibold"
                                                >
                                                    Tutup
                                                </button>
                                            )}
                                            <input
                                                type="file"
                                                accept=".pdf,image/png,image/jpeg,image/jpg"
                                                className="hidden"
                                                onChange={(e) => {
                                                    if (e.target.files?.[0]) {
                                                        form.setData('contract_file', e.target.files[0]);
                                                    }
                                                }}
                                            />
                                        </label>
                                    )}
                                </div>
                            )}
                            <InputError message={form.errors.contract_file} className="mt-1" />
                        </div>
                    </div>

                    {/* Section 2: Ringkasan Pembayaran Awal */}
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-900">Checklist Pembayaran Awal</span>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Opsional</span>
                                </div>
                                <p className="text-[11px] text-slate-500">
                                    Item yang dicentang akan otomatis dicatat lunas saat Kontrak Siswa diunggah.
                                </p>
                            </div>
                            {payableItems.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        form.setData(
                                            'paid_items',
                                            isAllSelected ? [] : payableItems.map((p) => p.key)
                                        )
                                    }
                                    className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] text-indigo-600 hover:bg-indigo-50 font-semibold shrink-0 transition"
                                >
                                    {isAllSelected ? 'Kosongkan' : 'Pilih Semua'}
                                </button>
                            )}
                        </div>

                        {payableItems.length > 0 ? (
                            <div className="space-y-1.5">
                                {payableItems.map((item) => {
                                    const isChecked = form.data.paid_items.includes(item.key);
                                    return (
                                        <div
                                            key={item.key}
                                            onClick={() => {
                                                const next = isChecked
                                                    ? form.data.paid_items.filter((k) => k !== item.key)
                                                    : [...form.data.paid_items, item.key];
                                                form.setData('paid_items', next);
                                            }}
                                            className={`px-3 py-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                                                isChecked
                                                    ? 'bg-emerald-50/80 border-emerald-300'
                                                    : 'bg-white border-slate-200 hover:bg-slate-50'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked}
                                                    onChange={() => {}}
                                                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 pointer-events-none"
                                                />
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className="text-xs font-bold text-slate-900 truncate">{item.name}</span>
                                                        {item.badge && (
                                                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                                                {item.badge}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {item.subtext && <p className="text-[10px] text-slate-400">{item.subtext}</p>}
                                                </div>
                                            </div>

                                            <div className="text-right shrink-0">
                                                <div className="text-xs font-bold text-slate-900">
                                                    Rp {Number(item.amount).toLocaleString('id-ID')}
                                                </div>
                                                <span className={`text-[10px] font-bold ${isChecked ? 'text-emerald-700' : 'text-slate-400'}`}>
                                                    {isChecked ? '✓ Lunas di Awal' : 'Belum Dibayar'}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}

                                {form.data.paid_items.length > 0 && (
                                    <div className="px-3.5 py-2 bg-emerald-100/70 rounded-xl flex items-center justify-between text-xs text-emerald-950 font-semibold border border-emerald-200">
                                        <span>Total Penerimaan Awal ({form.data.paid_items.length} item):</span>
                                        <span className="text-sm font-black text-emerald-800">
                                            Rp {totalSelectedAmount.toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-400 text-center">
                                Tidak ada item rincian tagihan pada penawaran ini.
                            </div>
                        )}

                        {form.data.paid_items.length > 0 && (
                            <div className="p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <InputLabel value="Metode Pembayaran Kas" />
                                        <select
                                            value={form.data.payment_method}
                                            onChange={(e) => form.setData('payment_method', e.target.value as 'transfer_bank' | 'tunai')}
                                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1 bg-white"
                                        >
                                            <option value="transfer_bank">Transfer Bank / Rekening</option>
                                            <option value="tunai">Tunai / Kas Tunai Fisik</option>
                                        </select>
                                    </div>
                                    <div>
                                        <InputLabel value="Catatan Pembayaran (Opsional)" />
                                        <TextInput
                                            value={form.data.payment_notes}
                                            onChange={(e) => form.setData('payment_notes', e.target.value)}
                                            placeholder="Contoh: Transfer Mandiri an Ibu Ratna"
                                            className="w-full mt-1 text-xs"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <InputLabel value="Upload Bukti Transfer Tambahan (Opsional)" />
                                        <span className="text-[10px] text-slate-400">PDF/JPG/PNG, maks 5 MB</span>
                                    </div>
                                    {form.data.payment_receipt_files.length > 0 ? (
                                        <div className="space-y-1.5 p-2.5 bg-white rounded-xl border border-slate-200">
                                            {form.data.payment_receipt_files.map((file, fIdx) => (
                                                <div key={fIdx} className="flex items-center justify-between gap-2 text-xs px-2 py-1 bg-slate-50 rounded-lg">
                                                    <span className="truncate font-medium text-slate-800">{file.name}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            form.setData(
                                                                'payment_receipt_files',
                                                                form.data.payment_receipt_files.filter((_, idx) => idx !== fIdx)
                                                            )
                                                        }
                                                        className="text-rose-600 hover:text-rose-800 font-semibold shrink-0"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            ))}
                                            <label className="inline-block text-[11px] text-indigo-600 hover:underline font-semibold cursor-pointer pt-1">
                                                + Tambah Berkas Lagi
                                                <input
                                                    type="file"
                                                    multiple
                                                    accept=".pdf,image/png,image/jpeg,image/jpg"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        if (e.target.files?.length) {
                                                            form.setData('payment_receipt_files', [
                                                                ...form.data.payment_receipt_files,
                                                                ...Array.from(e.target.files),
                                                            ]);
                                                            e.target.value = '';
                                                        }
                                                    }}
                                                />
                                            </label>
                                        </div>
                                    ) : (
                                        <label className="block px-3 py-2.5 rounded-xl border border-dashed border-slate-300 bg-white text-center cursor-pointer hover:border-indigo-400 transition">
                                            <span className="text-xs font-semibold text-indigo-600">
                                                + Pilih 1 atau lebih berkas bukti pembayaran
                                            </span>
                                            <input
                                                type="file"
                                                multiple
                                                accept=".pdf,image/png,image/jpeg,image/jpg"
                                                className="hidden"
                                                onChange={(e) => {
                                                    if (e.target.files?.length) {
                                                        form.setData('payment_receipt_files', Array.from(e.target.files));
                                                        e.target.value = '';
                                                    }
                                                }}
                                            />
                                        </label>
                                    )}
                                    <InputError message={(form.errors as any).payment_receipt_files} className="mt-1" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sticky Footer */}
                <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 rounded-b-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                    <div className="text-[11px]">
                        {!form.data.class_id ? (
                            <span className="text-amber-600 font-medium">Pilih rombel kelas terlebih dahulu.</span>
                        ) : !form.data.contract_file && !hasContractFromStep4 ? (
                            <span className="text-amber-600 font-medium">Surat persetujuan wajib diunggah.</span>
                        ) : (
                            <span className="text-emerald-700 font-semibold">✓ Siap diterbitkan ke Step 6 (Kontrak Siswa).</span>
                        )}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <SecondaryButton type="button" onClick={onClose}>
                            Batal
                        </SecondaryButton>
                        <button
                            type="submit"
                            disabled={!isReadyToSubmit}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-xs transition"
                        >
                            {form.processing ? 'Memproses...' : 'Setujui & Terbitkan Kontrak Siswa'}
                        </button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}

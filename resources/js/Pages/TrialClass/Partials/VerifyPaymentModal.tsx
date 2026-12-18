import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { TrialClassOfferItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';
import { getConvertPayableItems } from './trialClassHelpers';

interface Props {
    show: boolean;
    onClose: () => void;
    offer: TrialClassOfferItem | null;
    onProceedToConvert?: (offer: TrialClassOfferItem) => void;
}

export default function VerifyPaymentModal({ show, onClose, offer, onProceedToConvert }: Props) {
    const form = useForm<{
        paid_items: string[];
        payment_method: 'transfer_bank' | 'tunai';
        payment_receipt_files: File[];
        payment_notes: string;
    }>({
        paid_items: [],
        payment_method: 'transfer_bank',
        payment_receipt_files: [],
        payment_notes: '',
    });

    useEffect(() => {
        if (offer) {
            const verified = offer.verified_paid_items || [];
            form.setData({
                paid_items: Array.isArray(verified) ? verified : [],
                payment_method: 'transfer_bank',
                payment_receipt_files: [],
                payment_notes: offer.initial_payment_notes || '',
            });
            form.clearErrors();
        }
    }, [offer]);

    const payableItems = getConvertPayableItems(offer);
    const totalSelected = payableItems
        .filter((p) => form.data.paid_items.includes(p.key))
        .reduce((sum, p) => sum + p.amount, 0);
    const totalAll = payableItems.reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, totalAll - totalSelected);
    const percentPaid = totalAll > 0 ? Math.round((totalSelected / totalAll) * 100) : 0;
    const isAllPaid = totalAll > 0 && totalSelected >= totalAll;
    const isPartiallyPaid = totalSelected > 0 && !isAllPaid;
    const isAllSelected = payableItems.length > 0 && payableItems.every((p) => form.data.paid_items.includes(p.key));

    const requiredItems = payableItems.filter((p) => p.is_required_for_admission);
    const isEligibleForAcceptance = requiredItems.length > 0 && requiredItems.every((p) => form.data.paid_items.includes(p.key));

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!offer) return;
        form.post(route('trial-classes.offers.verify-payment', offer.id), {
            forceFormData: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="4xl">
            <form onSubmit={submit} className="flex flex-col max-h-[88vh] overflow-hidden bg-white">
                {/* MODAL HEADER (Sticky) */}
                <div className="shrink-0 px-6 py-4 border-b border-slate-200/80 bg-white flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#005A9C] flex items-center justify-center font-bold text-lg shrink-0 border border-blue-100">
                            💳
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#005A9C] text-[10px] font-bold border border-blue-200">
                                    Step 5: Verifikasi Finansial
                                </span>
                                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                                    Verifikasi Pembayaran & Bukti Transfer
                                </h2>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Calon Siswa: <strong className="text-slate-800">{offer?.trial_class?.student_name}</strong> | No. Surat: <span className="font-mono text-slate-600">{offer?.offer_number}</span>
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition text-lg font-bold"
                        title="Tutup dialog"
                    >
                        &times;
                    </button>
                </div>

                {/* MODAL BODY (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-slate-50/50">
                    {/* RINGKASAN STATUS KEUANGAN & PROGRESS BAR */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                            <div>
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Status Pelunasan Tagihan
                                </span>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Progres Pembayaran Masuk
                                    </h3>
                                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                        isAllPaid
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : isEligibleForAcceptance
                                            ? 'bg-teal-100 text-teal-800'
                                            : isPartiallyPaid
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-amber-100 text-amber-800'
                                    }`}>
                                        {isAllPaid
                                            ? '✓ Lunas Seluruhnya'
                                            : isEligibleForAcceptance
                                            ? '✓ Syarat Masuk Terpenuhi'
                                            : isPartiallyPaid
                                            ? '● Sebagian Lunas'
                                            : '○ Belum Ada Pembayaran'}
                                    </span>
                                </div>
                            </div>

                            <div className="text-right">
                                <span className="text-xs font-bold text-[#005A9C]">
                                    {percentPaid}% Terverifikasi
                                </span>
                            </div>
                        </div>

                        {/* Progress bar line */}
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-300 rounded-full ${
                                    isAllPaid
                                        ? 'bg-emerald-500'
                                        : isEligibleForAcceptance
                                        ? 'bg-teal-500'
                                        : 'bg-[#005A9C]'
                                }`}
                                style={{ width: `${Math.min(100, percentPaid)}%` }}
                            />
                        </div>

                        {/* Financial stats counters */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
                            <div className="p-2.5 sm:p-3 bg-slate-50 rounded-xl border border-slate-100 text-center sm:text-left">
                                <span className="text-[10px] text-slate-500 font-medium block">Total Tagihan</span>
                                <span className="text-xs sm:text-sm font-bold text-slate-900 block mt-0.5">
                                    Rp {totalAll.toLocaleString('id-ID')}
                                </span>
                            </div>
                            <div className="p-2.5 sm:p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 text-center sm:text-left">
                                <span className="text-[10px] text-emerald-700 font-medium block">Sudah Diverifikasi</span>
                                <span className="text-xs sm:text-sm font-bold text-emerald-800 block mt-0.5">
                                    Rp {totalSelected.toLocaleString('id-ID')}
                                </span>
                            </div>
                            <div className="p-2.5 sm:p-3 bg-rose-50/60 rounded-xl border border-rose-100 text-center sm:text-left">
                                <span className="text-[10px] text-rose-700 font-medium block">Sisa Belum Lunas</span>
                                <span className="text-xs sm:text-sm font-bold text-rose-800 block mt-0.5">
                                    Rp {remaining.toLocaleString('id-ID')}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 2-COLUMN GRID (Checklist Komponen vs Form Bukti & Metode) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        {/* KOLOM KIRI (7/12): Checklist Komponen Pembayaran */}
                        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
                            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                                <div>
                                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                                        Komponen Biaya ({payableItems.length} Item)
                                    </h4>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                        Centang item yang sudah dibayarkan oleh wali murid.
                                    </p>
                                </div>
                                {payableItems.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (isAllSelected) {
                                                form.setData('paid_items', []);
                                            } else {
                                                form.setData('paid_items', payableItems.map((p) => p.key));
                                            }
                                        }}
                                        className="text-xs font-semibold text-[#005A9C] hover:text-[#003B66] px-2.5 py-1 rounded-lg hover:bg-blue-50 transition shrink-0"
                                    >
                                        {isAllSelected ? 'Kosongkan Semua' : 'Tandai Semua Lunas'}
                                    </button>
                                )}
                            </div>

                            {payableItems.length > 0 ? (
                                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                                    {payableItems.map((item) => {
                                        const isPaid = form.data.paid_items.includes(item.key);
                                        return (
                                            <div
                                                key={item.key}
                                                onClick={() => {
                                                    const current = form.data.paid_items;
                                                    const next = isPaid
                                                        ? current.filter((k) => k !== item.key)
                                                        : [...current, item.key];
                                                    form.setData('paid_items', next);
                                                }}
                                                className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                                                    isPaid
                                                        ? 'bg-emerald-50/80 border-emerald-300 ring-1 ring-emerald-400/30'
                                                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <input
                                                        type="checkbox"
                                                        checked={isPaid}
                                                        onChange={() => {}}
                                                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 pointer-events-none"
                                                    />
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                            <span className="text-xs font-bold text-slate-900 truncate">
                                                                {item.name}
                                                            </span>
                                                            {item.badge && (
                                                                <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 border border-slate-200 text-slate-600">
                                                                    {item.badge}
                                                                </span>
                                                            )}
                                                            {item.is_future && (
                                                                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-blue-50 border border-blue-200 text-[#005A9C]">
                                                                    Mendatang
                                                                </span>
                                                            )}
                                                        </div>
                                                        {item.subtext && (
                                                            <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                                                                {item.subtext}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <div className="text-xs font-bold text-slate-900">
                                                        Rp {Number(item.amount).toLocaleString('id-ID')}
                                                    </div>
                                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                                                        isPaid
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-slate-100 text-slate-500'
                                                    }`}>
                                                        {isPaid ? '✓ LUNAS' : 'BELUM BAYAR'}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
                                    Tidak ada rincian tagihan untuk diverifikasi.
                                </div>
                            )}
                        </div>

                        {/* KOLOM KANAN (5/12): Metode, Catatan, & Bukti Transfer */}
                        <div className="lg:col-span-5 space-y-4">
                            {/* Metode Pembayaran & Catatan */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
                                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                                    Transaksi Kasir / Bank
                                </h4>

                                <div>
                                    <InputLabel value="Metode Pembayaran *" />
                                    <div className="grid grid-cols-2 gap-2 mt-1">
                                        <button
                                            type="button"
                                            onClick={() => form.setData('payment_method', 'transfer_bank')}
                                            className={`py-2 px-3 rounded-xl text-xs font-bold border transition text-center ${
                                                form.data.payment_method === 'transfer_bank'
                                                    ? 'border-[#005A9C] bg-blue-50/70 text-[#005A9C] ring-2 ring-[#005A9C]/20'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                            }`}
                                        >
                                            🏦 Transfer Bank
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => form.setData('payment_method', 'tunai')}
                                            className={`py-2 px-3 rounded-xl text-xs font-bold border transition text-center ${
                                                form.data.payment_method === 'tunai'
                                                    ? 'border-[#005A9C] bg-blue-50/70 text-[#005A9C] ring-2 ring-[#005A9C]/20'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                            }`}
                                        >
                                            💵 Tunai / Kasir
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <InputLabel value="Catatan Transaksi / Referensi" />
                                    <TextInput
                                        value={form.data.payment_notes}
                                        onChange={(e) => form.setData('payment_notes', e.target.value)}
                                        placeholder="Contoh: Transfer Mandiri an Ibu Ratna"
                                        className="w-full mt-1 text-xs"
                                    />
                                </div>
                            </div>

                            {/* Bukti Transfer & Upload */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                                        Berkas Bukti Transfer
                                    </h4>
                                    <span className="text-[10px] text-slate-400">PDF, JPG, PNG</span>
                                </div>

                                {/* Existing Uploaded Receipts */}
                                {offer?.payment_receipt_urls && offer.payment_receipt_urls.length > 0 && (
                                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                                        <span className="text-[10px] font-semibold text-slate-500 block">
                                            Telah Tersimpan Sebelumnya:
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {offer.payment_receipt_urls.map((url, uIdx) => (
                                                <a
                                                    key={uIdx}
                                                    href={url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-[#005A9C] font-semibold text-[11px] transition inline-flex items-center gap-1 shadow-2xs"
                                                >
                                                    <span>📎 Bukti #{uIdx + 1}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Files Selected to Upload */}
                                {form.data.payment_receipt_files.length > 0 ? (
                                    <div className="space-y-2 p-2.5 bg-blue-50/40 rounded-xl border border-blue-100">
                                        <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                                            {form.data.payment_receipt_files.map((file, fIdx) => (
                                                <div
                                                    key={fIdx}
                                                    className="flex items-center justify-between gap-2 p-1.5 bg-white rounded-lg border border-blue-100 text-xs"
                                                >
                                                    <span className="text-slate-800 font-medium truncate text-[11px]">
                                                        {file.name}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const updated = form.data.payment_receipt_files.filter((_, idx) => idx !== fIdx);
                                                            form.setData('payment_receipt_files', updated);
                                                        }}
                                                        className="text-rose-500 hover:text-rose-700 font-bold p-0.5 hover:bg-rose-50 rounded text-sm"
                                                    >
                                                        &times;
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        <label className="inline-flex items-center gap-1 text-[11px] text-[#005A9C] font-bold cursor-pointer hover:underline pt-1">
                                            <span>+ Tambah Berkas Lagi</span>
                                            <input
                                                type="file"
                                                multiple
                                                accept=".pdf,image/png,image/jpeg,image/jpg"
                                                className="hidden"
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files.length > 0) {
                                                        const additional = Array.from(e.target.files);
                                                        form.setData('payment_receipt_files', [
                                                            ...form.data.payment_receipt_files,
                                                            ...additional,
                                                        ]);
                                                        e.target.value = '';
                                                    }
                                                }}
                                            />
                                        </label>
                                    </div>
                                ) : (
                                    <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#005A9C] bg-slate-50/50 hover:bg-blue-50/30 cursor-pointer transition text-center">
                                        <span className="text-xl">📤</span>
                                        <span className="text-xs font-bold text-[#005A9C] mt-1">
                                            Pilih File Bukti Bayar
                                        </span>
                                        <span className="text-[10px] text-slate-400 mt-0.5">
                                            Klik untuk upload slip bank / transfer
                                        </span>
                                        <input
                                            type="file"
                                            multiple
                                            accept=".pdf,image/png,image/jpeg,image/jpg"
                                            className="hidden"
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files.length > 0) {
                                                    const newFiles = Array.from(e.target.files);
                                                    form.setData('payment_receipt_files', newFiles);
                                                    e.target.value = '';
                                                }
                                            }}
                                        />
                                    </label>
                                )}
                            </div>

                            {/* Status Syarat Penerimaan Siswa */}
                            <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                                isEligibleForAcceptance
                                    ? 'bg-teal-50 border-teal-200 text-teal-900'
                                    : 'bg-amber-50 border-amber-200 text-amber-900'
                            }`}>
                                {isEligibleForAcceptance ? (
                                    <div className="flex items-start gap-2">
                                        <span className="text-teal-600 font-bold">✓</span>
                                        <span>Syarat biaya pendaftaran terpenuhi. Siswa dapat segera diterima resmi dan dimasukkan ke kelas.</span>
                                    </div>
                                ) : (
                                    <div className="flex items-start gap-2">
                                        <span className="text-amber-600 font-bold">⚠️</span>
                                        <span>Biaya awal & cicilan jatuh tempo wajib lunas sebelum siswa dapat resmi diterima.</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* MODAL FOOTER (Sticky) */}
                <div className="shrink-0 px-6 py-3.5 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                        {isEligibleForAcceptance && onProceedToConvert && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (offer) {
                                        onClose();
                                        onProceedToConvert(offer);
                                    }
                                }}
                                className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1 transition"
                            >
                                <span>Lanjut Terima Siswa Resmi & Masuk Kelas</span>
                                <span>→</span>
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                        <SecondaryButton
                            type="button"
                            onClick={onClose}
                            className="py-2.5 px-4 text-xs font-semibold"
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="submit"
                            disabled={form.processing}
                            className="py-2.5 px-5 text-xs font-bold shadow-md bg-[#005A9C] hover:bg-[#003B66]"
                        >
                            {form.processing ? 'Menyimpan...' : 'Simpan Verifikasi Pembayaran'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </Modal>
    );
}


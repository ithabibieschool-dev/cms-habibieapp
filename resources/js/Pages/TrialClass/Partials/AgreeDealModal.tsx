import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { TrialClassOfferItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    offer: TrialClassOfferItem | null;
}

export default function AgreeDealModal({ show, onClose, offer }: Props) {
    const form = useForm<{
        contract_file: File | null;
        notes: string;
    }>({
        contract_file: null,
        notes: '',
    });

    useEffect(() => {
        if (offer) {
            form.setData({
                contract_file: null,
                notes: 'Orang tua menyetujui penawaran biaya yang disepakati.',
            });
            form.clearErrors();
        }
    }, [offer]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!offer) return;
        form.post(route('trial-classes.offers.agree-deal', offer.id), {
            forceFormData: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={submit} className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                                Step 4 &bull; Persetujuan Biaya
                            </span>
                        </div>
                        <h2 className="text-lg font-bold text-slate-900 mt-1">
                            Konfirmasi Kesepakatan (Deal) Penawaran
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Calon Siswa: <strong>{offer?.trial_class?.student_name}</strong> &bull; No: {offer?.offer_number}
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

                {/* Ringkasan Biaya Yang Disetujui */}
                {offer && (
                    <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-2 text-xs">
                        <div className="font-bold text-emerald-950 flex items-center justify-between">
                            <span>Rincian Biaya yang Disepakati:</span>
                            <span className="text-[11px] px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md uppercase font-extrabold">
                                {offer.payment_scheme.replace('_', ' ')}
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-slate-700 pt-1 border-t border-emerald-200/60">
                            <div>
                                <span className="text-slate-500 block text-[11px]">Uang Pangkal / Masuk:</span>
                                <span className="font-semibold text-slate-900">
                                    Rp {Number(offer.nominal_uang_pangkal - offer.discount_uang_pangkal).toLocaleString('id-ID')}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-500 block text-[11px]">SPP Bulanan:</span>
                                <span className="font-semibold text-slate-900">
                                    Rp {Number(offer.nominal_spp_bulanan - offer.discount_spp).toLocaleString('id-ID')}
                                </span>
                            </div>
                            {offer.installment_count > 1 && (
                                <div className="col-span-2 bg-white/80 p-2 rounded-xl border border-emerald-100 flex items-center justify-between">
                                    <span className="text-slate-600 text-[11px]">Skema Cicilan:</span>
                                    <span className="font-bold text-emerald-900">
                                        {offer.installment_count}x termin {offer.down_payment ? `(DP Rp ${Number(offer.down_payment).toLocaleString('id-ID')})` : ''}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="pt-2 border-t border-emerald-200 flex justify-between items-center text-sm font-extrabold text-emerald-950">
                            <span>Total Deal Disetujui:</span>
                            <span>
                                Rp {Number(offer.total_final || (offer.nominal_uang_pangkal - offer.discount_uang_pangkal + offer.nominal_spp_bulanan - offer.discount_spp)).toLocaleString('id-ID')}
                            </span>
                        </div>
                    </div>
                )}

                {/* Upload Surat Penawaran Bertandatangan Orang Tua */}
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <InputLabel value="Upload Surat Penawaran yang Telah Disetujui Orang Tua *" />
                        <span className="text-[10px] text-slate-400">PDF, JPG, PNG (Maks 5 MB)</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                        Unggah lembar surat penawaran biaya yang telah disetujui / ditandatangani oleh orang tua/wali murid sebagai bukti komitmen deal.
                    </p>

                    <div className={`p-4 rounded-2xl border-2 border-dashed transition ${
                        form.data.contract_file
                            ? 'bg-emerald-50/50 border-emerald-300'
                            : 'bg-slate-50 border-slate-300 hover:border-slate-400'
                    }`}>
                        {form.data.contract_file ? (
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-slate-900 truncate">
                                            {form.data.contract_file.name}
                                        </p>
                                        <p className="text-[10px] text-emerald-700 font-medium">
                                            {(form.data.contract_file.size / 1024).toFixed(1)} KB &bull; Berkas persetujuan terpilih
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => form.setData('contract_file', null)}
                                    className="text-xs text-rose-600 hover:text-rose-800 font-semibold p-1.5 hover:bg-rose-50 rounded-lg transition shrink-0"
                                >
                                    Ganti Berkas
                                </button>
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center cursor-pointer py-3">
                                <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                                <span className="text-xs font-semibold text-emerald-600 hover:underline">
                                    Klik untuk memilih berkas surat penawaran bertandatangan
                                </span>
                                <span className="text-[11px] text-slate-400 mt-0.5">
                                    Wajib upload berkas fisik/scan persetujuan orang tua
                                </span>
                                <input
                                    type="file"
                                    accept=".pdf,image/png,image/jpeg,image/jpg"
                                    className="hidden"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            form.setData('contract_file', e.target.files[0]);
                                        }
                                    }}
                                    required
                                />
                            </label>
                        )}
                    </div>
                    <InputError message={form.errors.contract_file} className="mt-1" />
                </div>

                {/* Catatan Kesepakatan */}
                <div>
                    <InputLabel value="Catatan Kesepakatan (Opsional)" />
                    <textarea
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                        rows={2}
                        placeholder="Contoh: Orang tua menyetujui penawaran dengan skema cicilan 3x dan pembayaran DP."
                        className="w-full text-xs rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 mt-1"
                    />
                </div>

                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-2.5 text-xs text-blue-800">
                    <svg className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>
                        Setelah dikonfirmasi Deal, calon siswa akan <strong>berpindah ke Step 5 (Verifikasi Pembayaran)</strong> untuk pemeriksaan bukti transfer / pelunasan biaya.
                    </span>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                    <SecondaryButton onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <button
                        type="submit"
                        disabled={!form.data.contract_file || form.processing}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{form.processing ? 'Menyimpan...' : 'Konfirmasi Deal & Lanjut ke Verifikasi Bayar →'}</span>
                    </button>
                </div>
            </form>
        </Modal>
    );
}


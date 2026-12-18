import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { PaymentMethod, StudentInvoiceItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    invoice: StudentInvoiceItem | null;
}

const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(val || 0);
};

export default function BillingPaymentModal({ show, onClose, invoice }: Props) {
    const form = useForm({
        amount: '' as string | number,
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: 'tunai' as PaymentMethod,
        reference_number: '',
        notes: '',
    });

    useEffect(() => {
        if (invoice) {
            form.setData({
                amount: invoice.remaining_amount,
                payment_date: new Date().toISOString().slice(0, 10),
                payment_method: 'tunai',
                reference_number: '',
                notes: `Pelunasan tagihan ${invoice.title} (${invoice.student?.name})`,
            });
            form.clearErrors();
        }
    }, [invoice]);

    if (!invoice) return null;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('billing.pay', invoice.id), {
            onSuccess: () => {
                onClose();
            },
        });
    };

    const remainingAfter = Math.max(0, invoice.remaining_amount - Number(form.data.amount || 0));

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <div className="flex flex-col overflow-hidden bg-white">
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <h3 className="text-base font-bold text-gray-900">
                        Catat Penerimaan Pembayaran Kasir
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 text-xl font-bold"
                    >
                        &times;
                    </button>
                </div>

                {/* Rincian Singkat Tagihan */}
                <div className="bg-indigo-50/50 px-6 py-3 border-b border-indigo-100/50 text-xs">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="font-semibold text-gray-900">
                                {invoice.student?.name}
                            </span>{' '}
                            <span className="text-gray-500">
                                ({invoice.student?.current_class?.name || 'Tanpa Kelas'})
                            </span>
                            <div className="text-[11px] text-gray-500 font-mono">
                                {invoice.invoice_number} &bull; {invoice.title}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-[11px] text-gray-500">Sisa Tunggakan:</div>
                            <div className="text-sm font-bold font-mono text-amber-700">
                                {formatCurrency(invoice.remaining_amount)}
                            </div>
                        </div>
                    </div>
                </div>

                <form onSubmit={submit} className="p-6 space-y-4">
                    {/* Tombol Preset Cicilan Cepat */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                            Pilihan Cepat Skema Pembayaran / Cicilan:
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                type="button"
                                onClick={() => form.setData('amount', invoice.remaining_amount)}
                                className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold transition ${
                                    Number(form.data.amount) === invoice.remaining_amount
                                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                <div className="text-[10px] uppercase font-bold text-emerald-700">Lunas (100%)</div>
                                <div className="font-mono text-xs mt-0.5">{formatCurrency(invoice.remaining_amount)}</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => form.setData('amount', Math.round(invoice.remaining_amount / 2))}
                                className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold transition ${
                                    Number(form.data.amount) === Math.round(invoice.remaining_amount / 2)
                                        ? 'border-amber-600 bg-amber-50 text-amber-800 ring-2 ring-amber-500/20'
                                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                <div className="text-[10px] uppercase font-bold text-amber-700">Cicilan 50%</div>
                                <div className="font-mono text-xs mt-0.5">{formatCurrency(Math.round(invoice.remaining_amount / 2))}</div>
                            </button>
                            <button
                                type="button"
                                onClick={() => form.setData('amount', Math.round(invoice.remaining_amount * 0.3))}
                                className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold transition ${
                                    Number(form.data.amount) === Math.round(invoice.remaining_amount * 0.3)
                                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800 ring-2 ring-indigo-500/20'
                                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                <div className="text-[10px] uppercase font-bold text-indigo-700">Cicilan 30%</div>
                                <div className="font-mono text-xs mt-0.5">{formatCurrency(Math.round(invoice.remaining_amount * 0.3))}</div>
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Nominal Pembayaran */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Nominal Dibayar (Rp) <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative mt-1">
                                <span className="absolute left-3 top-2 text-xs font-bold text-gray-400">
                                    Rp
                                </span>
                                <input
                                    type="number"
                                    required
                                    min="1000"
                                    max={invoice.remaining_amount}
                                    value={form.data.amount}
                                    onChange={(e) => form.setData('amount', e.target.value)}
                                    className="w-full rounded-xl border border-gray-200 py-2 pl-9 pr-3 font-mono text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                />
                            </div>
                            {form.errors.amount && (
                                <p className="mt-1 text-xs text-rose-500">
                                    {form.errors.amount}
                                </p>
                            )}
                        </div>

                        {/* Tanggal Bayar */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Tanggal Bayar <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="date"
                                required
                                value={form.data.payment_date}
                                onChange={(e) => form.setData('payment_date', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    {/* Kalkulator Prediksi Sisa Tunggakan */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                        <div className="flex items-center justify-between text-gray-600 mb-1">
                            <span>Total Tagihan Awal:</span>
                            <span className="font-mono font-semibold">{formatCurrency(invoice.total_amount)}</span>
                        </div>
                        <div className="flex items-center justify-between text-gray-600 mb-1">
                            <span>Sudah Dibayar Sebelumnya:</span>
                            <span className="font-mono font-semibold text-emerald-700">{formatCurrency(invoice.paid_amount)}</span>
                        </div>
                        <div className="flex items-center justify-between text-gray-900 border-t border-slate-200 pt-1.5 font-bold">
                            <span>Sisa Setelah Pembayaran Ini:</span>
                            <span className={`font-mono text-sm ${
                                remainingAfter === 0 ? 'text-emerald-600' : 'text-amber-700'
                            }`}>
                                {formatCurrency(remainingAfter)}
                                {remainingAfter === 0 ? ' (LUNAS)' : ' (CICILAN LANJUTAN)'}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Metode Bayar */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Metode Pembayaran
                            </label>
                            <select
                                value={form.data.payment_method}
                                onChange={(e) => form.setData('payment_method', e.target.value as PaymentMethod)}
                                className="mt-1 w-full rounded-xl border border-gray-200 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="tunai">Tunai / Loket Kasir</option>
                                <option value="transfer_bank">Transfer Bank / Virtual Account</option>
                                <option value="qris">QRIS / E-Wallet</option>
                                <option value="lainnya">Lainnya</option>
                            </select>
                        </div>

                        {/* No Referensi */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                No. Referensi / Bukti Transfer
                            </label>
                            <input
                                type="text"
                                value={form.data.reference_number}
                                onChange={(e) => form.setData('reference_number', e.target.value)}
                                placeholder="Contoh: TRX-998823"
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    {/* Catatan */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700">
                            Catatan Kuitansi
                        </label>
                        <textarea
                            rows={2}
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                        <SecondaryButton onClick={onClose}>
                            Batal
                        </SecondaryButton>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                        >
                            {form.processing ? 'Memproses...' : 'Konfirmasi Pembayaran & Terbitkan Kuitansi'}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
}


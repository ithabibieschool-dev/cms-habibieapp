import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { FeeTariffItem, SchoolClass } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import React, { FormEventHandler } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    tariffs: FeeTariffItem[];
    classes: SchoolClass[];
}

const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(val || 0);
};

export default function BillingBulkModal({ show, onClose, tariffs, classes }: Props) {
    const form = useForm({
        fee_tariff_id: (tariffs[0]?.id || '') as string | number,
        period: new Date().toISOString().slice(0, 7),
        invoice_date: new Date().toISOString().slice(0, 10),
        due_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        title: '',
        amount: '' as string | number,
        learning_type: 'semua',
        school_class_id: '' as string | number,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('billing.generate-bulk'), {
            onSuccess: () => {
                onClose();
            },
        });
    };

    const selectedTariff = tariffs.find((t) => t.id === Number(form.data.fee_tariff_id));

    return (
        <Modal show={show} onClose={onClose} maxWidth="xl">
            <div className="flex flex-col overflow-hidden bg-white">
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <h3 className="text-base font-bold text-gray-900">
                        Generate Tagihan SPP Massal
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 text-xl font-bold"
                    >
                        &times;
                    </button>
                </div>

                <div className="bg-amber-50 p-4 border-b border-amber-100 text-xs text-amber-800 leading-relaxed">
                    Fitur ini akan menerbitkan invoice otomatis untuk semua siswa aktif sesuai kriteria. Siswa yang memiliki <strong>Tarif Khusus</strong> akan otomatis menggunakan nominal khusus mereka, sedangkan siswa lainnya akan menggunakan <strong>Acuan Nominal</strong> pos tarif. Duplikasi tagihan dicegah otomatis.
                </div>

                <form onSubmit={submit} className="p-6 space-y-4">
                    {/* Pos Tarif */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700">
                            Pilih Pos Tarif Tagihan <span className="text-rose-500">*</span>
                        </label>
                        {tariffs.length > 0 ? (
                            <select
                                required
                                value={form.data.fee_tariff_id}
                                onChange={(e) => form.setData('fee_tariff_id', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                {tariffs.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.name} &bull; Acuan: {formatCurrency(t.amount || 0)} {t.cash_account ? `[🏦 ${t.cash_account.name}]` : ''} ({t.learning_type})
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <div className="mt-1.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                                <span>Belum ada pos tarif biaya yang aktif.</span>
                            </div>
                        )}
                        {selectedTariff && (
                            <div className="mt-2.5 rounded-xl bg-slate-50 p-3 text-xs border border-slate-200/80 space-y-1.5">
                                <div className="flex justify-between items-center text-slate-700">
                                    <span>Acuan Nominal Default:</span>
                                    <span className="font-bold text-slate-900">{formatCurrency(selectedTariff.amount || 0)}</span>
                                </div>
                                {selectedTariff.cash_account && (
                                    <div className="flex justify-between items-center text-slate-700">
                                        <span>Rekening Kas Masuk:</span>
                                        <span className="font-semibold text-emerald-700">🏦 {selectedTariff.cash_account.name}</span>
                                    </div>
                                )}
                                {selectedTariff.student_tariffs && selectedTariff.student_tariffs.length > 0 && (
                                    <div className="flex justify-between items-center text-amber-800 pt-1.5 border-t border-slate-200/60">
                                        <span>Tarif Khusus Siswa:</span>
                                        <span className="font-semibold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-[11px]">
                                            ⭐ {selectedTariff.student_tariffs.length} siswa akan otomatis ditagihkan tarif khusus
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Periode */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Periode Bulan/Tahun <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="month"
                                required
                                value={form.data.period}
                                onChange={(e) => form.setData('period', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        {/* Jalur Belajar */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Target Jalur Belajar
                            </label>
                            <select
                                value={form.data.learning_type}
                                onChange={(e) => form.setData('learning_type', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="semua">Semua Siswa</option>
                                <option value="reguler">Hanya Siswa Reguler</option>
                                <option value="homeschooling">Hanya Siswa Homeschooling</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Tanggal Tagihan */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Tanggal Terbit
                            </label>
                            <input
                                type="date"
                                required
                                value={form.data.invoice_date}
                                onChange={(e) => form.setData('invoice_date', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        {/* Jatuh Tempo */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Batas Jatuh Tempo
                            </label>
                            <input
                                type="date"
                                required
                                value={form.data.due_date}
                                onChange={(e) => form.setData('due_date', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                        <SecondaryButton onClick={onClose}>
                            Batal
                        </SecondaryButton>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {form.processing ? 'Men-generate...' : 'Jalankan Generate Massal'}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
}


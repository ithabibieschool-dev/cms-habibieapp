import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { StudentInvoiceItem, StudentPaymentItem } from '@/types';
import { router } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import {
    getInstallmentTermLabel,
    GroupedStudentInvoiceItem,
    isInstallmentInvoice,
    isMonthlyInvoice,
} from './billingHelpers';

interface Props {
    show: boolean;
    onClose: () => void;
    invoice: GroupedStudentInvoiceItem | StudentInvoiceItem | null;
    onPay: (invoice: StudentInvoiceItem) => void;
    onDelete: (invoice: StudentInvoiceItem) => void;
    onPrintReceipt: (payment: StudentPaymentItem) => void;
}

const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(val || 0);
};

export default function BillingDetailModal({
    show,
    onClose,
    invoice,
    onPay,
    onDelete,
    onPrintReceipt,
}: Props) {
    const [installmentData, setInstallmentData] = useState<{
        installments: StudentInvoiceItem[];
        total_amount: number;
        paid_amount: number;
        remaining_amount: number;
        installment_count: number;
        installment_paid_count: number;
        group_type?: 'installment' | 'monthly';
        is_monthly_group?: boolean;
    } | null>(null);
    const [isLoadingInstallments, setIsLoadingInstallments] = useState(false);

    // Fetch sibling installments/monthly series from backend
    useEffect(() => {
        if (!show || !invoice) {
            setInstallmentData(null);
            return;
        }

        const grouped = invoice as GroupedStudentInvoiceItem;
        const isGroup = Boolean(grouped.is_installment_group || grouped.is_monthly_group);
        const isSeriesCandidate = isInstallmentInvoice(invoice) || isMonthlyInvoice(invoice);

        if (isSeriesCandidate) {
            setIsLoadingInstallments(true);
            fetch(route('billing.installments', invoice.id))
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (data && data.installments && data.installments.length > 0) {
                        setInstallmentData({
                            installments: data.installments,
                            total_amount: data.total_amount,
                            paid_amount: data.paid_amount,
                            remaining_amount: data.remaining_amount,
                            installment_count: data.installment_count,
                            installment_paid_count: data.installment_paid_count,
                            group_type: data.group_type,
                            is_monthly_group: Boolean(data.is_monthly_group),
                        });
                    } else if (isGroup && grouped.installments?.length) {
                        setInstallmentData({
                            installments: grouped.installments || [],
                            total_amount: grouped.total_amount,
                            paid_amount: grouped.paid_amount,
                            remaining_amount: grouped.remaining_amount,
                            installment_count: grouped.installment_count || grouped.installments?.length || 1,
                            installment_paid_count: grouped.installment_paid_count || 0,
                            group_type: grouped.group_type,
                            is_monthly_group: Boolean(grouped.is_monthly_group),
                        });
                    }
                })
                .catch(() => {
                    if (isGroup && grouped.installments?.length) {
                        setInstallmentData({
                            installments: grouped.installments || [],
                            total_amount: grouped.total_amount,
                            paid_amount: grouped.paid_amount,
                            remaining_amount: grouped.remaining_amount,
                            installment_count: grouped.installment_count || grouped.installments?.length || 1,
                            installment_paid_count: grouped.installment_paid_count || 0,
                            group_type: grouped.group_type,
                            is_monthly_group: Boolean(grouped.is_monthly_group),
                        });
                    }
                })
                .finally(() => {
                    setIsLoadingInstallments(false);
                });
        } else {
            setInstallmentData(null);
        }
    }, [show, invoice?.id]);

    if (!invoice) return null;

    const groupedInv = invoice as GroupedStudentInvoiceItem;
    const isMonthlyGroup = Boolean(installmentData?.is_monthly_group ?? groupedInv.is_monthly_group);
    const isGroup = Boolean(
        groupedInv.is_installment_group ||
        isMonthlyGroup ||
        (installmentData && installmentData.installments.length > 1)
    );

    const activeInstallments = installmentData?.installments || (invoice as GroupedStudentInvoiceItem).installments || [invoice];
    const totalAmount = isGroup ? (installmentData?.total_amount ?? invoice.total_amount) : invoice.total_amount;
    const paidAmount = isGroup ? (installmentData?.paid_amount ?? invoice.paid_amount) : invoice.paid_amount;
    const remainingAmount = isGroup ? (installmentData?.remaining_amount ?? invoice.remaining_amount) : invoice.remaining_amount;

    const isOverdue =
        remainingAmount > 0 &&
        activeInstallments.some(
            (it) => it.status !== 'lunas' && it.status !== 'batal' && new Date(it.due_date) < new Date(new Date().toDateString())
        );

    // Cari termin aktif yang perlu dibayar
    const activeUnpaidInstallment = activeInstallments.find((it) => it.status !== 'lunas') || activeInstallments[0] || invoice;

    const handleSendWhatsAppReminder = (targetInvoice?: StudentInvoiceItem) => {
        const inv = targetInvoice || activeUnpaidInstallment || invoice;
        if (
            confirm(
                `Kirimkan pengingat WhatsApp tagihan ${inv.invoice_number} (${inv.title}) ke nomor orang tua/wali?`
            )
        ) {
            router.post(
                route('whatsapp-gateway.invoices.remind', inv.id),
                {},
                { preserveScroll: true }
            );
        }
    };

    const handleDeleteInvoice = () => {
        if (confirm('Yakin ingin menghapus tagihan ini? Tindakan ini tidak dapat dibatalkan.')) {
            onDelete(activeUnpaidInstallment || invoice);
        }
    };

    // Seluruh pembayaran yang terkait
    const allPayments: StudentPaymentItem[] = [];
    activeInstallments.forEach((it) => {
        if (Array.isArray(it.payments)) {
            it.payments.forEach((p) => {
                allPayments.push({
                    ...p,
                    student: p.student || it.student || invoice.student,
                    student_invoice: p.student_invoice || it,
                });
            });
        }
    });
    allPayments.sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime());

    return (
        <Modal show={show} onClose={onClose} maxWidth={isGroup ? '3xl' : '2xl'}>
            <div className="flex flex-col max-h-[90vh] overflow-hidden bg-white">
                {/* Header Modal */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/80">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            {isGroup ? (
                                <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                        isMonthlyGroup
                                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                                            : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                    }`}
                                >
                                    <span>{isMonthlyGroup ? '🗓️' : '⚡'}</span>
                                    <span>
                                        {isMonthlyGroup
                                            ? `Tagihan Bulanan (${activeInstallments.length} Bulan)`
                                            : `Paket Cicilan (${activeInstallments.length} Termin)`}
                                    </span>
                                </span>
                            ) : (
                                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-200 text-slate-800">
                                    {invoice.invoice_number}
                                </span>
                            )}
                            <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                    remainingAmount <= 0
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : isOverdue
                                        ? 'bg-rose-100 text-rose-800 animate-pulse'
                                        : paidAmount > 0
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-slate-200 text-slate-700'
                                }`}
                            >
                                {remainingAmount <= 0
                                    ? `Lunas Penuh (${activeInstallments.length}/${activeInstallments.length})`
                                    : isOverdue
                                    ? 'Lewat Jatuh Tempo'
                                    : paidAmount > 0
                                    ? `Cicilan Berjalan (${activeInstallments.filter((it) => it.status === 'lunas').length}/${activeInstallments.length} Lunas)`
                                    : 'Belum Bayar'}
                            </span>
                        </div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                            {isGroup
                                ? (invoice as GroupedStudentInvoiceItem).base_title || invoice.title
                                : invoice.title}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-xl font-bold p-1 rounded-lg hover:bg-slate-200"
                    >
                        &times;
                    </button>
                </div>

                {/* Body (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
                    {/* 1. Siswa & Kelas Info */}
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    Informasi Siswa
                                </span>
                                <h3 className="text-sm font-bold text-slate-900">
                                    {invoice.student?.name}
                                </h3>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                    NIS: <strong className="font-mono text-slate-700">{invoice.student?.nis || '-'}</strong> &bull; Rombel: <strong className="text-slate-700">{invoice.student?.current_class?.name || 'Tanpa Kelas'}</strong> &bull; Jalur: <span className="capitalize font-semibold text-indigo-700">{invoice.student?.learning_type || 'Reguler'}</span>
                                </p>
                            </div>
                            <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl text-xl shadow-xs">
                                🎓
                            </span>
                        </div>
                    </div>

                    {/* 2. Ringkasan Finansial Tagihan */}
                    <div className="grid grid-cols-3 gap-3 rounded-2xl bg-indigo-50/50 p-4 border border-indigo-100">
                        <div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">
                                {isGroup ? 'Total Komitmen Cicilan' : 'Total Tagihan'}
                            </span>
                            <span className="text-sm sm:text-base font-black font-mono text-slate-900 block mt-0.5">
                                {formatCurrency(totalAmount)}
                            </span>
                            <span className="text-[10px] text-slate-500 mt-0.5 block">
                                {isGroup ? `${activeInstallments.length} Tahapan Termin` : `Terbit: ${invoice.invoice_date}`}
                            </span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide block">
                                Sudah Terbayar
                            </span>
                            <span className="text-sm sm:text-base font-black font-mono text-emerald-700 block mt-0.5">
                                {formatCurrency(paidAmount)}
                            </span>
                            <span className="text-[10px] text-emerald-600 mt-0.5 block font-semibold">
                                {isGroup
                                    ? `${activeInstallments.filter((it) => it.status === 'lunas').length} dari ${activeInstallments.length} termin lunas`
                                    : `${allPayments.length}x pembayaran`}
                            </span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wide block">
                                Sisa Piutang
                            </span>
                            <span className={`text-sm sm:text-base font-black font-mono block mt-0.5 ${
                                remainingAmount > 0 ? 'text-amber-800' : 'text-slate-400'
                            }`}>
                                {formatCurrency(remainingAmount)}
                            </span>
                            <span className="text-[10px] text-slate-500 mt-0.5 block">
                                {isGroup ? (
                                    <>
                                        Termin aktif: <strong className={isOverdue ? 'text-rose-600' : 'text-slate-700'}>{activeUnpaidInstallment.due_date}</strong>
                                    </>
                                ) : (
                                    <>
                                        Tempo: <strong className={isOverdue ? 'text-rose-600' : 'text-slate-700'}>{invoice.due_date}</strong>
                                    </>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* 3. Progress Bar Pelunasan */}
                    <div>
                        <div className="flex justify-between items-center text-[11px] mb-1">
                            <span className="text-slate-600 font-medium">Progres Pelunasan Kewajiban:</span>
                            <span className="font-bold text-indigo-700 font-mono">
                                {totalAmount > 0
                                    ? Math.round((paidAmount / totalAmount) * 100)
                                    : 0}%
                            </span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-300 rounded-full ${
                                    remainingAmount <= 0
                                        ? 'bg-emerald-500'
                                        : 'bg-indigo-600'
                                }`}
                                style={{
                                    width: `${totalAmount > 0 ? Math.min(100, (paidAmount / totalAmount) * 100) : 0}%`,
                                }}
                            />
                        </div>
                    </div>

                    {/* 4. TABEL RINCIAN SELURUH TERMIN CICILAN (JIKA BERUPA PAKET CICILAN) */}
                    {isGroup && (
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                                        <span>📅</span>
                                        <span>
                                            {isMonthlyGroup
                                                ? `Rincian Tagihan Bulanan (${activeInstallments.length} Periode)`
                                                : `Jadwal & Rincian Termin Cicilan (${activeInstallments.length} Termin)`}
                                        </span>
                                    </h4>
                                    <p className="text-[11px] text-slate-500">
                                        {isMonthlyGroup
                                            ? 'Daftar tagihan bulanan siswa beserta status pelunasan, tanggal jatuh tempo, dan keterangan.'
                                            : 'Tahapan angsuran biaya yang disepakati bersama wali murid.'}
                                    </p>
                                </div>
                                {isLoadingInstallments && (
                                    <span className="text-[10px] text-indigo-600 font-medium animate-pulse">
                                        Memuat data lengkap...
                                    </span>
                                )}
                            </div>

                            <div className="overflow-hidden rounded-xl border border-slate-200">
                                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                                    <thead className="bg-slate-100/80 font-bold uppercase tracking-wider text-[10px] text-slate-600">
                                        <tr>
                                            <th className="px-3 py-2.5">Termin / Keterangan</th>
                                            <th className="px-3 py-2.5">Jatuh Tempo</th>
                                            <th className="px-3 py-2.5 text-right">Tagihan</th>
                                            <th className="px-3 py-2.5 text-right">Terbayar</th>
                                            <th className="px-3 py-2.5 text-center">Status</th>
                                            <th className="px-3 py-2.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white text-[11px]">
                                        {activeInstallments.map((term, tIdx) => {
                                            const termLabel = isMonthlyGroup
                                                ? (term.period ? `Periode ${term.period}` : term.title)
                                                : getInstallmentTermLabel(term.title, tIdx + 1);
                                            const termOverdue =
                                                term.status !== 'lunas' &&
                                                term.status !== 'batal' &&
                                                new Date(term.due_date) < new Date(new Date().toDateString());

                                            return (
                                                <tr
                                                    key={term.id}
                                                    className={`transition ${
                                                        term.status === 'lunas'
                                                            ? 'bg-emerald-50/20'
                                                            : termOverdue
                                                            ? 'bg-rose-50/40'
                                                            : 'hover:bg-slate-50/60'
                                                    }`}
                                                >
                                                    <td className="px-3 py-3">
                                                        <div className="font-bold text-slate-900">
                                                            {termLabel}
                                                        </div>
                                                        <div className="font-mono text-[10px] text-slate-400">
                                                            {term.invoice_number}
                                                        </div>
                                                        {term.notes && (
                                                            <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                                                                {term.notes}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-3">
                                                        <div className={`font-mono font-medium ${termOverdue ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>
                                                            {term.due_date}
                                                        </div>
                                                        {termOverdue && (
                                                            <span className="text-[9px] text-rose-600 font-semibold uppercase">
                                                                Lewat Tempo
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-3 text-right font-mono font-semibold text-slate-800">
                                                        {formatCurrency(term.total_amount)}
                                                    </td>
                                                    <td className="px-3 py-3 text-right font-mono text-emerald-600 font-semibold">
                                                        {formatCurrency(term.paid_amount)}
                                                    </td>
                                                    <td className="px-3 py-3 text-center">
                                                        <span
                                                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                                term.status === 'lunas'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : termOverdue
                                                                    ? 'bg-rose-100 text-rose-800'
                                                                    : term.paid_amount > 0
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : 'bg-slate-100 text-slate-700'
                                                            }`}
                                                        >
                                                            {term.status === 'lunas'
                                                                ? 'Lunas'
                                                                : termOverdue
                                                                ? 'Jatuh Tempo'
                                                                : term.paid_amount > 0
                                                                ? 'Sebagian'
                                                                : 'Belum Bayar'}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-3 text-right">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            {term.status === 'lunas' && term.payments && term.payments.length > 0 ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        const latestPay = term.payments![0];
                                                                        onPrintReceipt({
                                                                            ...latestPay,
                                                                            student: latestPay.student || invoice.student,
                                                                            student_invoice: latestPay.student_invoice || term,
                                                                        });
                                                                    }}
                                                                    className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold transition flex items-center gap-1 shadow-2xs"
                                                                    title="Cetak Kuitansi Pembayaran Termin Ini"
                                                                >
                                                                    <span>🖨️</span>
                                                                    <span>Kuitansi</span>
                                                                </button>
                                                            ) : (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleSendWhatsAppReminder(term)}
                                                                        className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-semibold transition"
                                                                        title="Kirim pengingat WhatsApp khusus termin ini"
                                                                    >
                                                                        💬 WA
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => onPay(term)}
                                                                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold transition shadow-xs"
                                                                        title="Catat kas masuk pembayaran termin ini"
                                                                    >
                                                                        💳 Bayar
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {invoice.notes && (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 text-[11px]">
                            <strong className="text-slate-800">Catatan Tagihan:</strong> {invoice.notes}
                        </div>
                    )}

                    {/* 5. Riwayat Kuitansi & Pembayaran Masuk */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                                <span>🧾</span>
                                <span>Riwayat Pembayaran Kas Masuk ({allPayments.length}x)</span>
                            </h4>
                            <span className="text-[10px] text-slate-400 font-mono">
                                Bukti Kuitansi Sah
                            </span>
                        </div>

                        {allPayments.length === 0 ? (
                            <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
                                Belum ada catatan transaksi pembayaran yang masuk.
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                                {allPayments.map((pay, pIdx) => (
                                    <div
                                        key={pay.id}
                                        className="p-3 bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-2xs flex items-center justify-between gap-3"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700">
                                                    Pembayaran #{allPayments.length - pIdx}
                                                </span>
                                                <span className="font-mono font-bold text-slate-900">
                                                    {pay.payment_number}
                                                </span>
                                                {pay.student_invoice?.title && (
                                                    <span className="text-[10px] text-slate-500 font-sans">
                                                        ({pay.student_invoice.title})
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[10px] text-slate-500 mt-0.5">
                                                {pay.payment_date} &bull; Metode: <strong className="uppercase">{pay.payment_method.replace('_', ' ')}</strong> &bull; Petugas: {pay.recorded_by_user?.name || 'Kasir TU'}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-bold text-emerald-700 text-xs">
                                                {formatCurrency(pay.amount)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const completePayment: StudentPaymentItem = {
                                                        ...pay,
                                                        student: pay.student || invoice.student,
                                                        student_invoice: pay.student_invoice || invoice,
                                                    };
                                                    onPrintReceipt(completePayment);
                                                }}
                                                className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold transition flex items-center gap-1 shadow-2xs"
                                                title="Cetak Kuitansi"
                                            >
                                                <span>🖨️</span>
                                                <span>Kuitansi</span>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Modal & Action Buttons */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                        {remainingAmount > 0 && (
                            <button
                                type="button"
                                onClick={() => handleSendWhatsAppReminder()}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 font-semibold text-xs hover:bg-emerald-100 transition shadow-2xs"
                                title="Kirim Pengingat WhatsApp ke Orang Tua"
                            >
                                <span>💬</span>
                                <span>Kirim Pengingat WA</span>
                            </button>
                        )}

                        {(!invoice.payments || invoice.payments.length === 0) && remainingAmount === totalAmount && (
                            <button
                                type="button"
                                onClick={handleDeleteInvoice}
                                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 font-semibold text-xs transition"
                                title="Hapus Tagihan ini"
                            >
                                <span>🗑️</span>
                                <span>Hapus</span>
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <SecondaryButton onClick={onClose} className="rounded-xl text-xs py-2">
                            Tutup
                        </SecondaryButton>

                        {remainingAmount > 0 && (
                            <button
                                type="button"
                                onClick={() => onPay(activeUnpaidInstallment || invoice)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 shadow-sm transition"
                            >
                                <span>💳</span>
                                <span>{isGroup ? 'Bayar Termin Aktif' : 'Bayar Tagihan'}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    );
}

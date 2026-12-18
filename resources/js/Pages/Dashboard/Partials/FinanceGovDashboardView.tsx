import { Link } from '@inertiajs/react';
import React from 'react';

export interface FinanceGovStats {
    academic_year: string;
    summary: {
        total_cash_balance: number;
        cash_in_month: number;
        cash_out_month: number;
        net_month: number;
        unpaid_invoices_total: number;
        unpaid_invoices_count: number;
        unpaid_loans_total: number;
        unpaid_loans_count: number;
    };
    cash_accounts: Array<{
        id: number;
        name: string;
        type: string;
        bank_name?: string | null;
        account_number?: string | null;
        current_balance: number;
        receivable_balance: number;
        payable_balance: number;
    }>;
    recent_transactions: Array<{
        id: number;
        transaction_number: string;
        transaction_date: string;
        type: 'in' | 'out';
        source_type: string;
        amount: number;
        description?: string | null;
        cash_account_name: string;
        category_name: string;
    }>;
    unpaid_loans: Array<{
        id: number;
        loan_number: string;
        loan_date: string;
        remaining_amount: number;
        status: string;
        creditor_name: string;
        debtor_name: string;
        category_name: string;
    }>;
    recent_invoices: Array<{
        id: number;
        invoice_number: string;
        student_name: string;
        title: string;
        total_amount: number;
        paid_amount: number;
        remaining_amount: number;
        due_date?: string | null;
        status: string;
    }>;
}

interface Props {
    user: { name: string };
    stats: FinanceGovStats;
    formatCurrency: (amount: number) => string;
}

export default function FinanceGovDashboardView({ user, stats, formatCurrency }: Props) {
    const { summary, cash_accounts, recent_transactions, unpaid_loans, recent_invoices } = stats;

    return (
        <div className="space-y-8">
            {/* Header Ringkas */}
            <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 p-6 text-white shadow-sm">
                <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                            <span>Tata Kelola Keuangan</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-bold tracking-tight">
                            Selamat datang, {user.name}
                        </h1>
                        <p className="mt-1 text-sm text-emerald-100">
                            Pantau likuiditas kas &amp; bank, arus kas bulanan, talangan antar akun, serta tagihan siswa pada tahun ajaran{' '}
                            <span className="font-semibold text-white">{stats.academic_year}</span>.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={route('cash-book.index')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
                        >
                            <span>Buku Kas &amp; Transfer</span>
                        </Link>
                        <Link
                            href={route('billing.index')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
                        >
                            <span>Tagihan &amp; Pembayaran</span>
                        </Link>
                        <Link
                            href={route('financial-reports.index')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
                        >
                            <span>Laporan Keuangan</span>
                        </Link>
                        <Link
                            href={route('finance.settings.index')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
                        >
                            <span>Pengaturan Keuangan</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* 1. KPI CARDS */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Total Likuiditas Kas
                    </span>
                    <div className="mt-2 text-2xl font-extrabold text-slate-900">
                        {formatCurrency(summary.total_cash_balance)}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        Saldo gabungan {cash_accounts.length} rekening kas &amp; bank aktif
                    </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                        Arus Kas Bulan Ini
                    </span>
                    <div className="mt-2 text-lg font-extrabold text-emerald-700">
                        + {formatCurrency(summary.cash_in_month)}
                    </div>
                    <div className="text-sm font-bold text-rose-600">
                        - {formatCurrency(summary.cash_out_month)}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        Neto:{' '}
                        <strong className={summary.net_month >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                            {summary.net_month >= 0 ? '+' : ''}
                            {formatCurrency(summary.net_month)}
                        </strong>
                    </p>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                        Tagihan Siswa Belum Lunas
                    </span>
                    <div className="mt-2 text-2xl font-extrabold text-rose-700">
                        {formatCurrency(summary.unpaid_invoices_total)}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        Dari {summary.unpaid_invoices_count} tagihan aktif
                    </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                        Talangan Antar Akun
                    </span>
                    <div className="mt-2 text-2xl font-extrabold text-amber-700">
                        {formatCurrency(summary.unpaid_loans_total)}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        {summary.unpaid_loans_count} catatan hutang–piutang belum lunas
                    </p>
                </div>
            </section>

            {/* 2. REKENING KAS & BANK AKTIF */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            Rekening Kas &amp; Bank Aktif ({cash_accounts.length})
                        </h2>
                        <p className="text-xs text-slate-500">
                            Pantau saldo riil serta posisi piutang/hutang talangan masing-masing akun.
                        </p>
                    </div>
                    <Link
                        href={route('cash-book.index')}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                    >
                        Buka Buku Kas &rarr;
                    </Link>
                </div>

                {cash_accounts.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                        Belum ada rekening kas aktif.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {cash_accounts.map((acc) => (
                            <Link
                                key={acc.id}
                                href={route('cash-book.index', { cash_account_id: acc.id })}
                                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/30 flex flex-col justify-between gap-3"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-slate-900">{acc.name}</span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                    acc.type === 'tunai'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-blue-100 text-blue-800'
                                                }`}
                                            >
                                                {acc.type.toUpperCase()}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                            {acc.bank_name ? `${acc.bank_name} • ${acc.account_number || '-'}` : 'Kas Tunai'}
                                        </p>
                                    </div>
                                </div>
                                <div className="border-t border-slate-200/70 pt-2 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] text-slate-500">Saldo Riil</span>
                                        <span className="text-sm font-extrabold text-slate-900">
                                            {formatCurrency(acc.current_balance)}
                                        </span>
                                    </div>
                                    {(acc.receivable_balance > 0 || acc.payable_balance > 0) && (
                                        <div className="flex flex-wrap justify-end gap-1.5">
                                            {acc.receivable_balance > 0 && (
                                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                                    Piutang: {formatCurrency(acc.receivable_balance)}
                                                </span>
                                            )}
                                            {acc.payable_balance > 0 && (
                                                <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                                                    Hutang: {formatCurrency(acc.payable_balance)}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* 3. MUTASI KAS TERBARU + TALANGAN & TAGIHAN */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Mutasi Kas Terbaru */}
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                        <h3 className="text-sm font-bold text-slate-900">Mutasi Buku Kas Terbaru</h3>
                        <Link
                            href={route('cash-book.index')}
                            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                        >
                            Lihat semua &rarr;
                        </Link>
                    </div>
                    {recent_transactions.length === 0 ? (
                        <div className="px-5 py-8 text-center text-xs text-slate-400">
                            Belum ada transaksi kas tercatat.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {recent_transactions.map((tx) => {
                                const isTransfer = tx.source_type === 'account_transfer';
                                const isIncome = tx.type === 'in';
                                return (
                                    <div key={tx.id} className="px-5 py-3 flex items-start justify-between gap-3 hover:bg-slate-50/60">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span
                                                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                                        isTransfer
                                                            ? 'bg-amber-100 text-amber-800'
                                                            : isIncome
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : 'bg-rose-100 text-rose-800'
                                                    }`}
                                                >
                                                    {isTransfer ? 'TRANSFER' : isIncome ? 'KAS MASUK' : 'KAS KELUAR'}
                                                </span>
                                                <span className="font-mono text-[11px] font-semibold text-slate-700">
                                                    {tx.transaction_number}
                                                </span>
                                                <span className="text-[11px] text-slate-400">&bull; {tx.transaction_date}</span>
                                            </div>
                                            <div className="mt-1 text-xs font-semibold text-slate-800 truncate">
                                                {tx.category_name} ({tx.cash_account_name})
                                            </div>
                                            {tx.description && (
                                                <p className="text-[11px] text-slate-500 line-clamp-1">{tx.description}</p>
                                            )}
                                        </div>
                                        <div
                                            className={`shrink-0 text-xs font-extrabold ${
                                                isTransfer
                                                    ? 'text-amber-700'
                                                    : isIncome
                                                    ? 'text-emerald-600'
                                                    : 'text-rose-600'
                                            }`}
                                        >
                                            {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Talangan & Tagihan */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Talangan Belum Lunas */}
                    <div className="rounded-2xl border border-amber-200 bg-white shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50/70 px-5 py-3">
                            <h3 className="text-sm font-bold text-slate-900">Talangan Antar Akun</h3>
                            <Link
                                href={route('cash-book.index')}
                                className="text-xs font-semibold text-amber-800 hover:text-amber-950"
                            >
                                Kelola &rarr;
                            </Link>
                        </div>
                        {unpaid_loans.length === 0 ? (
                            <div className="px-5 py-6 text-center text-xs text-slate-400">
                                Tidak ada talangan antar akun yang belum lunas.
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {unpaid_loans.map((loan) => (
                                    <div key={loan.id} className="px-5 py-3 flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="text-xs font-bold text-slate-900 font-mono">
                                                {loan.loan_number}{' '}
                                                <span className="font-sans font-semibold text-slate-600">
                                                    • {loan.category_name}
                                                </span>
                                            </div>
                                            <div className="text-[11px] text-slate-500 truncate">
                                                {loan.debtor_name} &rarr; {loan.creditor_name}
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <div className="text-xs font-extrabold text-amber-700">
                                                {formatCurrency(loan.remaining_amount)}
                                            </div>
                                            <div className="text-[10px] text-slate-400">{loan.loan_date}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Tagihan Siswa Belum Lunas */}
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
                            <h3 className="text-sm font-bold text-slate-900">Tagihan Siswa Jatuh Tempo</h3>
                            <Link
                                href={route('billing.index')}
                                className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                            >
                                Kelola &rarr;
                            </Link>
                        </div>
                        {recent_invoices.length === 0 ? (
                            <div className="px-5 py-6 text-center text-xs text-slate-400">
                                Tidak ada tagihan siswa yang belum lunas.
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {recent_invoices.map((inv) => (
                                    <div key={inv.id} className="px-5 py-3 flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="text-xs font-bold text-slate-900 truncate">
                                                {inv.student_name}
                                            </div>
                                            <div className="text-[11px] text-slate-500 truncate">
                                                {inv.title} &bull; <span className="font-mono">{inv.invoice_number}</span>
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <div className="text-xs font-extrabold text-rose-700">
                                                {formatCurrency(inv.remaining_amount)}
                                            </div>
                                            <div className="text-[10px] text-slate-400">
                                                JT: {inv.due_date || '-'}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 4. SHORTCUT PENGATURAN & OPERASIONAL KEUANGAN */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        Shortcut Pengaturan &amp; Tata Kelola Keuangan
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Akses cepat konfigurasi rekening bank, komponen biaya masuk, buku kas, dan pelaporan.
                    </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            title: 'Buku Kas & Transfer Akun',
                            desc: 'Catat kas masuk/keluar, transfer antar akun, dan pelunasan talangan.',
                            href: route('cash-book.index'),
                            accent: 'border-emerald-200 hover:border-emerald-400 bg-emerald-50/30',
                        },
                        {
                            title: 'Tagihan & Pembayaran Siswa',
                            desc: 'Kelola SPP, cicilan, daftar ulang, dan kwitansi pembayaran siswa.',
                            href: route('billing.index'),
                            accent: 'border-cyan-200 hover:border-cyan-400 bg-cyan-50/30',
                        },
                        {
                            title: 'Komponen Biaya Masuk',
                            desc: 'Konfigurasi rincian uang pangkal, pendaftaran, dan syarat masuk.',
                            href: route('admission-fee-components.index'),
                            accent: 'border-amber-200 hover:border-amber-400 bg-amber-50/30',
                        },
                        {
                            title: 'Rekening Bank & Pengaturan',
                            desc: 'Kelola daftar akun kas/bank, pos beban, dan pengaturan keuangan.',
                            href: route('finance.settings.index'),
                            accent: 'border-slate-200 hover:border-slate-400 bg-slate-50/50',
                        },
                    ].map((item) => (
                        <Link
                            key={item.title}
                            href={item.href}
                            className={`group rounded-xl border p-3.5 transition flex flex-col justify-between space-y-2 ${item.accent}`}
                        >
                            <div>
                                <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                                    {item.title}
                                </div>
                                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                            </div>
                            <div className="text-[11px] font-bold text-emerald-700 group-hover:translate-x-0.5 transition-transform">
                                Buka Menu &rarr;
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}

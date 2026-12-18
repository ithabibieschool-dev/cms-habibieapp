import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    CashAccountItem,
    CashAccountType,
    ExpenseCategoryItem,
    ExpenseCategoryType,
    FinanceSettings,
    IncomeCategoryItem,
    IncomeCategoryType,
    PageProps,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEvent, Suspense, lazy, useMemo, useState } from 'react';

const FinanceSettingsModals = lazy(() => import('./Partials/FinanceSettingsModals'));

interface AdmissionComponentRow {
    id: number;
    code: string;
    name: string;
    fee_type: 'entrance_fee' | 'spp_bulanan' | 'general';
    default_amount: number;
    billing_cycle: 'sekali_bayar' | 'bulanan' | 'semester' | 'tahunan';
    billing_day?: number | null;
    due_day?: number | null;
    auto_generate?: boolean;
    installment_eligible: boolean;
    income_category_id?: number | null;
    cash_account_id?: number | null;
    description?: string | null;
    is_active: boolean;
    sort_order: number;
    income_category?: { id: number; code: string; name: string } | null;
    cash_account?: { id: number; name: string; bank_name?: string | null } | null;
}

interface Props extends PageProps {
    settings: Record<string, any>;
    accounts: CashAccountItem[];
    categories: ExpenseCategoryItem[];
    incomeCategories?: IncomeCategoryItem[];
    admissionComponents?: AdmissionComponentRow[];
    meta: {
        active_academic_year: string;
        active_students_count: number;
        total_cash_balance: number;
        active_accounts_count: number;
        active_categories_count: number;
        active_income_categories_count?: number;
    };
}

export default function FinanceSettingsIndex({
    settings,
    accounts = [],
    categories = [],
    incomeCategories = [],
    admissionComponents = [],
    meta,
}: Props) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    // Tab state: 'accounts' | 'categories' | 'income_categories' | 'admission_components' | 'general'
    const queryTab =
        typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('tab')
            : null;
    const [activeTab, setActiveTab] = useState<'accounts' | 'categories' | 'income_categories' | 'admission_components' | 'general'>(
        (queryTab === 'accounts' || queryTab === 'categories' || queryTab === 'income_categories' || queryTab === 'admission_components' || queryTab === 'general')
            ? queryTab
            : 'accounts'
    );

    // Filter/search in tabs
    const [accountSearch, setAccountSearch] = useState('');
    const [categorySearch, setCategorySearch] = useState('');
    const [categoryTypeFilter, setCategoryTypeFilter] = useState('');

    // Modal state: Akun Kas & Bank
    const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState<CashAccountItem | null>(null);
    const [deletingAccount, setDeletingAccount] = useState<CashAccountItem | null>(null);

    // Modal state: Pos Kategori Pengeluaran
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<ExpenseCategoryItem | null>(null);
    const [deletingCategory, setDeletingCategory] = useState<ExpenseCategoryItem | null>(null);

    // Modal state: Pos Kategori Pemasukan & Rekening Penampung
    const [isIncomeCategoryModalOpen, setIsIncomeCategoryModalOpen] = useState(false);
    const [editingIncomeCategory, setEditingIncomeCategory] = useState<IncomeCategoryItem | null>(null);
    const [deletingIncomeCategory, setDeletingIncomeCategory] = useState<IncomeCategoryItem | null>(null);
    const [incomeCategorySearch, setIncomeCategorySearch] = useState('');
    const [incomeCategoryTypeFilter, setIncomeCategoryTypeFilter] = useState('');

    // Modal state: Komponen Biaya Masuk
    const [isAdmissionModalOpen, setIsAdmissionModalOpen] = useState(false);
    const [editingAdmissionComp, setEditingAdmissionComp] = useState<AdmissionComponentRow | null>(null);
    const [deletingAdmissionComp, setDeletingAdmissionComp] = useState<AdmissionComponentRow | null>(null);
    const admissionCompForm = useForm({
        code: '',
        name: '',
        fee_type: 'entrance_fee' as 'entrance_fee' | 'spp_bulanan' | 'general',
        default_amount: '' as string | number,
        billing_cycle: 'sekali_bayar' as 'sekali_bayar' | 'bulanan' | 'semester' | 'tahunan',
        billing_day: 1 as string | number,
        due_day: 10 as string | number,
        auto_generate: false,
        installment_eligible: true,
        income_category_id: '' as string | number,
        cash_account_id: '' as string | number,
        description: '',
        is_active: true,
        sort_order: 0,
    });

    const openAddAdmissionCompModal = () => {
        setEditingAdmissionComp(null);
        admissionCompForm.setData({
            code: '',
            name: '',
            fee_type: 'entrance_fee',
            default_amount: '',
            billing_cycle: 'sekali_bayar',
            billing_day: 1,
            due_day: 10,
            auto_generate: false,
            installment_eligible: true,
            income_category_id: incomeCategories[0]?.id || '',
            cash_account_id: accounts[0]?.id || '',
            description: '',
            is_active: true,
            sort_order: admissionComponents.length + 1,
        });
        setIsAdmissionModalOpen(true);
    };

    const openEditAdmissionCompModal = (comp: AdmissionComponentRow) => {
        setEditingAdmissionComp(comp);
        admissionCompForm.setData({
            code: comp.code,
            name: comp.name,
            fee_type: comp.fee_type,
            default_amount: comp.default_amount,
            billing_cycle: comp.billing_cycle,
            billing_day: comp.billing_day ?? 1,
            due_day: comp.due_day ?? 10,
            auto_generate: Boolean(comp.auto_generate),
            installment_eligible: Boolean(comp.installment_eligible),
            income_category_id: comp.income_category_id || '',
            cash_account_id: comp.cash_account_id || '',
            description: comp.description || '',
            is_active: Boolean(comp.is_active),
            sort_order: comp.sort_order || 0,
        });
        setIsAdmissionModalOpen(true);
    };

    const handleSaveAdmissionComp = (e: FormEvent) => {
        e.preventDefault();
        if (editingAdmissionComp) {
            admissionCompForm.put(route('admission-fee-components.update', editingAdmissionComp.id), {
                preserveScroll: true,
                onSuccess: () => setIsAdmissionModalOpen(false),
            });
        } else {
            admissionCompForm.post(route('admission-fee-components.store'), {
                preserveScroll: true,
                onSuccess: () => setIsAdmissionModalOpen(false),
            });
        }
    };

    const handleDeleteAdmissionComp = () => {
        if (!deletingAdmissionComp) return;
        router.delete(route('admission-fee-components.destroy', deletingAdmissionComp.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingAdmissionComp(null),
        });
    };

    // Form: Parameter Keuangan Umum
    const generalForm = useForm<FinanceSettings>({
        finance_due_date_day: Number(settings.finance_due_date_day ?? 10),
        finance_invoice_prefix: String(settings.finance_invoice_prefix ?? 'INV/{YEAR}{MONTH}/'),
        finance_receipt_prefix: String(settings.finance_receipt_prefix ?? 'KWT/{YEAR}{MONTH}/'),
        finance_treasurer_name: String(settings.finance_treasurer_name ?? 'Siti Rahmawati, S.E.'),
        finance_treasurer_nip: String(settings.finance_treasurer_nip ?? '198504122010012003'),
        finance_payment_instructions: String(
            settings.finance_payment_instructions ??
                "Pembayaran dapat ditransfer via rekening resmi:\n- Bank Mandiri: 137-00-1928374-1 a.n. SMK Karakter Bangsa\n- Bank BSI: 712-345-6789 a.n. SMK Karakter Bangsa\nCantumkan nomor invoice atau NIS siswa pada berita transfer."
        ),
        finance_receipt_footer: String(
            settings.finance_receipt_footer ??
                'Kuitansi ini adalah bukti pembayaran yang sah dan dicetak secara digital oleh sistem.'
        ),
        finance_bos_per_student_year: Number(settings.finance_bos_per_student_year ?? 1100000),
        finance_target_collection_rate: Number(settings.finance_target_collection_rate ?? 95),
    });

    // Form: Tambah / Edit Akun Kas & Bank
    const accountForm = useForm({
        name: '',
        type: 'bank' as CashAccountType,
        bank_name: '',
        account_number: '',
        account_holder: '',
        initial_balance: '' as string | number,
        fund_pocket: 'operasional_umum' as 'spp' | 'uang_pangkal' | 'uang_tahunan' | 'operasional_umum',
        entity_scope: 'yayasan' as 'yayasan' | 'unit_pendukung',
        notes: '',
        is_active: true,
    });

    // Form: Tambah / Edit Pos Beban Pengeluaran
    const categoryForm = useForm({
        code: '',
        name: '',
        type: 'operasional' as ExpenseCategoryType,
        default_cash_account_id: '' as string | number,
        description: '',
        is_active: true,
    });

    // Form: Tambah / Edit Pos Pemasukan & Rekening Penampung
    const incomeCategoryForm = useForm({
        code: '',
        name: '',
        type: 'spp_siswa' as IncomeCategoryType,
        default_cash_account_id: '' as string | number,
        description: '',
        is_active: true,
    });

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(val);
    };

    // Live preview formatting nomor invoice & kuitansi
    const previewNumbers = useMemo(() => {
        const now = new Date();
        const year = String(now.getFullYear());
        const month = String(now.getMonth() + 1).padStart(2, '0');

        let inv = generalForm.data.finance_invoice_prefix
            .replace('{YEAR}', year)
            .replace('{MONTH}', month)
            .replace('{Y}', year)
            .replace('{M}', month);
        if (!inv.endsWith('/') && !inv.endsWith('-')) inv += '-';
        const sampleInvoice = `${inv}1042-9A1B`;

        let kwt = generalForm.data.finance_receipt_prefix
            .replace('{YEAR}', year)
            .replace('{MONTH}', month)
            .replace('{Y}', year)
            .replace('{M}', month);
        if (!kwt.endsWith('/') && !kwt.endsWith('-')) kwt += '-';
        const sampleReceipt = `${kwt}7E4C`;

        return { sampleInvoice, sampleReceipt };
    }, [generalForm.data.finance_invoice_prefix, generalForm.data.finance_receipt_prefix]);

    // Handle submit parameter umum
    const handleGeneralSubmit = (e: FormEvent) => {
        e.preventDefault();
        generalForm.put(route('finance.settings.update'), {
            preserveScroll: true,
        });
    };

    // Modal Akun Kas Handlers
    const openAddAccountModal = () => {
        setEditingAccount(null);
        accountForm.setData({
            name: '',
            type: 'bank',
            bank_name: '',
            account_number: '',
            account_holder: '',
            initial_balance: '',
            fund_pocket: 'operasional_umum',
            entity_scope: 'yayasan',
            notes: '',
            is_active: true,
        });
        setIsAccountModalOpen(true);
    };

    const openEditAccountModal = (acc: CashAccountItem) => {
        setEditingAccount(acc);
        accountForm.setData({
            name: acc.name,
            type: acc.type,
            bank_name: acc.bank_name || '',
            account_number: acc.account_number || '',
            account_holder: acc.account_holder || '',
            initial_balance: acc.initial_balance,
            fund_pocket: acc.fund_pocket || 'operasional_umum',
            entity_scope: acc.entity_scope || 'yayasan',
            notes: acc.notes || '',
            is_active: acc.is_active,
        });
        setIsAccountModalOpen(true);
    };

    const handleSaveAccount = (e: FormEvent) => {
        e.preventDefault();
        if (editingAccount) {
            accountForm.put(route('cash-book.accounts.update', editingAccount.id), {
                onSuccess: () => {
                    setIsAccountModalOpen(false);
                    accountForm.reset();
                },
            });
        } else {
            accountForm.post(route('cash-book.accounts.store'), {
                onSuccess: () => {
                    setIsAccountModalOpen(false);
                    accountForm.reset();
                },
            });
        }
    };

    const handleDeleteAccount = () => {
        if (!deletingAccount) return;
        router.delete(route('cash-book.accounts.destroy', deletingAccount.id), {
            onSuccess: () => setDeletingAccount(null),
        });
    };

    // Modal Pos Kategori Handlers
    const openAddCategoryModal = () => {
        setEditingCategory(null);
        categoryForm.setData({
            code: '',
            name: '',
            type: 'operasional',
            default_cash_account_id: accounts[0]?.id || '',
            description: '',
            is_active: true,
        });
        setIsCategoryModalOpen(true);
    };

    const openEditCategoryModal = (cat: ExpenseCategoryItem) => {
        setEditingCategory(cat);
        categoryForm.setData({
            code: cat.code,
            name: cat.name,
            type: cat.type,
            default_cash_account_id: cat.default_cash_account_id || '',
            description: cat.description || '',
            is_active: cat.is_active,
        });
        setIsCategoryModalOpen(true);
    };

    const handleSaveCategory = (e: FormEvent) => {
        e.preventDefault();
        if (editingCategory) {
            categoryForm.put(route('cash-book.categories.update', editingCategory.id), {
                onSuccess: () => {
                    setIsCategoryModalOpen(false);
                    categoryForm.reset();
                },
            });
        } else {
            categoryForm.post(route('cash-book.categories.store'), {
                onSuccess: () => {
                    setIsCategoryModalOpen(false);
                    categoryForm.reset();
                },
            });
        }
    };

    const handleDeleteCategory = () => {
        if (!deletingCategory) return;
        router.delete(route('cash-book.categories.destroy', deletingCategory.id), {
            onSuccess: () => setDeletingCategory(null),
        });
    };

    // Modal Pos Pemasukan Handlers
    const openAddIncomeCategoryModal = () => {
        setEditingIncomeCategory(null);
        incomeCategoryForm.setData({
            code: '',
            name: '',
            type: 'spp_siswa',
            default_cash_account_id: accounts[0]?.id || '',
            description: '',
            is_active: true,
        });
        setIsIncomeCategoryModalOpen(true);
    };

    const openEditIncomeCategoryModal = (cat: IncomeCategoryItem) => {
        setEditingIncomeCategory(cat);
        incomeCategoryForm.setData({
            code: cat.code,
            name: cat.name,
            type: cat.type,
            default_cash_account_id: cat.default_cash_account_id || '',
            description: cat.description || '',
            is_active: cat.is_active,
        });
        setIsIncomeCategoryModalOpen(true);
    };

    const handleSaveIncomeCategory = (e: FormEvent) => {
        e.preventDefault();
        if (editingIncomeCategory) {
            incomeCategoryForm.put(route('cash-book.income-categories.update', editingIncomeCategory.id), {
                onSuccess: () => {
                    setIsIncomeCategoryModalOpen(false);
                    incomeCategoryForm.reset();
                },
            });
        } else {
            incomeCategoryForm.post(route('cash-book.income-categories.store'), {
                onSuccess: () => {
                    setIsIncomeCategoryModalOpen(false);
                    incomeCategoryForm.reset();
                },
            });
        }
    };

    const handleDeleteIncomeCategory = () => {
        if (!deletingIncomeCategory) return;
        router.delete(route('cash-book.income-categories.destroy', deletingIncomeCategory.id), {
            onSuccess: () => setDeletingIncomeCategory(null),
        });
    };

    // Filter data
    const filteredAccounts = useMemo(() => {
        if (!accountSearch.trim()) return accounts;
        const q = accountSearch.toLowerCase();
        return accounts.filter(
            (a) =>
                a.name.toLowerCase().includes(q) ||
                (a.bank_name && a.bank_name.toLowerCase().includes(q)) ||
                (a.account_number && a.account_number.toLowerCase().includes(q))
        );
    }, [accounts, accountSearch]);

    const filteredCategories = useMemo(() => {
        return categories.filter((c) => {
            const matchesSearch =
                !categorySearch.trim() ||
                c.code.toLowerCase().includes(categorySearch.toLowerCase()) ||
                c.name.toLowerCase().includes(categorySearch.toLowerCase());
            const matchesType = !categoryTypeFilter || c.type === categoryTypeFilter;
            return matchesSearch && matchesType;
        });
    }, [categories, categorySearch, categoryTypeFilter]);

    const filteredIncomeCategories = useMemo(() => {
        return (incomeCategories || []).filter((c) => {
            const matchesSearch =
                !incomeCategorySearch.trim() ||
                c.code.toLowerCase().includes(incomeCategorySearch.toLowerCase()) ||
                c.name.toLowerCase().includes(incomeCategorySearch.toLowerCase());
            const matchesType = !incomeCategoryTypeFilter || c.type === incomeCategoryTypeFilter;
            return matchesSearch && matchesType;
        });
    }, [incomeCategories, incomeCategorySearch, incomeCategoryTypeFilter]);

    return (
        <AuthenticatedLayout>
            <Head title="Pusat Manajemen & Pengaturan Keuangan" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'}>
                {/* 1. HEADER BANNER */}
                <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-xl sm:flex-row sm:items-center sm:justify-between border border-slate-800">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded-full bg-indigo-500/30 px-3 py-1 text-xs font-semibold tracking-wider text-indigo-300 backdrop-blur-sm border border-indigo-400/20">
                                PUSAT MANAJEMEN KEUANGAN
                            </span>
                            <span className="text-slate-400 text-xs">•</span>
                            <span className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-white/80">
                                TA: {meta.active_academic_year}
                            </span>
                        </div>
                        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            Manajemen &amp; Pengaturan Keuangan
                        </h1>
                        <p className="mt-1 text-sm text-slate-300">
                            Kelola rekening kas/bank, pemetaan pos pengeluaran sumber dana, dan parameter operasional penagihan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={route('cash-book.index')}
                            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 border border-white/10"
                        >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            <span>Buka Buku Kas Umum</span>
                        </Link>
                        <Link
                            href={route('financial-reports.index')}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-indigo-500"
                        >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            <span>Laporan Keuangan</span>
                        </Link>
                    </div>
                </div>

                {/* 2. STATS OVERVIEW CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Total Likuiditas Kas &amp; Bank
                        </span>
                        <div className="mt-1 text-2xl font-bold text-slate-900">
                            {formatCurrency(meta.total_cash_balance)}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Dari {meta.active_accounts_count} rekening kas aktif
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Rekening Kas &amp; Bank
                        </span>
                        <div className="mt-1 text-2xl font-bold text-indigo-600">
                            {accounts.length} Akun
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            {meta.active_accounts_count} aktif, {accounts.length - meta.active_accounts_count} nonaktif
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Pos Beban Pengeluaran
                        </span>
                        <div className="mt-1 text-2xl font-bold text-rose-600">
                            {categories.length} Pos
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            {categories.filter((c) => c.default_cash_account_id).length} terhubung bank sumber
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Pos Penerimaan Kas
                        </span>
                        <div className="mt-1 text-2xl font-bold text-emerald-600">
                            {incomeCategories.length} Pos
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            {incomeCategories.filter((c) => c.default_cash_account_id).length} terhubung rekening penampung
                        </p>
                    </div>
                </div>

                {/* 3. TABS NAVIGATION */}
                <div className="border-b border-slate-200 bg-white px-4 rounded-2xl shadow-xs">
                    <nav className="flex space-x-2 sm:space-x-6 overflow-x-auto" aria-label="Tabs">
                        <button
                            type="button"
                            onClick={() => setActiveTab('accounts')}
                            className={`py-4 px-2 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                                activeTab === 'accounts'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                            </svg>
                            <span>Akun Kas &amp; Bank ({accounts.length})</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('categories')}
                            className={`py-4 px-2 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                                activeTab === 'categories'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <span>Pos Pengeluaran ({categories.length})</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('income_categories')}
                            className={`py-4 px-2 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                                activeTab === 'income_categories'
                                    ? 'border-emerald-600 text-emerald-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                        >
                            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Pos Pemasukan &amp; Rekening Penampung ({incomeCategories.length})</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('admission_components')}
                            className={`py-4 px-2 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                                activeTab === 'admission_components'
                                    ? 'border-cyan-600 text-cyan-700'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                        >
                            <span>Komponen Biaya Masuk ({admissionComponents.length})</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('general')}
                            className={`py-4 px-2 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                                activeTab === 'general'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>Parameter Penagihan &amp; Dokumen</span>
                        </button>
                    </nav>
                </div>

                {/* ============================================================== */}
                {/* TAB 1: MANAJEMEN AKUN KAS & REKENING BANK                      */}
                {/* ============================================================== */}
                {activeTab === 'accounts' && (
                    <div className="space-y-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Daftar Rekening Bank &amp; Kas Tunai Sekolah
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Rekening ini digunakan sebagai penampung penerimaan dan sumber mutasi pengeluaran kas.
                                </p>
                            </div>
                            <div className="flex items-center gap-2.5 w-full sm:w-auto">
                                <input
                                    type="text"
                                    value={accountSearch}
                                    onChange={(e) => setAccountSearch(e.target.value)}
                                    placeholder="Cari nama bank / no rek..."
                                    className="text-xs rounded-xl border-slate-300 py-2 px-3 w-full sm:w-60 focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                <button
                                    type="button"
                                    onClick={openAddAccountModal}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition shadow-xs shrink-0 cursor-pointer"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                    </svg>
                                    <span>+ Tambah Akun</span>
                                </button>
                            </div>
                        </div>

                        {/* TABEL AKUN KAS */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-slate-600">
                                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                                        <tr>
                                            <th className="py-3 px-4 font-semibold">Nama Akun &amp; Tipe</th>
                                            <th className="py-3 px-4 font-semibold">Detail Rekening Bank</th>
                                            <th className="py-3 px-4 font-semibold text-right">Saldo Awal (Rp)</th>
                                            <th className="py-3 px-4 font-semibold text-right">Saldo Riil Berjalan (Rp)</th>
                                            <th className="py-3 px-4 font-semibold text-center">Status</th>
                                            <th className="py-3 px-4 font-semibold text-center">Transaksi</th>
                                            <th className="py-3 px-4 font-semibold text-center">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredAccounts.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="py-12 text-center text-slate-400">
                                                    Tidak ada data akun kas yang cocok.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredAccounts.map((acc) => (
                                                <tr key={acc.id} className="hover:bg-slate-50/70 transition">
                                                    <td className="py-3.5 px-4">
                                                        <div className="font-bold text-slate-900 text-sm">
                                                            {acc.name}
                                                        </div>
                                                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                            acc.type === 'tunai'
                                                                ? 'bg-amber-100 text-amber-800'
                                                                : acc.type === 'bank'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-purple-100 text-purple-800'
                                                        }`}>
                                                            {acc.type.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        <div className="font-semibold text-slate-800">
                                                            {acc.bank_name ? acc.bank_name : 'Kas Tunai Langsung'}
                                                        </div>
                                                        {acc.account_number && (
                                                            <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                                                                {acc.account_number}
                                                            </div>
                                                        )}
                                                        {acc.account_holder && (
                                                            <div className="text-[10px] text-slate-400">
                                                                a.n. {acc.account_holder}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-right text-slate-500 font-mono">
                                                        {formatCurrency(acc.initial_balance)}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-right">
                                                        <span className="font-bold text-sm text-slate-900 font-mono">
                                                            {formatCurrency(acc.current_balance)}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                                            acc.is_active
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}>
                                                            {acc.is_active ? 'AKTIF' : 'NONAKTIF'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <span className="font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg text-xs">
                                                            {acc.transactions_count ?? 0}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <div className="flex items-center justify-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditAccountModal(acc)}
                                                                className="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition cursor-pointer"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setDeletingAccount(acc)}
                                                                className="px-2 py-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                                title="Hapus / Nonaktifkan"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* TAB 2: MANAJEMEN POS KATEGORI PENGELUARAN                      */}
                {/* ============================================================== */}
                {activeTab === 'categories' && (
                    <div className="space-y-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Daftar Pos Kategori Beban &amp; Pemetaan Bank Sumber
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Setiap pos pengeluaran dapat dihubungkan ke satu rekening kas/bank sumber agar otomatis terdeteksi saat input transaksi.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                                <select
                                    value={categoryTypeFilter}
                                    onChange={(e) => setCategoryTypeFilter(e.target.value)}
                                    className="text-xs rounded-xl border-slate-300 py-2 px-3 focus:border-indigo-500"
                                >
                                    <option value="">Semua Tipe Beban</option>
                                    <option value="operasional">Operasional Rutin</option>
                                    <option value="modal_aset">Belanja Aset/Sarana</option>
                                    <option value="gaji_honor">Gaji &amp; Honor</option>
                                    <option value="kegiatan_siswa">Kegiatan Siswa</option>
                                    <option value="lain_lain">Lain-lain</option>
                                </select>
                                <input
                                    type="text"
                                    value={categorySearch}
                                    onChange={(e) => setCategorySearch(e.target.value)}
                                    placeholder="Cari kode / nama pos..."
                                    className="text-xs rounded-xl border-slate-300 py-2 px-3 w-full sm:w-48 focus:border-indigo-500"
                                />
                                <button
                                    type="button"
                                    onClick={openAddCategoryModal}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition shadow-xs shrink-0 cursor-pointer"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                    </svg>
                                    <span>+ Tambah Pos Beban</span>
                                </button>
                            </div>
                        </div>

                        {/* TABEL POS PENGELUARAN */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-slate-600">
                                    <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                                        <tr>
                                            <th className="py-3 px-4 font-semibold">Kode Pos</th>
                                            <th className="py-3 px-4 font-semibold">Nama Pos Beban</th>
                                            <th className="py-3 px-4 font-semibold">Tipe Beban</th>
                                            <th className="py-3 px-4 font-semibold">Rekening Kas / Bank Sumber Terhubung</th>
                                            <th className="py-3 px-4 font-semibold text-center">Status</th>
                                            <th className="py-3 px-4 font-semibold text-center">Transaksi</th>
                                            <th className="py-3 px-4 font-semibold text-center">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredCategories.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="py-12 text-center text-slate-400">
                                                    Tidak ada data pos beban pengeluaran yang cocok.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredCategories.map((cat) => (
                                                <tr key={cat.id} className="hover:bg-slate-50/70 transition">
                                                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                                                        {cat.code}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        <div className="font-bold text-slate-800 text-sm">
                                                            {cat.name}
                                                        </div>
                                                        {cat.description && (
                                                            <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                                                                {cat.description}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                                                            {cat.type}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        {cat.default_cash_account ? (
                                                            <div className="flex items-center gap-2 bg-emerald-50/80 border border-emerald-200/80 rounded-xl px-3 py-1.5 w-fit">
                                                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                                                <div>
                                                                    <div className="font-bold text-emerald-900 text-xs">
                                                                        {cat.default_cash_account.name}
                                                                    </div>
                                                                    <div className="text-[10px] text-emerald-700">
                                                                        {cat.default_cash_account.bank_name ? `${cat.default_cash_account.bank_name} • ` : ''}
                                                                        {cat.default_cash_account.account_number || 'Kas Tunai'}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200">
                                                                <svg className="w-3.5 h-3.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                                </svg>
                                                                <span>Belum Dihubungkan</span>
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                                            cat.is_active
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}>
                                                            {cat.is_active ? 'AKTIF' : 'NONAKTIF'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center font-semibold text-slate-700">
                                                        {cat.transactions_count ?? 0}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <div className="flex items-center justify-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditCategoryModal(cat)}
                                                                className="px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition cursor-pointer"
                                                            >
                                                                Edit &amp; Atur Bank
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setDeletingCategory(cat)}
                                                                className="px-2 py-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                                title="Hapus / Nonaktifkan"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* TAB 3: MANAJEMEN POS PEMASUKAN & REKENING PENAMPUNG            */}
                {/* ============================================================== */}
                {activeTab === 'income_categories' && (
                    <div className="space-y-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Daftar Pos Pemasukan &amp; Rekening Penampung
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Atur rekening penampung default (misal: Rekening SPP, Rekening BOS, Kasir) untuk mendeteksi tujuan kas secara otomatis saat transaksi masuk dicatat.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={openAddIncomeCategoryModal}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition shadow-xs cursor-pointer shrink-0"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                <span>Tambah Pos Pemasukan Baru</span>
                            </button>
                        </div>

                        {/* Filter Bar */}
                        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
                            <div className="w-full sm:w-80 relative">
                                <input
                                    type="text"
                                    value={incomeCategorySearch}
                                    onChange={(e) => setIncomeCategorySearch(e.target.value)}
                                    placeholder="Cari nama pos atau kode (e.g. INC-SPP, BOS)..."
                                    className="w-full text-xs rounded-xl border-slate-300 pl-9 pr-3 py-2 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <select
                                    value={incomeCategoryTypeFilter}
                                    onChange={(e) => setIncomeCategoryTypeFilter(e.target.value)}
                                    className="text-xs rounded-xl border-slate-300 py-2 px-3 focus:border-emerald-500 focus:ring-emerald-500 w-full sm:w-auto"
                                >
                                    <option value="">Semua Jenis Penerimaan</option>
                                    <option value="spp_siswa">SPP &amp; Biaya Pendidikan</option>
                                    <option value="bos">Dana BOS (Bantuan Operasional)</option>
                                    <option value="hibah_donasi">Hibah, Donasi &amp; Yayasan</option>
                                    <option value="unit_usaha">Unit Usaha &amp; Koperasi</option>
                                    <option value="ppdb">Biaya Formulir PPDB</option>
                                    <option value="lain_lain">Penerimaan Lain-lain</option>
                                </select>
                            </div>
                        </div>

                        {/* Tabel Pos Pemasukan */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-slate-600">
                                    <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-100">
                                        <tr>
                                            <th className="py-3 px-4 font-semibold">Kode Pos</th>
                                            <th className="py-3 px-4 font-semibold">Nama Pos Penerimaan</th>
                                            <th className="py-3 px-4 font-semibold">Jenis Sumber</th>
                                            <th className="py-3 px-4 font-semibold">Rekening Kas / Bank Penampung Terhubung</th>
                                            <th className="py-3 px-4 font-semibold text-center">Status</th>
                                            <th className="py-3 px-4 font-semibold text-center">Transaksi</th>
                                            <th className="py-3 px-4 font-semibold text-center">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredIncomeCategories.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="py-12 text-center text-slate-400">
                                                    Tidak ada data pos kategori pemasukan yang cocok.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredIncomeCategories.map((cat) => (
                                                <tr key={cat.id} className="hover:bg-slate-50/70 transition">
                                                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                                                        {cat.code}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        <div className="font-bold text-slate-800 text-sm">
                                                            {cat.name}
                                                        </div>
                                                        {cat.description && (
                                                            <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                                                                {cat.description}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                                                            cat.type === 'spp_siswa'
                                                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                                : cat.type === 'bos'
                                                                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                                                : cat.type === 'hibah_donasi'
                                                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                                : cat.type === 'unit_usaha'
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                : 'bg-slate-100 text-slate-700'
                                                        }`}>
                                                            {cat.type === 'spp_siswa'
                                                                ? 'SPP & Tagihan Siswa'
                                                                : cat.type === 'bos'
                                                                ? 'Dana BOS'
                                                                : cat.type === 'hibah_donasi'
                                                                ? 'Hibah & Donasi'
                                                                : cat.type === 'unit_usaha'
                                                                ? 'Unit Usaha'
                                                                : cat.type === 'ppdb'
                                                                ? 'Pendaftaran PPDB'
                                                                : 'Lain-lain'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        {cat.default_cash_account ? (
                                                            <div className="flex items-center gap-2 bg-emerald-50/80 border border-emerald-200/80 rounded-xl px-3 py-1.5 w-fit">
                                                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                                                <div>
                                                                    <div className="font-bold text-emerald-900 text-xs">
                                                                        {cat.default_cash_account.name}
                                                                    </div>
                                                                    <div className="text-[10px] text-emerald-700">
                                                                        {cat.default_cash_account.bank_name ? `${cat.default_cash_account.bank_name} • ` : ''}
                                                                        {cat.default_cash_account.account_number || 'Kas Tunai'}
                                                                        {cat.default_cash_account.account_holder ? ` a/n ${cat.default_cash_account.account_holder}` : ''}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200">
                                                                <svg className="w-3.5 h-3.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                                </svg>
                                                                <span>Belum Dihubungkan</span>
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                                            cat.is_active
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}>
                                                            {cat.is_active ? 'AKTIF' : 'NONAKTIF'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center font-semibold text-slate-700">
                                                        {cat.transactions_count ?? 0}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <div className="flex items-center justify-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditIncomeCategoryModal(cat)}
                                                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition cursor-pointer"
                                                            >
                                                                Edit &amp; Atur Bank
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setDeletingIncomeCategory(cat)}
                                                                className="px-2 py-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                                title="Hapus / Nonaktifkan"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* TAB 4: PARAMETER PENAGIHAN & DOKUMEN RESMI                     */}
                {/* ============================================================== */}
                {activeTab === 'general' && (
                    <form onSubmit={handleGeneralSubmit} className="space-y-6">
                        {/* CARD 1: Penagihan & Template Penomoran */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                            <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Penomoran Dokumen &amp; Tanggal Jatuh Tempo
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Format penomoran invoice, kuitansi otomatis, dan tanggal jatuh tempo tagihan bulanan.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                {/* Due date day */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        Jatuh Tempo Bulanan Default
                                    </label>
                                    <div className="mt-1 flex items-center rounded-xl border border-slate-300 px-3 py-2 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500">
                                        <span className="text-sm font-medium text-slate-400 mr-2">Tanggal</span>
                                        <input
                                            type="number"
                                            min={1}
                                            max={28}
                                            value={generalForm.data.finance_due_date_day}
                                            onChange={(e) => generalForm.setData('finance_due_date_day', parseInt(e.target.value) || 10)}
                                            className="w-full border-none p-0 text-sm font-bold text-slate-900 focus:ring-0"
                                        />
                                        <span className="text-xs text-slate-400">tiap bulan</span>
                                    </div>
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        Batas tanggal jatuh tempo penerbitan SPP masal (antara 1 - 28).
                                    </p>
                                    {generalForm.errors.finance_due_date_day && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_due_date_day}</p>
                                    )}
                                </div>

                                {/* Invoice Prefix */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        Awalan Nomor Invoice (Tagihan)
                                    </label>
                                    <input
                                        type="text"
                                        value={generalForm.data.finance_invoice_prefix}
                                        onChange={(e) => generalForm.setData('finance_invoice_prefix', e.target.value)}
                                        placeholder="INV/{YEAR}{MONTH}/"
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-sm font-mono shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        Token: <code className="text-emerald-600 font-semibold">{"{YEAR}"}</code>, <code className="text-emerald-600 font-semibold">{"{MONTH}"}</code>
                                    </p>
                                    {generalForm.errors.finance_invoice_prefix && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_invoice_prefix}</p>
                                    )}
                                </div>

                                {/* Receipt Prefix */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        Awalan Nomor Kuitansi (Bukti Bayar)
                                    </label>
                                    <input
                                        type="text"
                                        value={generalForm.data.finance_receipt_prefix}
                                        onChange={(e) => generalForm.setData('finance_receipt_prefix', e.target.value)}
                                        placeholder="KWT/{YEAR}{MONTH}/"
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-sm font-mono shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        Token: <code className="text-emerald-600 font-semibold">{"{YEAR}"}</code>, <code className="text-emerald-600 font-semibold">{"{MONTH}"}</code>
                                    </p>
                                    {generalForm.errors.finance_receipt_prefix && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_receipt_prefix}</p>
                                    )}
                                </div>
                            </div>

                            {/* Live Preview Bar */}
                            <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                                <span className="text-xs font-semibold text-emerald-800">
                                    Simulasi Format Nomor Dokumen Otomatis:
                                </span>
                                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-xs">
                                        <span className="text-slate-500">Contoh No. Invoice Siswa:</span>
                                        <span className="font-mono font-bold text-slate-900">{previewNumbers.sampleInvoice}</span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-xs">
                                        <span className="text-slate-500">Contoh No. Kuitansi:</span>
                                        <span className="font-mono font-bold text-emerald-600">{previewNumbers.sampleReceipt}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CARD 2: Pejabat Bendahara & Instruksi Pembayaran */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                            <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Pejabat Bendahara &amp; Legalitas Dokumen
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Identitas penandatangan invoice/kuitansi cetak dan instruksi transfer pembayaran siswa.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {/* Treasurer Name */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        Nama Lengkap Bendahara Sekolah
                                    </label>
                                    <input
                                        type="text"
                                        value={generalForm.data.finance_treasurer_name}
                                        onChange={(e) => generalForm.setData('finance_treasurer_name', e.target.value)}
                                        placeholder="Contoh: Siti Rahmawati, S.E."
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-sm shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                    {generalForm.errors.finance_treasurer_name && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_treasurer_name}</p>
                                    )}
                                </div>

                                {/* Treasurer NIP */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        NIP / NUPTK / NIK Bendahara
                                    </label>
                                    <input
                                        type="text"
                                        value={generalForm.data.finance_treasurer_nip ?? ''}
                                        onChange={(e) => generalForm.setData('finance_treasurer_nip', e.target.value)}
                                        placeholder="Contoh: 198504122010012003"
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-sm shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                    {generalForm.errors.finance_treasurer_nip && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_treasurer_nip}</p>
                                    )}
                                </div>

                                {/* Payment Instructions */}
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        Panduan &amp; Rekening Pembayaran Resmi
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={generalForm.data.finance_payment_instructions ?? ''}
                                        onChange={(e) => generalForm.setData('finance_payment_instructions', e.target.value)}
                                        placeholder="Tuliskan nomor rekening bank, nama penerima, dan catatan verifikasi transfer..."
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-sm shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        Instruksi ini tercetak pada lembar invoice tagihan siswa dan ditampilkan pada portal wali murid.
                                    </p>
                                    {generalForm.errors.finance_payment_instructions && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_payment_instructions}</p>
                                    )}
                                </div>

                                {/* Receipt Footer Note */}
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        Catatan Kaki Kuitansi (Footer Notes)
                                    </label>
                                    <input
                                        type="text"
                                        value={generalForm.data.finance_receipt_footer ?? ''}
                                        onChange={(e) => generalForm.setData('finance_receipt_footer', e.target.value)}
                                        placeholder="Kuitansi ini adalah bukti pembayaran yang sah yang dicetak secara digital oleh sistem."
                                        className="mt-1 block w-full rounded-xl border-slate-300 text-sm shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                    {generalForm.errors.finance_receipt_footer && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_receipt_footer}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* CARD 3: Parameter Proyeksi Keuangan & Kolektibilitas */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                            <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Parameter Proyeksi Pendapatan (Forecasting)
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Dasar kalkulasi estimasi penerimaan dana BOS dan target kolektibilitas penagihan SPP.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                {/* BOS per student */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        Alokasi Dana BOS per Siswa / Tahun
                                    </label>
                                    <div className="mt-1 flex items-center rounded-xl border border-slate-300 px-3 py-2 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500">
                                        <span className="text-sm font-medium text-slate-400 mr-2">Rp</span>
                                        <input
                                            type="number"
                                            min={0}
                                            step={50000}
                                            value={generalForm.data.finance_bos_per_student_year}
                                            onChange={(e) => generalForm.setData('finance_bos_per_student_year', parseFloat(e.target.value) || 0)}
                                            className="w-full border-none p-0 text-sm font-bold text-slate-900 focus:ring-0"
                                        />
                                    </div>
                                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                                        <span>Estimasi total {meta.active_students_count} siswa aktif:</span>
                                        <span className="font-semibold text-emerald-600">
                                            {formatCurrency(meta.active_students_count * (generalForm.data.finance_bos_per_student_year || 0))} / tahun
                                        </span>
                                    </div>
                                    {generalForm.errors.finance_bos_per_student_year && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_bos_per_student_year}</p>
                                    )}
                                </div>

                                {/* Target Collection Rate */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                        Target Kolektibilitas SPP (Skenario Realistis)
                                    </label>
                                    <div className="mt-1 flex items-center rounded-xl border border-slate-300 px-3 py-2 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500">
                                        <input
                                            type="number"
                                            min={1}
                                            max={100}
                                            value={generalForm.data.finance_target_collection_rate}
                                            onChange={(e) => generalForm.setData('finance_target_collection_rate', parseInt(e.target.value) || 95)}
                                            className="w-full border-none p-0 text-sm font-bold text-slate-900 focus:ring-0"
                                        />
                                        <span className="text-sm font-bold text-slate-400 ml-2">%</span>
                                    </div>
                                    <p className="mt-1 text-[11px] text-slate-500">
                                        Digunakan sebagai persentase penagihan pada model Skenario Realistis proyeksi pendapatan.
                                    </p>
                                    {generalForm.errors.finance_target_collection_rate && (
                                        <p className="mt-1 text-xs text-red-500">{generalForm.errors.finance_target_collection_rate}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Save Bar */}
                        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                            <div>
                                {generalForm.recentlySuccessful && (
                                    <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Pengaturan berhasil disimpan!
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    type="submit"
                                    disabled={generalForm.processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                                >
                                    {generalForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan Penagihan'}
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {/* ============================================================== */}
                {/* TAB: KOMPONEN BIAYA MASUK                                      */}
                {/* ============================================================== */}
                {activeTab === 'admission_components' && (
                    <div className="space-y-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Master Komponen Biaya Masuk (PPDB / Trial Class)
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Komponen biaya standar yang ditawarkan kepada calon siswa baru (Uang Pangkal, SPP, Formulir, Seragam/Modul).
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={openAddAdmissionCompModal}
                                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer shrink-0"
                            >
                                + Tambah Komponen Biaya
                            </button>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                                        <tr>
                                            <th className="p-3">Kode &amp; Nama Komponen</th>
                                            <th className="p-3">Jenis &amp; Siklus</th>
                                            <th className="p-3 text-right">Nominal Default</th>
                                            <th className="p-3">Rekening &amp; Pos Masuk</th>
                                            <th className="p-3 text-center">Status</th>
                                            <th className="p-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {admissionComponents.map((comp) => (
                                            <tr key={comp.id} className="hover:bg-slate-50/70">
                                                <td className="p-3">
                                                    <div className="font-bold text-slate-900">{comp.name}</div>
                                                    <div className="text-[11px] font-mono text-slate-400">{comp.code}</div>
                                                </td>
                                                <td className="p-3">
                                                    <span className="font-semibold text-slate-700 capitalize">{comp.fee_type.replace('_', ' ')}</span>
                                                    <div className="text-[11px] text-slate-500 capitalize">
                                                        {comp.billing_cycle.replace('_', ' ')} {comp.installment_eligible ? '• Bisa Cicilan' : ''}
                                                    </div>
                                                    {comp.billing_cycle === 'bulanan' && (
                                                        <div className="text-[10px] text-indigo-600 font-semibold mt-0.5">
                                                            {comp.auto_generate ? 'Otomatis' : 'Manual'} &bull; Tagih tgl {comp.billing_day || 1}, Tempo tgl {comp.due_day || 10}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right font-bold text-slate-900">
                                                    {formatCurrency(comp.default_amount)}
                                                </td>
                                                <td className="p-3 text-[11px] text-slate-600">
                                                    <div>{comp.cash_account?.name || '-'}</div>
                                                    <div className="text-slate-400">{comp.income_category?.name || '-'}</div>
                                                </td>
                                                <td className="p-3 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => router.patch(route('admission-fee-components.toggle', comp.id), {}, { preserveScroll: true })}
                                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                                            comp.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                                                        }`}
                                                    >
                                                        {comp.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </button>
                                                </td>
                                                <td className="p-3 text-right space-x-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditAdmissionCompModal(comp)}
                                                        className="font-bold text-indigo-600 hover:underline cursor-pointer"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingAdmissionComp(comp)}
                                                        className="font-bold text-rose-600 hover:underline cursor-pointer"
                                                    >
                                                        Hapus
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {admissionComponents.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="p-8 text-center text-slate-400">
                                                    Belum ada komponen biaya masuk terdaftar.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {(isAdmissionModalOpen ||
                    deletingAdmissionComp ||
                    isAccountModalOpen ||
                    isCategoryModalOpen ||
                    deletingAccount ||
                    deletingCategory ||
                    isIncomeCategoryModalOpen ||
                    deletingIncomeCategory) && (
                    <Suspense fallback={null}>
                        <FinanceSettingsModals
                            accounts={accounts}
                            incomeCategories={incomeCategories}
                            formatCurrency={formatCurrency}
                            isAdmissionModalOpen={isAdmissionModalOpen}
                            setIsAdmissionModalOpen={setIsAdmissionModalOpen}
                            editingAdmissionComp={editingAdmissionComp}
                            admissionCompForm={admissionCompForm}
                            handleSaveAdmissionComp={handleSaveAdmissionComp}
                            deletingAdmissionComp={deletingAdmissionComp}
                            setDeletingAdmissionComp={setDeletingAdmissionComp}
                            handleDeleteAdmissionComp={handleDeleteAdmissionComp}
                            isAccountModalOpen={isAccountModalOpen}
                            setIsAccountModalOpen={setIsAccountModalOpen}
                            editingAccount={editingAccount}
                            accountForm={accountForm}
                            handleSaveAccount={handleSaveAccount}
                            deletingAccount={deletingAccount}
                            setDeletingAccount={setDeletingAccount}
                            handleDeleteAccount={handleDeleteAccount}
                            isCategoryModalOpen={isCategoryModalOpen}
                            setIsCategoryModalOpen={setIsCategoryModalOpen}
                            editingCategory={editingCategory}
                            categoryForm={categoryForm}
                            handleSaveCategory={handleSaveCategory}
                            deletingCategory={deletingCategory}
                            setDeletingCategory={setDeletingCategory}
                            handleDeleteCategory={handleDeleteCategory}
                            isIncomeCategoryModalOpen={isIncomeCategoryModalOpen}
                            setIsIncomeCategoryModalOpen={setIsIncomeCategoryModalOpen}
                            editingIncomeCategory={editingIncomeCategory}
                            incomeCategoryForm={incomeCategoryForm}
                            handleSaveIncomeCategory={handleSaveIncomeCategory}
                            deletingIncomeCategory={deletingIncomeCategory}
                            setDeletingIncomeCategory={setDeletingIncomeCategory}
                            handleDeleteIncomeCategory={handleDeleteIncomeCategory}
                        />
                    </Suspense>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

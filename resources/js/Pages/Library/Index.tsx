import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';
import { formatCurrency as formatRupiah } from '@/Utils/formatters';

interface BookItem {
    id: number;
    isbn: string | null;
    code: string;
    title: string;
    author: string | null;
    publisher: string | null;
    publish_year: number | null;
    category: 'buku_paket' | 'fiksi' | 'sains' | 'referensi' | 'ebook_digital';
    book_type: 'fisik' | 'ebook' | 'hybrid';
    total_copies: number;
    available_copies: number;
    shelf_location: string | null;
    ebook_path: string | null;
    late_fee_per_day: number;
    description: string | null;
    is_active: boolean;
}

interface LoanItem {
    id: number;
    loan_code: string;
    library_book_id: number;
    book_title: string;
    book_code: string;
    student_id: number;
    student_name: string;
    student_nis: string;
    class_name: string;
    borrowed_at: string;
    due_date: string;
    returned_at: string | null;
    status: 'dipinjam' | 'dikembalikan' | 'terlambat' | 'hilang';
    is_overdue: boolean;
    days_late: number;
    fine_amount: number;
    fine_paid: boolean;
    notes: string | null;
}

interface Props extends PageProps {
    books: BookItem[];
    loans: LoanItem[];
    students: Array<{ id: number; name: string; nis: string; nisn: string | null; current_class?: { id: number; name: string } | null }>;
    stats: {
        total_titles: number;
        total_physical_copies: number;
        total_ebooks: number;
        active_loans: number;
        overdue_loans: number;
        total_fines_collected: number;
    };
    filters: {
        search: string;
        category: string;
        loan_status: string;
    };
}

const BOOK_CATEGORIES: Record<string, string> = {
    buku_paket: 'Buku Paket Kurikulum',
    sains: 'Sains & Teknologi',
    fiksi: 'Literasi & Fiksi',
    referensi: 'Ensiklopedia & Referensi',
    ebook_digital: 'Modul E-Book Digital',
};

export default function LibraryIndex({ books, loans, students, stats, filters }: Props) {
    const { auth, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const roleNames = (auth.user?.roles || []).map((r: string | { name: string }) =>
        typeof r === 'string' ? r : r.name
    );
    const isStudent = roleNames.includes('Siswa') && !roleNames.includes('Superadmin');

    const [activeTab, setActiveTab] = useState<'catalog' | 'circulation'>('catalog');
    const [search, setSearch] = useState(filters.search || '');
    const [category, setCategory] = useState(filters.category || 'all');
    const [loanStatus, setLoanStatus] = useState(filters.loan_status || 'all');

    const [showBookModal, setShowBookModal] = useState(false);
    const [editingBook, setEditingBook] = useState<BookItem | null>(null);
    const [readingBook, setReadingBook] = useState<BookItem | null>(null);
    const [returningLoan, setReturningLoan] = useState<LoanItem | null>(null);

    const bookForm = useForm({
        isbn: '',
        code: '',
        title: '',
        author: '',
        publisher: '',
        publish_year: new Date().getFullYear(),
        category: 'buku_paket' as BookItem['category'],
        book_type: 'fisik' as BookItem['book_type'],
        total_copies: 5,
        shelf_location: 'Rak A-01',
        late_fee_per_day: 1000,
        description: '',
        ebook_file: null as File | null,
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    const nextWeekStr = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    const loanForm = useForm({
        library_book_id: '' as string | number,
        student_identifier: '',
        borrowed_at: todayStr,
        due_date: nextWeekStr,
        notes: '',
    });

    const returnForm = useForm({
        returned_at: todayStr,
        fine_paid: true,
        notes: '',
    });

    const applyFilters = (newSearch?: string, newCat?: string, newLoanSt?: string) => {
        router.get(
            route('library.index'),
            {
                search: newSearch ?? search,
                category: newCat ?? category,
                loan_status: newLoanSt ?? loanStatus,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const openCreateBook = () => {
        setEditingBook(null);
        bookForm.setData({
            isbn: '',
            code: `LIB-${Math.floor(1000 + Math.random() * 9000)}`,
            title: '',
            author: '',
            publisher: '',
            publish_year: new Date().getFullYear(),
            category: 'buku_paket',
            book_type: 'hybrid',
            total_copies: 5,
            shelf_location: 'Rak A-01',
            late_fee_per_day: 1000,
            description: '',
            ebook_file: null,
        });
        setShowBookModal(true);
    };

    const openEditBook = (book: BookItem) => {
        setEditingBook(book);
        bookForm.setData({
            isbn: book.isbn || '',
            code: book.code,
            title: book.title,
            author: book.author || '',
            publisher: book.publisher || '',
            publish_year: book.publish_year || new Date().getFullYear(),
            category: book.category,
            book_type: book.book_type,
            total_copies: book.total_copies,
            shelf_location: book.shelf_location || '',
            late_fee_per_day: Number(book.late_fee_per_day) || 1000,
            description: book.description || '',
            ebook_file: null,
        });
        setShowBookModal(true);
    };

    const submitBook = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingBook) {
            router.post(
                route('library.books.update', editingBook.id),
                {
                    _method: 'put',
                    ...bookForm.data,
                },
                {
                    forceFormData: true,
                    onSuccess: () => setShowBookModal(false),
                }
            );
        } else {
            bookForm.post(route('library.books.store'), {
                forceFormData: true,
                onSuccess: () => setShowBookModal(false),
            });
        }
    };

    const submitLoan = (e: React.FormEvent) => {
        e.preventDefault();
        loanForm.post(route('library.loans.store'), {
            preserveScroll: true,
            onSuccess: () => {
                loanForm.setData({
                    ...loanForm.data,
                    student_identifier: '',
                    notes: '',
                });
            },
        });
    };

    const openReturnModal = (loan: LoanItem) => {
        setReturningLoan(loan);
        returnForm.setData({
            returned_at: todayStr,
            fine_paid: true,
            notes: loan.notes || '',
        });
    };

    const submitReturn = (e: React.FormEvent) => {
        e.preventDefault();
        if (!returningLoan) return;
        returnForm.patch(route('library.loans.return', returningLoan.id), {
            preserveScroll: true,
            onSuccess: () => setReturningLoan(null),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Perpustakaan & Sumber Belajar (E-Library)</h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Katalog buku fisik, repositori E-Book PDF interaktif, sirkulasi peminjaman kartu pelajar & denda otomatis
                        </p>
                    </div>
                    {!isStudent && (
                        <button
                            type="button"
                            onClick={openCreateBook}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition shadow-xs"
                        >
                            <span>+ Tambah Buku / E-Book</span>
                        </button>
                    )}
                </div>
                )
            }
        >
            <Head title="Perpustakaan & E-Library" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {/* Statistik KPI */}
                <div className={isFm27 ? 'grid grid-cols-2 lg:grid-cols-5 gap-2 shrink-0' : 'grid grid-cols-2 lg:grid-cols-5 gap-4'}>
                    <div className={isFm27 ? 'fm-top-card p-2.5 border-l-4 border-l-slate-700' : 'bg-white rounded-2xl p-4 border border-slate-100 shadow-xs'}>
                        <span className={isFm27 ? 'text-[10px] font-bold uppercase text-slate-600' : 'text-xs text-slate-500 font-medium'}>Total Judul Katalog</span>
                        <div className={isFm27 ? 'text-xl font-extrabold text-slate-900 mt-0.5' : 'text-2xl font-extrabold text-slate-900 mt-1'}>{stats.total_titles}</div>
                        <span className={isFm27 ? 'text-[10px] text-slate-500' : 'text-[11px] text-slate-400'}>{stats.total_physical_copies} eksemplar fisik</span>
                    </div>
                    <div className={isFm27 ? 'fm-top-card p-2.5 border-l-4 border-l-blue-600' : 'bg-white rounded-2xl p-4 border border-slate-100 shadow-xs'}>
                        <span className={isFm27 ? 'text-[10px] font-bold uppercase text-blue-700' : 'text-xs text-slate-500 font-medium'}>Koleksi E-Book PDF</span>
                        <div className={isFm27 ? 'text-xl font-extrabold text-blue-700 mt-0.5' : 'text-2xl font-extrabold text-indigo-600 mt-1'}>{stats.total_ebooks}</div>
                        <span className={isFm27 ? 'text-[10px] text-blue-600' : 'text-[11px] text-indigo-500 font-medium'}>Siap baca daring</span>
                    </div>
                    <div className={isFm27 ? 'fm-top-card p-2.5 border-l-4 border-l-amber-500' : 'bg-white rounded-2xl p-4 border border-slate-100 shadow-xs'}>
                        <span className={isFm27 ? 'text-[10px] font-bold uppercase text-amber-700' : 'text-xs text-slate-500 font-medium'}>Sedang Dipinjam</span>
                        <div className={isFm27 ? 'text-xl font-extrabold text-amber-700 mt-0.5' : 'text-2xl font-extrabold text-amber-600 mt-1'}>{stats.active_loans}</div>
                        <span className={isFm27 ? 'text-[10px] text-slate-500' : 'text-[11px] text-slate-400'}>Sirkulasi aktif</span>
                    </div>
                    <div className={isFm27 ? 'fm-top-card p-2.5 border-l-4 border-l-rose-600' : 'bg-white rounded-2xl p-4 border border-slate-100 shadow-xs'}>
                        <span className={isFm27 ? 'text-[10px] font-bold uppercase text-rose-700' : 'text-xs text-slate-500 font-medium'}>Melewati Jatuh Tempo</span>
                        <div className={isFm27 ? 'text-xl font-extrabold text-rose-700 mt-0.5' : 'text-2xl font-extrabold text-rose-600 mt-1'}>{stats.overdue_loans}</div>
                        <span className={isFm27 ? 'text-[10px] text-rose-600' : 'text-[11px] text-rose-500'}>Perlu pengembalian</span>
                    </div>
                    <div className={`${isFm27 ? 'fm-top-card p-2.5 border-l-4 border-l-emerald-600' : 'bg-white rounded-2xl p-4 border border-slate-100 shadow-xs'} col-span-2 lg:col-span-1`}>
                        <span className={isFm27 ? 'text-[10px] font-bold uppercase text-emerald-700' : 'text-xs text-slate-500 font-medium'}>Kas Denda Terkumpul</span>
                        <div className={isFm27 ? 'text-lg font-extrabold text-emerald-700 mt-0.5' : 'text-xl font-extrabold text-emerald-600 mt-1'}>
                            {formatRupiah(stats.total_fines_collected)}
                        </div>
                        <span className={isFm27 ? 'text-[10px] text-slate-500' : 'text-[11px] text-slate-400'}>Akumulasi denda lunas</span>
                    </div>
                </div>

                {/* Tab Switcher & Pencarian */}
                <div className={isFm27
                    ? 'fm-panel p-2 shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-2'
                    : 'bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex flex-col md:flex-row md:items-center justify-between gap-3'
                }>
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {isFm27 && (
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase mr-1">
                                📚 E-LIBRARY:
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => setActiveTab('catalog')}
                            className={`font-semibold transition ${
                                isFm27
                                    ? `px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase border ${activeTab === 'catalog' ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`
                                    : `px-4 py-2 rounded-xl text-xs ${activeTab === 'catalog' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`
                            }`}
                        >
                            1. Katalog Buku & E-Book ({books.length})
                        </button>
                        {!isStudent && (
                            <button
                                type="button"
                                onClick={() => setActiveTab('circulation')}
                                className={`font-semibold transition ${
                                    isFm27
                                        ? `px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase border ${activeTab === 'circulation' ? 'bg-slate-800 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`
                                        : `px-4 py-2 rounded-xl text-xs ${activeTab === 'circulation' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`
                                }`}
                            >
                                2. Sirkulasi Peminjaman & Denda ({loans.length})
                            </button>
                        )}
                        {isFm27 && !isStudent && (
                            <button
                                type="button"
                                onClick={openCreateBook}
                                className="px-2.5 py-1 rounded-sm bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 transition"
                            >
                                + Tambah Buku
                            </button>
                        )}
                    </div>

                    {activeTab === 'catalog' && (
                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters(search, category, loanStatus)}
                                placeholder="Cari judul, pengarang, ISBN, kode..."
                                className="rounded-xl border-slate-200 text-xs py-1.5 px-3 w-60"
                            />
                            <select
                                value={category}
                                onChange={(e) => {
                                    setCategory(e.target.value);
                                    applyFilters(search, e.target.value, loanStatus);
                                }}
                                className="rounded-xl border-slate-200 text-xs py-1.5 px-3 font-medium"
                            >
                                <option value="all">Semua Kategori</option>
                                {Object.entries(BOOK_CATEGORIES).map(([k, v]) => (
                                    <option key={k} value={k}>
                                        {v}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={() => applyFilters(search, category, loanStatus)}
                                className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-semibold"
                            >
                                Cari
                            </button>
                        </div>
                    )}
                </div>

                <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto pr-0.5' : ''}>
                {/* TAB 1: KATALOG BUKU & REPOSITORI E-BOOK */}
                {activeTab === 'catalog' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {books.map((book) => (
                            <div
                                key={book.id}
                                className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                                            {BOOK_CATEGORIES[book.category] || book.category}
                                        </span>
                                        <span className="text-[11px] font-mono font-bold text-slate-400">{book.code}</span>
                                    </div>

                                    <h3 className="text-base font-bold text-slate-900 mt-3">{book.title}</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {book.author || 'Anonim'} • {book.publisher || '-'} ({book.publish_year || '-'})
                                    </p>

                                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Nomor ISBN:</span>
                                            <span className="font-mono text-slate-700">{book.isbn || '-'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Lokasi Rak:</span>
                                            <span className="font-semibold text-slate-700">{book.shelf_location || 'Digital / E-Book'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Stok Eksemplar Fisik:</span>
                                            <span
                                                className={`font-bold ${
                                                    book.available_copies > 0 ? 'text-emerald-600' : 'text-rose-600'
                                                }`}
                                            >
                                                {book.available_copies} / {book.total_copies} Tersedia
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Denda Keterlambatan:</span>
                                            <span className="font-semibold text-slate-700">
                                                {formatRupiah(Number(book.late_fee_per_day))} / hari
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        {book.ebook_path && (
                                            <button
                                                type="button"
                                                onClick={() => setReadingBook(book)}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                                            >
                                                <span>Baca E-Book (PDF)</span>
                                            </button>
                                        )}
                                        {!isStudent && book.available_copies > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    loanForm.setData('library_book_id', book.id);
                                                    setActiveTab('circulation');
                                                }}
                                                className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                                            >
                                                Pinjamkan
                                            </button>
                                        )}
                                    </div>

                                    {!isStudent && (
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => openEditBook(book)}
                                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm(`Hapus buku "${book.title}"?`)) {
                                                        router.delete(route('library.books.destroy', book.id));
                                                    }
                                                }}
                                                className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs text-rose-600 hover:bg-rose-50"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {books.length === 0 && (
                            <div className="col-span-full bg-white rounded-2xl border border-slate-100 p-10 text-center">
                                <p className="text-sm font-semibold text-slate-700">Katalog buku masih kosong.</p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Tambahkan koleksi buku paket fisik atau unggah berkas PDF E-Book untuk siswa.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: SIRKULASI PEMINJAMAN & PENGEMBALIAN */}
                {activeTab === 'circulation' && !isStudent && (
                    <div className="space-y-6">
                        {/* Form Peminjaman Mandiri / Scan Kartu */}
                        <form
                            onSubmit={submitLoan}
                            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-4"
                        >
                            <div>
                                <h3 className="text-sm font-bold text-slate-900">
                                    Pencatatan Sirkulasi Peminjaman Buku (Scan NIS / Kartu Pelajar)
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Pindai barcode Kartu Pelajar siswa (NIS/NISN) atau pilih buku yang akan dipinjam
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Pilih Buku Tersedia</label>
                                    <select
                                        value={loanForm.data.library_book_id}
                                        onChange={(e) => loanForm.setData('library_book_id', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    >
                                        <option value="">-- Pilih Buku --</option>
                                        {books
                                            .filter((b) => b.available_copies > 0)
                                            .map((b) => (
                                                <option key={b.id} value={b.id}>
                                                    [{b.code}] {b.title} (Sisa: {b.available_copies})
                                                </option>
                                            ))}
                                    </select>
                                    {loanForm.errors.library_book_id && (
                                        <p className="text-rose-600 mt-1">{loanForm.errors.library_book_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">
                                        Scan NIS / NISN Siswa Peminjam
                                    </label>
                                    <input
                                        type="text"
                                        list="library-students-list"
                                        value={loanForm.data.student_identifier}
                                        onChange={(e) => loanForm.setData('student_identifier', e.target.value)}
                                        placeholder="Ketik / Scan NIS atau NISN..."
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    />
                                    <datalist id="library-students-list">
                                        {students.map((st) => (
                                            <option key={st.id} value={st.nis}>
                                                {st.name} ({st.current_class?.name || '-'})
                                            </option>
                                        ))}
                                    </datalist>
                                    {loanForm.errors.student_identifier && (
                                        <p className="text-rose-600 mt-1">{loanForm.errors.student_identifier}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Tanggal Pinjam</label>
                                    <input
                                        type="date"
                                        value={loanForm.data.borrowed_at}
                                        onChange={(e) => loanForm.setData('borrowed_at', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Batas Jatuh Tempo Kembali</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="date"
                                            value={loanForm.data.due_date}
                                            onChange={(e) => loanForm.setData('due_date', e.target.value)}
                                            className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                            required
                                        />
                                        <button
                                            type="submit"
                                            disabled={loanForm.processing}
                                            className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shrink-0"
                                        >
                                            Pinjamkan
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </form>

                        {/* Tabel Daftar Sirkulasi Peminjaman */}
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
                            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <h3 className="text-sm font-bold text-slate-900">Daftar Transaksi Sirkulasi Peminjaman</h3>
                                <div className="flex items-center gap-1.5">
                                    {(['all', 'dipinjam', 'terlambat', 'dikembalikan'] as const).map((st) => (
                                        <button
                                            key={st}
                                            type="button"
                                            onClick={() => {
                                                setLoanStatus(st);
                                                applyFilters(search, category, st);
                                            }}
                                            className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize ${
                                                loanStatus === st
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                            }`}
                                        >
                                            {st === 'all' ? 'Semua' : st}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                                        <tr>
                                            <th className="p-3">Kode Pinjam</th>
                                            <th className="p-3">Buku</th>
                                            <th className="p-3">Peminjam</th>
                                            <th className="p-3">Tgl Pinjam & Jatuh Tempo</th>
                                            <th className="p-3 text-center">Status</th>
                                            <th className="p-3 text-right">Denda Keterlambatan</th>
                                            <th className="p-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {loans.map((ln) => (
                                            <tr key={ln.id} className="hover:bg-slate-50/60">
                                                <td className="p-3 font-mono font-bold text-slate-700">{ln.loan_code}</td>
                                                <td className="p-3 font-semibold text-slate-900">
                                                    {ln.book_title}
                                                    <span className="block text-[10px] font-mono text-slate-400">{ln.book_code}</span>
                                                </td>
                                                <td className="p-3">
                                                    <span className="font-semibold text-slate-800">{ln.student_name}</span>
                                                    <span className="block text-[10px] text-slate-400">
                                                        NIS: {ln.student_nis} • {ln.class_name}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-slate-600">
                                                    <div>Pinjam: {ln.borrowed_at}</div>
                                                    <div className={ln.is_overdue ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                                                        Tempo: {ln.due_date}
                                                    </div>
                                                </td>
                                                <td className="p-3 text-center">
                                                    {ln.status === 'dikembalikan' ? (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                                                            Dikembalikan ({ln.returned_at})
                                                        </span>
                                                    ) : ln.is_overdue ? (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700">
                                                            Terlambat {ln.days_late} Hari
                                                        </span>
                                                    ) : (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700">
                                                            Dipinjam
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right font-bold">
                                                    {ln.fine_amount > 0 ? (
                                                        <div>
                                                            <span className="text-rose-600">{formatRupiah(ln.fine_amount)}</span>
                                                            <span className="block text-[10px] text-slate-400">
                                                                {ln.fine_paid ? 'Lunas' : 'Belum Dibayar'}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400">Rp 0</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right">
                                                    {ln.status === 'dipinjam' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openReturnModal(ln)}
                                                            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition"
                                                        >
                                                            Terima Kembali
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        {loans.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="p-8 text-center text-slate-400">
                                                    Belum ada data sirkulasi peminjaman buku.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
                </div>
            </div>

            {/* MODAL TAMBAH / EDIT BUKU & E-BOOK */}
            {showBookModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
                        <h3 className="text-base font-bold text-slate-900">
                            {editingBook ? 'Edit Katalog Buku / E-Book' : 'Tambah Koleksi Buku & E-Book Baru'}
                        </h3>
                        <form onSubmit={submitBook} className="space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Kode Katalog Unik</label>
                                    <input
                                        type="text"
                                        value={bookForm.data.code}
                                        onChange={(e) => bookForm.setData('code', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3 font-mono"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Nomor ISBN</label>
                                    <input
                                        type="text"
                                        value={bookForm.data.isbn}
                                        onChange={(e) => bookForm.setData('isbn', e.target.value)}
                                        placeholder="978-602-..."
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Judul Buku / Literatur</label>
                                <input
                                    type="text"
                                    value={bookForm.data.title}
                                    onChange={(e) => bookForm.setData('title', e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Pengarang</label>
                                    <input
                                        type="text"
                                        value={bookForm.data.author}
                                        onChange={(e) => bookForm.setData('author', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Penerbit</label>
                                    <input
                                        type="text"
                                        value={bookForm.data.publisher}
                                        onChange={(e) => bookForm.setData('publisher', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Tahun Terbit</label>
                                    <input
                                        type="number"
                                        value={bookForm.data.publish_year}
                                        onChange={(e) => bookForm.setData('publish_year', Number(e.target.value))}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Kategori</label>
                                    <select
                                        value={bookForm.data.category}
                                        onChange={(e) => bookForm.setData('category', e.target.value as BookItem['category'])}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        {Object.entries(BOOK_CATEGORIES).map(([k, v]) => (
                                            <option key={k} value={k}>
                                                {v}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Format Koleksi</label>
                                    <select
                                        value={bookForm.data.book_type}
                                        onChange={(e) => bookForm.setData('book_type', e.target.value as BookItem['book_type'])}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    >
                                        <option value="fisik">Buku Fisik Saja</option>
                                        <option value="ebook">E-Book Digital Saja (PDF)</option>
                                        <option value="hybrid">Hybrid (Buku Fisik + E-Book PDF)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Total Eksemplar</label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={bookForm.data.total_copies}
                                        onChange={(e) => bookForm.setData('total_copies', Number(e.target.value))}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Lokasi Rak</label>
                                    <input
                                        type="text"
                                        value={bookForm.data.shelf_location}
                                        onChange={(e) => bookForm.setData('shelf_location', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    />
                                </div>
                                <div>
                                    <label className="block font-bold text-slate-700 mb-1">Denda / Hari (Rp)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        step={500}
                                        value={bookForm.data.late_fee_per_day}
                                        onChange={(e) => bookForm.setData('late_fee_per_day', Number(e.target.value))}
                                        className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">
                                    Unggah Berkas E-Book Digital (PDF, Maks 10MB)
                                </label>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={(e) => bookForm.setData('ebook_file', e.target.files?.[0] || null)}
                                    className="w-full text-xs text-slate-600"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowBookModal(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={bookForm.processing}
                                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
                                >
                                    Simpan Katalog
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL PENGEMBALIAN BUKU & DENDA */}
            {returningLoan && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
                        <div>
                            <h3 className="text-base font-bold text-slate-900">Konfirmasi Pengembalian Buku</h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {returningLoan.book_title} — Peminjam: {returningLoan.student_name}
                            </p>
                        </div>
                        <form onSubmit={submitReturn} className="space-y-3 text-xs">
                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Tanggal Dikembalikan</label>
                                <input
                                    type="date"
                                    value={returnForm.data.returned_at}
                                    onChange={(e) => returnForm.setData('returned_at', e.target.value)}
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                    required
                                />
                            </div>

                            {returningLoan.fine_amount > 0 && (
                                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
                                    <div className="flex justify-between font-bold text-rose-700">
                                        <span>Keterlambatan ({returningLoan.days_late} hari):</span>
                                        <span>{formatRupiah(returningLoan.fine_amount)}</span>
                                    </div>
                                    <label className="flex items-center gap-2 text-rose-800 font-medium cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={returnForm.data.fine_paid}
                                            onChange={(e) => returnForm.setData('fine_paid', e.target.checked)}
                                            className="rounded text-rose-600"
                                        />
                                        <span>Denda keterlambatan sudah dibayar lunas oleh siswa</span>
                                    </label>
                                </div>
                            )}

                            <div>
                                <label className="block font-bold text-slate-700 mb-1">Catatan Kondisi Buku</label>
                                <input
                                    type="text"
                                    value={returnForm.data.notes}
                                    onChange={(e) => returnForm.setData('notes', e.target.value)}
                                    placeholder="Kondisi buku lengkap dan baik..."
                                    className="w-full rounded-xl border-slate-200 text-xs py-2 px-3"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setReturningLoan(null)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={returnForm.processing}
                                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                                >
                                    Selesaikan Pengembalian
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL PEMBACA E-BOOK PDF DIGITAL */}
            {readingBook && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4">
                    <div className="bg-white rounded-2xl max-w-5xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden">
                        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <div>
                                <h3 className="text-sm font-bold text-slate-900">{readingBook.title}</h3>
                                <p className="text-[11px] text-slate-500">
                                    E-Book Reader — {readingBook.author || '-'} ({readingBook.code})
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <a
                                    href={route('library.books.ebook', readingBook.id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100"
                                >
                                    Buka di Tab Baru / Unduh
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setReadingBook(null)}
                                    className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-300"
                                >
                                    Tutup
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 bg-slate-800">
                            <iframe
                                src={route('library.books.ebook', readingBook.id)}
                                title={readingBook.title}
                                className="w-full h-full border-0"
                            />
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}


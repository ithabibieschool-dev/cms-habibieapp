import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { GradeLevel, PageProps } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';

interface CandidateItem {
    id: string;
    raw_id: number;
    source: 'ppdb' | 'trial_class';
    source_label: string;
    registration_number: string;
    student_name: string;
    gender: 'L' | 'P';
    birth_date: string | null;
    target_grade_level_id: number | null;
    target_grade_name: string;
    learning_type: string;
    parent_name: string;
    parent_phone: string;
    parent_email: string | null;
    status: string;
    status_label: string;
    status_color: string;
    created_at: string;
    detail_url: string;
}

interface CandidatesIndexProps {
    candidates: {
        data: CandidateItem[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    stats: {
        total_candidates: number;
        total_ppdb: number;
        total_trial: number;
        in_process: number;
        converted: number;
    };
    gradeLevels: GradeLevel[];
    filters: {
        search: string;
        source: string;
        grade_level_id: string;
        status: string;
    };
}

export default function CandidatesIndex({
    candidates,
    stats,
    gradeLevels,
    filters,
}: CandidatesIndexProps) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    const [search, setSearch] = useState(filters.search || '');
    const [source, setSource] = useState(filters.source || 'all');
    const [gradeLevelId, setGradeLevelId] = useState(filters.grade_level_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const handleFilter = (newSource = source, newGrade = gradeLevelId, newSearch = search, newStatus = statusFilter) => {
        router.get(
            route('candidates.index'),
            {
                source: newSource,
                grade_level_id: newGrade,
                search: newSearch,
                status: newStatus,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilter(source, gradeLevelId, search, statusFilter);
    };

    const handleReset = () => {
        setSearch('');
        setSource('all');
        setGradeLevelId('');
        setStatusFilter('');
        router.get(route('candidates.index'), {}, { preserveState: true });
    };

    const getStatusBadge = (color: string, label: string) => {
        const colorClasses: Record<string, string> = {
            emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
            indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
            blue: 'bg-blue-100 text-blue-800 border-blue-200',
            amber: 'bg-amber-100 text-amber-800 border-amber-200',
            purple: 'bg-purple-100 text-purple-800 border-purple-200',
            violet: 'bg-violet-100 text-violet-800 border-violet-200',
            cyan: 'bg-cyan-100 text-cyan-800 border-cyan-200',
            rose: 'bg-rose-100 text-rose-800 border-rose-200',
            slate: 'bg-slate-100 text-slate-800 border-slate-200',
        };

        const badgeClass = colorClasses[color] || colorClasses.slate;

        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeClass}`}>
                {label}
            </span>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700">
                                    Pendaftaran & Admisi
                                </span>
                                <span className="text-xs text-slate-400">&bull;</span>
                                <span className="text-xs text-slate-500 font-medium">Buku Induk Calon Siswa (Leads)</span>
                            </div>
                            <h2 className="text-xl font-bold leading-tight text-gray-900 mt-1">
                                Daftar Seluruh Calon Siswa
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Sentralisasi data calon peserta didik baru dari saluran PPDB Online dan Trial Class.
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <Link
                                href={route('admissions.index')}
                                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-xs transition inline-flex items-center gap-1.5"
                            >
                                <span>Kelola PPDB</span>
                            </Link>
                            <Link
                                href={route('trial-classes.index')}
                                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs transition inline-flex items-center gap-1.5"
                            >
                                <span>Pipeline Trial Class</span>
                            </Link>
                        </div>
                    </div>
                )
            }
        >
            <Head title="Daftar Calon Siswa - Pendaftaran & Admisi" />

            {isFm27 ? (
                /* ============================================================= */
                /* FM27 SCOUTING HUB VIEW (FULL-HEIGHT HIGH-DENSITY WORKSPACE)   */
                /* ============================================================= */
                <div className="flex-1 flex flex-col gap-2 min-h-0 h-full select-none">
                    {/* 1. TOP 5 SCOUTING KPI CARDS */}
                    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 shrink-0">
                        <div
                            onClick={() => handleReset()}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                source === 'all' && !statusFilter ? 'ring-2 ring-[#1565D8]' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-[#14171D] text-white flex items-center justify-center text-xs shrink-0">
                                    🔭
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Total Kandidat Scout
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Semua saluran masuk
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-[#1565D8]">{stats.total_candidates}</span>
                        </div>

                        <div
                            onClick={() => {
                                const next = source === 'trial_class' ? 'all' : 'trial_class';
                                setSource(next);
                                handleFilter(next, gradeLevelId, search, statusFilter);
                            }}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                source === 'trial_class' ? 'ring-2 ring-purple-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-purple-700 text-white flex items-center justify-center text-xs shrink-0">
                                    📋
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Trial Class & Obs
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Klik untuk filter Trial
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-purple-700">{stats.total_trial}</span>
                        </div>

                        <div
                            onClick={() => {
                                const next = source === 'ppdb' ? 'all' : 'ppdb';
                                setSource(next);
                                handleFilter(next, gradeLevelId, search, statusFilter);
                            }}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                source === 'ppdb' ? 'ring-2 ring-blue-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs shrink-0">
                                    🌐
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        PPDB Online
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Klik untuk filter PPDB
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-blue-700">{stats.total_ppdb}</span>
                        </div>

                        <div
                            onClick={() => {
                                const nextStatus = statusFilter === 'pendaftaran' ? '' : 'pendaftaran';
                                setStatusFilter(nextStatus);
                                handleFilter(source, gradeLevelId, search, nextStatus);
                            }}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer ${
                                statusFilter === 'pendaftaran' ? 'ring-2 ring-amber-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs shrink-0">
                                    ⏳
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Dalam Proses Seleksi
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Pipeline aktif berjalan
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-amber-700">{stats.in_process}</span>
                        </div>

                        <div
                            onClick={() => {
                                const nextStatus = statusFilter === 'converted' ? '' : 'converted';
                                setStatusFilter(nextStatus);
                                handleFilter(source, gradeLevelId, search, nextStatus);
                            }}
                            className={`fm-top-card px-3 py-2 flex items-center justify-between cursor-pointer col-span-2 sm:col-span-1 ${
                                statusFilter === 'converted' ? 'ring-2 ring-emerald-600' : ''
                            }`}
                        >
                            <div className="flex items-center space-x-2.5 min-w-0">
                                <div className="w-7 h-7 rounded-full bg-emerald-700 text-white flex items-center justify-center text-xs shrink-0">
                                    ✓
                                </div>
                                <div className="min-w-0">
                                    <div className="font-extrabold text-[11px] text-gray-900 leading-tight truncate">
                                        Resmi Diterima (SIS)
                                    </div>
                                    <div className="text-[10.5px] text-gray-600 truncate">
                                        Sudah konversi siswa
                                    </div>
                                </div>
                            </div>
                            <span className="text-xs font-black text-emerald-700">{stats.converted}</span>
                        </div>
                    </section>

                    {/* 2. TACTICAL FILTER & ACTION BAR */}
                    <div className="fm-panel p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-1.5 flex-1">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama kandidat, no reg, wali..."
                                className="bg-white border border-[#B5BDC6] rounded text-[11px] px-2.5 py-1 text-gray-800 focus:outline-none focus:border-blue-600 w-44 sm:w-56"
                            />
                            <select
                                value={source}
                                onChange={(e) => {
                                    setSource(e.target.value);
                                    handleFilter(e.target.value, gradeLevelId, search, statusFilter);
                                }}
                                className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800 focus:outline-none cursor-pointer"
                            >
                                <option value="all">Semua Saluran ({stats.total_candidates})</option>
                                <option value="trial_class">Trial Class ({stats.total_trial})</option>
                                <option value="ppdb">PPDB Online ({stats.total_ppdb})</option>
                            </select>
                            <select
                                value={gradeLevelId}
                                onChange={(e) => {
                                    setGradeLevelId(e.target.value);
                                    handleFilter(source, e.target.value, search, statusFilter);
                                }}
                                className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800 focus:outline-none cursor-pointer"
                            >
                                <option value="">Semua Jenjang</option>
                                {gradeLevels.map((gl) => (
                                    <option key={gl.id} value={gl.id}>
                                        {gl.name}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    handleFilter(source, gradeLevelId, search, e.target.value);
                                }}
                                className="bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] rounded text-[11px] font-semibold px-2 py-1 text-gray-800 focus:outline-none cursor-pointer"
                            >
                                <option value="">Semua Status</option>
                                <option value="converted">Siswa Resmi (Diterima)</option>
                                <option value="payment_verification">Verifikasi Pembayaran</option>
                                <option value="negotiation">Negosiasi Penawaran</option>
                                <option value="completed">Selesai Observasi</option>
                                <option value="scheduled">Jadwal Trial Siap</option>
                                <option value="accepted">Lulus Seleksi</option>
                                <option value="under_review">Sedang Diverifikasi</option>
                                <option value="submitted">Menunggu Verifikasi</option>
                                <option value="pendaftaran">Pendaftaran Baru</option>
                                <option value="batal">Batal / Tidak Hadir</option>
                                <option value="rejected">Tidak Lolos Seleksi</option>
                            </select>
                            <button
                                type="submit"
                                className="px-2.5 py-1 rounded bg-[#14171D] hover:bg-black text-white text-[11px] font-bold"
                            >
                                Cari
                            </button>
                            {(search || gradeLevelId || statusFilter || source !== 'all') && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-2 py-1 rounded bg-white hover:bg-gray-100 border border-[#B5BDC6] text-[11px] font-semibold text-gray-700"
                                >
                                    Reset
                                </button>
                            )}
                        </form>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <Link
                                href={route('admissions.index')}
                                className="px-2.5 py-1 rounded bg-[#E2E6EC] hover:bg-[#D5DBE3] border border-[#B5BDC6] text-[11px] font-bold text-gray-800"
                            >
                                🌐 Kelola PPDB
                            </Link>
                            <Link
                                href={route('trial-classes.index')}
                                className="px-3 py-1 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[11px] font-extrabold shadow-2xs"
                            >
                                📋 Pipeline Trial Class
                            </Link>
                        </div>
                    </div>

                    {/* 3. FULL-HEIGHT SCOUTING CANDIDATES TABLE */}
                    <div className="fm-panel p-2.5 flex-1 flex flex-col min-h-0 overflow-hidden">
                        <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Pusat Scouting & Daftar Calon Siswa ({candidates.total} Kandidat)
                            </span>
                            <span className="text-[10.5px] text-gray-600">
                                Klik baris kandidat untuk membuka Profil Scouting & Observasi FM27
                            </span>
                        </div>

                        <div className="overflow-auto flex-1 min-h-0">
                            {candidates.data.length === 0 ? (
                                <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center p-6 bg-white border border-gray-300 rounded">
                                    <div className="text-xs font-extrabold text-gray-800">
                                        Belum Ada Calon Siswa Ditemukan
                                    </div>
                                    <p className="text-[11px] text-gray-500 mt-1">
                                        Coba ubah kata kunci pencarian atau filter yang dipilih.
                                    </p>
                                </div>
                            ) : (
                                <table className="w-full text-left fm-table">
                                    <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                        <tr>
                                            <th>Nama Calon Siswa</th>
                                            <th>Saluran & No. Reg</th>
                                            <th>Jalur</th>
                                            <th>Target Jenjang</th>
                                            <th>Orang Tua / Kontak WA</th>
                                            <th>Status Scouting</th>
                                            <th>Tgl Daftar</th>
                                            <th className="text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {candidates.data.map((c) => {
                                            const cleanPhone = c.parent_phone ? c.parent_phone.replace(/\D/g, '') : '';
                                            const waFormatted = cleanPhone.startsWith('0')
                                                ? '62' + cleanPhone.substring(1)
                                                : cleanPhone;
                                            const waLink = waFormatted
                                                ? `https://wa.me/${waFormatted}?text=${encodeURIComponent(
                                                      `Halo Bapak/Ibu ${c.parent_name}, kami dari tim admisi sekolah ingin mengonfirmasi pendaftaran ananda ${c.student_name} (${c.registration_number}).`
                                                  )}`
                                                : null;

                                            return (
                                                <tr
                                                    key={c.id}
                                                    onClick={() => router.visit(c.detail_url)}
                                                    className="cursor-pointer"
                                                    title="Klik untuk membuka Detail Kandidat & Scouting FM27"
                                                >
                                                    <td className="font-bold text-gray-900">
                                                        <div className="flex items-center space-x-2">
                                                            <span
                                                                className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold shrink-0 ${
                                                                    c.gender === 'P'
                                                                        ? 'bg-rose-700 text-white'
                                                                        : 'bg-[#14171D] text-white'
                                                                }`}
                                                            >
                                                                {c.student_name.charAt(0).toUpperCase()}
                                                            </span>
                                                            <span className="truncate max-w-[160px] text-blue-800 hover:underline">
                                                                {c.student_name}
                                                            </span>
                                                            <span className="text-[10px] text-gray-500">
                                                                ({c.gender})
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap">
                                                        <span
                                                            className={`px-1.5 py-0.2 rounded text-[9.5px] font-extrabold mr-1.5 ${
                                                                c.source === 'ppdb'
                                                                    ? 'bg-blue-100 text-blue-800'
                                                                    : 'bg-purple-100 text-purple-800'
                                                            }`}
                                                        >
                                                            {c.source_label}
                                                        </span>
                                                        <span className="text-gray-700 font-semibold">
                                                            {c.registration_number}
                                                        </span>
                                                    </td>
                                                    <td className="capitalize text-gray-700 font-semibold">
                                                        {c.learning_type}
                                                    </td>
                                                    <td className="font-semibold text-gray-900">
                                                        {c.target_grade_name}
                                                    </td>
                                                    <td onClick={(e) => e.stopPropagation()}>
                                                        <div className="flex items-center space-x-1.5">
                                                            <span className="font-semibold text-gray-800 truncate max-w-[120px]">
                                                                {c.parent_name}
                                                            </span>
                                                            {waLink && (
                                                                <a
                                                                    href={waLink}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-extrabold text-[9.5px] hover:bg-emerald-200"
                                                                >
                                                                    WA
                                                                </a>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>{getStatusBadge(c.status_color, c.status_label)}</td>
                                                    <td className="text-gray-600 whitespace-nowrap">{c.created_at}</td>
                                                    <td
                                                        className="text-right whitespace-nowrap"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <div className="inline-flex items-center space-x-1">
                                                            <Link
                                                                href={c.detail_url}
                                                                className="px-2 py-0.5 rounded bg-[#1565D8] hover:bg-[#104FB0] text-white text-[10px] font-bold"
                                                            >
                                                                Detail Scout →
                                                            </Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Pagination Bar */}
                        {candidates.links && candidates.links.length > 3 && (
                            <div className="shrink-0 pt-1.5 mt-1 border-t border-gray-300 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="text-gray-600">
                                    Halaman <strong>{candidates.current_page}</strong> dari{' '}
                                    <strong>{candidates.last_page}</strong> ({candidates.total} total kandidat)
                                </span>
                                <div className="flex flex-wrap items-center gap-1">
                                    {candidates.links.map((link, idx) =>
                                        !link.url ? (
                                            <span
                                                key={idx}
                                                className="px-2 py-0.5 rounded border border-gray-300 bg-gray-100 text-gray-400"
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ) : (
                                            <Link
                                                key={idx}
                                                href={link.url}
                                                className={`px-2 py-0.5 rounded border font-bold ${
                                                    link.active
                                                        ? 'bg-[#1565D8] text-white border-[#104FB0]'
                                                        : 'bg-white text-gray-700 border-[#B5BDC6] hover:bg-gray-100'
                                                }`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        )
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                {/* 1. KARTU METRIK & STATISTIK */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <span className="text-xs font-semibold text-slate-500 block">Total Calon Siswa</span>
                        <div className="flex items-baseline gap-2 mt-2">
                            <span className="text-2xl font-black text-slate-900">{stats.total_candidates}</span>
                            <span className="text-[11px] text-slate-400">Anak</span>
                        </div>
                    </div>

                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <span className="text-xs font-semibold text-emerald-600 block">Jalur PPDB Online</span>
                        <div className="flex items-baseline gap-2 mt-2">
                            <span className="text-2xl font-black text-emerald-700">{stats.total_ppdb}</span>
                            <span className="text-[11px] text-emerald-600/80">Pendaftar</span>
                        </div>
                    </div>

                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <span className="text-xs font-semibold text-indigo-600 block">Jalur Trial Class</span>
                        <div className="flex items-baseline gap-2 mt-2">
                            <span className="text-2xl font-black text-indigo-700">{stats.total_trial}</span>
                            <span className="text-[11px] text-indigo-600/80">Calon</span>
                        </div>
                    </div>

                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <span className="text-xs font-semibold text-amber-600 block">Sedang Berproses</span>
                        <div className="flex items-baseline gap-2 mt-2">
                            <span className="text-2xl font-black text-amber-700">{stats.in_process}</span>
                            <span className="text-[11px] text-amber-600/80">Aktif</span>
                        </div>
                    </div>

                    <div className="col-span-2 lg:col-span-1 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <span className="text-xs font-semibold text-indigo-600 block">Deal / Lulus Siswa</span>
                        <div className="flex items-baseline gap-2 mt-2">
                            <span className="text-2xl font-black text-indigo-700">{stats.converted}</span>
                            <span className="text-[11px] text-indigo-600/80">Siswa Baru</span>
                        </div>
                    </div>
                </div>

                {/* 2. FILTER & PENCARIAN BAR */}
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                    {/* Tab Sumber Pendaftaran */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                            <button
                                type="button"
                                onClick={() => {
                                    setSource('all');
                                    handleFilter('all', gradeLevelId, search, statusFilter);
                                }}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                                    source === 'all'
                                        ? 'bg-white text-indigo-700 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Semua Jalur ({stats.total_candidates})
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setSource('ppdb');
                                    handleFilter('ppdb', gradeLevelId, search, statusFilter);
                                }}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                                    source === 'ppdb'
                                        ? 'bg-white text-emerald-700 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <span>PPDB Online</span>
                                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800">
                                    {stats.total_ppdb}
                                </span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setSource('trial_class');
                                    handleFilter('trial_class', gradeLevelId, search, statusFilter);
                                }}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                                    source === 'trial_class'
                                        ? 'bg-white text-indigo-700 shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <span>Trial Class</span>
                                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-100 text-indigo-800">
                                    {stats.total_trial}
                                </span>
                            </button>
                        </div>

                        <span className="text-xs text-slate-500 font-medium">
                            Menampilkan <strong className="text-slate-800">{candidates.total}</strong> calon siswa
                        </span>
                    </div>

                    {/* Form Filter Dropdown & Search */}
                    <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-5 lg:col-span-4 relative">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama siswa, no registrasi, orang tua, nomor WA..."
                                className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 pl-9 pr-3 py-2.5"
                            />
                            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>

                        <div className="sm:col-span-3 lg:col-span-3">
                            <select
                                value={gradeLevelId}
                                onChange={(e) => {
                                    setGradeLevelId(e.target.value);
                                    handleFilter(source, e.target.value, search, statusFilter);
                                }}
                                className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 py-2.5"
                            >
                                <option value="">Semua Jenjang Kelas</option>
                                {gradeLevels.map((gl) => (
                                    <option key={gl.id} value={gl.id}>
                                        {gl.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="sm:col-span-4 lg:col-span-3">
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    handleFilter(source, gradeLevelId, search, e.target.value);
                                }}
                                className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 py-2.5"
                            >
                                <option value="">Semua Status Pendaftaran</option>
                                <option value="converted">Siswa Resmi (Diterima / Terdaftar)</option>
                                <option value="payment_verification">Verifikasi Pembayaran</option>
                                <option value="negotiation">Negosiasi Penawaran</option>
                                <option value="completed">Selesai Observasi</option>
                                <option value="scheduled">Jadwal Trial Siap</option>
                                <option value="accepted">Lulus Seleksi</option>
                                <option value="under_review">Sedang Diverifikasi</option>
                                <option value="submitted">Menunggu Verifikasi</option>
                                <option value="pendaftaran">Pendaftaran Baru</option>
                                <option value="batal">Batal / Tidak Hadir</option>
                                <option value="rejected">Tidak Lolos Seleksi</option>
                            </select>
                        </div>

                        <div className="sm:col-span-12 lg:col-span-2 flex items-center gap-2">
                            <button
                                type="submit"
                                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition"
                            >
                                Cari
                            </button>
                            {(search || gradeLevelId || statusFilter || source !== 'all') && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-bold text-xs transition"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* 3. TABEL DATA CALON SISWA */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="py-3 px-4">Calon Siswa</th>
                                    <th className="py-3 px-4">Jalur & No. Registrasi</th>
                                    <th className="py-3 px-4">Jenjang Dituju</th>
                                    <th className="py-3 px-4">Orang Tua / Kontak WA</th>
                                    <th className="py-3 px-4">Status Pendaftaran</th>
                                    <th className="py-3 px-4">Tgl Mendaftar</th>
                                    <th className="py-3 px-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs">
                                {candidates.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-slate-400">
                                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                </svg>
                                            </div>
                                            <p className="font-bold text-slate-700">Belum Ada Calon Siswa Ditemukan</p>
                                            <p className="text-[11px] text-slate-400 mt-1">
                                                Coba ubah kata kunci pencarian atau filter yang dipilih.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    candidates.data.map((c) => {
                                        const cleanPhone = c.parent_phone ? c.parent_phone.replace(/\D/g, '') : '';
                                        const waFormatted = cleanPhone.startsWith('0') ? '62' + cleanPhone.substring(1) : cleanPhone;
                                        const waLink = waFormatted
                                            ? `https://wa.me/${waFormatted}?text=${encodeURIComponent(
                                                  `Halo Bapak/Ibu ${c.parent_name}, kami dari tim admisi sekolah ingin mengonfirmasi pendaftaran ananda ${c.student_name} (${c.registration_number}).`
                                              )}`
                                            : null;

                                        return (
                                            <tr key={c.id} className="hover:bg-slate-50/60 transition group">
                                                {/* Calon Siswa */}
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                                                            c.gender === 'P'
                                                                ? 'bg-rose-100 text-rose-700'
                                                                : 'bg-indigo-100 text-indigo-700'
                                                        }`}>
                                                            {c.gender === 'P' ? 'P' : 'L'}
                                                        </div>
                                                        <div>
                                                            <span className="font-bold text-slate-800 block">
                                                                {c.student_name}
                                                            </span>
                                                            <span className="text-[10px] text-slate-400 capitalize block">
                                                                Jalur: {c.learning_type}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Jalur & No Registrasi */}
                                                <td className="py-3.5 px-4">
                                                    <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                                        c.source === 'ppdb'
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                                                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200/80'
                                                    }`}>
                                                        {c.source_label}
                                                    </span>
                                                    <span className="block font-mono text-[11px] text-slate-600 mt-0.5">
                                                        {c.registration_number}
                                                    </span>
                                                </td>

                                                {/* Jenjang Dituju */}
                                                <td className="py-3.5 px-4 font-medium text-slate-700">
                                                    {c.target_grade_name}
                                                </td>

                                                {/* Orang Tua & Kontak */}
                                                <td className="py-3.5 px-4">
                                                    <span className="font-semibold text-slate-800 block">
                                                        {c.parent_name}
                                                    </span>
                                                    {c.parent_phone ? (
                                                        <span className="font-mono text-[11px] text-slate-500 block">
                                                            {c.parent_phone}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[11px] text-slate-400 italic block">-</span>
                                                    )}
                                                </td>

                                                {/* Status Pendaftaran */}
                                                <td className="py-3.5 px-4">
                                                    {getStatusBadge(c.status_color, c.status_label)}
                                                </td>

                                                {/* Tanggal Mendaftar */}
                                                <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                                                    {c.created_at}
                                                </td>

                                                {/* Aksi Cepat */}
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {waLink && (
                                                            <a
                                                                href={waLink}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition"
                                                                title="Hubungi Orang Tua via WhatsApp"
                                                            >
                                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.969.585 1.961.905 2.796.905 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.586-5.766-5.768-5.766zm9.969 5.766c0 5.485-4.464 9.949-9.949 9.949-1.745 0-3.376-.455-4.797-1.246l-5.254 1.378 1.402-5.12c-.899-1.488-1.42-3.23-1.42-5.093 0-5.485 4.464-9.949 9.949-9.949 5.485 0 9.949 4.464 9.949 9.949z" />
                                                                </svg>
                                                            </a>
                                                        )}

                                                        <Link
                                                            href={c.detail_url}
                                                            className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition inline-flex items-center gap-1.5 shadow-2xs"
                                                            title="Buka Halaman Khusus Profil & Riwayat Lengkap"
                                                        >
                                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                            <span>Detail</span>
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Bar */}
                    {candidates.links && candidates.links.length > 3 && (
                        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs text-slate-500">
                                Halaman <strong className="text-slate-800">{candidates.current_page}</strong> dari{' '}
                                <strong className="text-slate-800">{candidates.last_page}</strong>
                            </span>

                            <div className="flex items-center gap-1">
                                {candidates.links.map((link, idx) => {
                                    if (!link.url) {
                                        return (
                                            <span
                                                key={idx}
                                                className="px-2.5 py-1 rounded-lg text-xs text-slate-400 border border-slate-200 opacity-60"
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        );
                                    }
                                    return (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            )}
        </AuthenticatedLayout>
    );
}


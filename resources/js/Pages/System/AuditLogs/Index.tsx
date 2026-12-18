import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { 
    PageProps, 
    AuditLogItem, 
    AuditLogStats, 
    AuditLogFilterOptions, 
    PaginatedData 
} from '@/types';

interface Props extends PageProps {
    logs: PaginatedData<AuditLogItem>;
    stats: AuditLogStats;
    filterOptions: AuditLogFilterOptions;
    filters: {
        search?: string;
        action?: string;
        module?: string;
        user_id?: string;
        date_from?: string;
        date_to?: string;
    };
}

export default function AuditLogsIndex({ logs, stats, filterOptions, filters }: Props) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [search, setSearch] = useState(filters.search || '');
    const [action, setAction] = useState(filters.action || '');
    const [moduleFilter, setModuleFilter] = useState(filters.module || '');
    const [userId, setUserId] = useState(filters.user_id || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    // Modal payload detail
    const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

    // Modal clear old logs
    const [showPruneModal, setShowPruneModal] = useState(false);
    const [pruneDays, setPruneDays] = useState('90');
    const [isPruning, setIsPruning] = useState(false);

    const handleFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('audit-logs.index'),
            {
                search: search || undefined,
                action: action || undefined,
                module: moduleFilter || undefined,
                user_id: userId || undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleReset = () => {
        setSearch('');
        setAction('');
        setModuleFilter('');
        setUserId('');
        setDateFrom('');
        setDateTo('');
        router.get(route('audit-logs.index'), {}, { preserveState: true, replace: true });
    };

    const handlePruneSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsPruning(true);
        router.post(
            route('audit-logs.clear-old'),
            { days: Number(pruneDays) },
            {
                onFinish: () => {
                    setIsPruning(false);
                    setShowPruneModal(false);
                },
            }
        );
    };

    const getActionBadgeColor = (act: string) => {
        const lower = act.toLowerCase();
        if (lower.includes('create') || lower.includes('tambah') || lower.includes('buat')) {
            return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        }
        if (lower.includes('update') || lower.includes('edit') || lower.includes('ubah')) {
            return 'bg-blue-100 text-blue-800 border-blue-200';
        }
        if (lower.includes('delete') || lower.includes('hapus')) {
            return 'bg-rose-100 text-rose-800 border-rose-200';
        }
        if (lower.includes('login') || lower.includes('logout') || lower.includes('auth')) {
            return 'bg-amber-100 text-amber-800 border-amber-200';
        }
        if (lower.includes('backup') || lower.includes('cadangan')) {
            return 'bg-purple-100 text-purple-800 border-purple-200';
        }
        return 'bg-gray-100 text-gray-800 border-gray-200';
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-800">
                            Log Audit Aktivitas Sistem
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Rekam jejak seluruh riwayat operasional, perubahan data, dan keamanan aplikasi
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={route('backups.index')}
                            className="inline-flex items-center px-3.5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 transition"
                        >
                            <svg className="w-4 h-4 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                            </svg>
                            Cadangan Data
                        </Link>
                        <button
                            type="button"
                            onClick={() => setShowPruneModal(true)}
                            className="inline-flex items-center px-3.5 py-2 text-sm font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition shadow-sm"
                        >
                            <svg className="w-4 h-4 mr-1.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Bersihkan Log Lawas
                        </button>
                    </div>
                </div>
                )
            }
        >
            <Head title="Log Audit Aktivitas" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            📜 LOG AUDIT AKTIVITAS SISTEM
                        </span>
                        <div className="flex items-center gap-1.5">
                            <Link
                                href={route('backups.index')}
                                className="px-2.5 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm"
                            >
                                💾 Cadangan Data
                            </Link>
                            <button
                                type="button"
                                onClick={() => setShowPruneModal(true)}
                                className="px-2.5 py-1 text-[11px] font-bold bg-rose-600 text-white hover:bg-rose-700 rounded-sm"
                            >
                                🗑️ Bersihkan Log Lawas
                            </button>
                        </div>
                    </div>
                )}
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Entri Log</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total_logs.toLocaleString('id-ID')}</p>
                            </div>
                            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Aktivitas Hari Ini</p>
                                <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.today_logs.toLocaleString('id-ID')}</p>
                            </div>
                            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi Terbanyak</p>
                                <p className="text-lg font-bold text-indigo-700 mt-1 truncate" title={stats.top_action}>
                                    {stats.top_action}
                                </p>
                            </div>
                            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Modul Teraktif</p>
                                <p className="text-lg font-bold text-purple-700 mt-1 truncate" title={stats.top_module}>
                                    {stats.top_module}
                                </p>
                            </div>
                            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter Controls */}
                <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                    <form onSubmit={handleFilter} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                            <div className="xl:col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1">Cari Deskripsi / IP / User</label>
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Ketik kata kunci..."
                                    className="w-full text-sm rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Modul</label>
                                <select
                                    value={moduleFilter}
                                    onChange={(e) => setModuleFilter(e.target.value)}
                                    className="w-full text-sm rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="">Semua Modul</option>
                                    {filterOptions.modules.map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Aksi</label>
                                <select
                                    value={action}
                                    onChange={(e) => setAction(e.target.value)}
                                    className="w-full text-sm rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="">Semua Aksi</option>
                                    {filterOptions.actions.map((act) => (
                                        <option key={act} value={act}>{act}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Pengguna</label>
                                <select
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    className="w-full text-sm rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                >
                                    <option value="">Semua Pengguna</option>
                                    {filterOptions.users.map((u) => (
                                        <option key={u.id} value={u.id}>{u.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Dari Tanggal</label>
                                <input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    className="w-full text-sm rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
                            <div className="flex items-center gap-2">
                                <label className="text-xs font-medium text-gray-700">Sampai Tanggal:</label>
                                <input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="text-sm rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                                >
                                    Reset Filter
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition"
                                >
                                    Terapkan Filter
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Audit Logs Table */}
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50/75">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Waktu</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Pengguna</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Modul</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Deskripsi Aktivitas</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">IP / Klien</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Payload</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200 text-sm">
                                {logs.data.length > 0 ? (
                                    logs.data.map((log) => (
                                        <tr key={log.id} className="hover:bg-gray-50/60 transition">
                                            <td className="px-4 py-3.5 whitespace-nowrap text-xs text-gray-600 font-mono">
                                                {new Date(log.created_at).toLocaleString('id-ID', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: '2-digit',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    second: '2-digit',
                                                })}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                {log.user ? (
                                                    <div>
                                                        <div className="font-medium text-gray-900">{log.user.name}</div>
                                                        <div className="text-xs text-gray-500">{log.user.email}</div>
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                                                        Sistem Otomatis
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                                                    {log.module}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getActionBadgeColor(log.action)}`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-gray-800">
                                                <div className="line-clamp-2" title={log.description}>
                                                    {log.description}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap text-xs text-gray-500">
                                                <div className="font-mono">{log.ip_address || '-'}</div>
                                                <div className="truncate max-w-[140px] text-[11px] text-gray-400" title={log.user_agent || '-'}>
                                                    {log.user_agent || '-'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 whitespace-nowrap text-center">
                                                {log.properties && Object.keys(log.properties).length > 0 ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedLog(log)}
                                                        className="inline-flex items-center px-2 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded hover:bg-indigo-100 transition"
                                                    >
                                                        <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                        Lihat ({Object.keys(log.properties).length})
                                                    </button>
                                                ) : (
                                                    <span className="text-xs text-gray-400 italic">Kosong</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                                            <svg className="w-10 h-10 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                            </svg>
                                            Tidak ditemukan rekaman log aktivitas yang sesuai kriteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {logs.links && logs.links.length > 3 && (
                        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50/50 flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                                Menampilkan <span className="font-medium text-gray-700">{logs.from || 0}</span> sampai{' '}
                                <span className="font-medium text-gray-700">{logs.to || 0}</span> dari{' '}
                                <span className="font-medium text-gray-700">{logs.total}</span> total catatan
                            </div>
                            <div className="flex gap-1">
                                {logs.links.map((link, idx) => (
                                    <Link
                                        key={idx}
                                        href={link.url || '#'}
                                        preserveState
                                        className={`px-3 py-1 text-xs rounded-md transition ${
                                            link.active
                                                ? 'bg-indigo-600 text-white font-medium'
                                                : link.url
                                                ? 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
                                                : 'text-gray-400 cursor-not-allowed bg-transparent'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Detail Payload Properties */}
            {selectedLog && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-gray-100 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-150">
                        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-slate-50">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">
                                    Detail Payload Audit Log #{selectedLog.id}
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Modul: <span className="font-semibold text-gray-700">{selectedLog.module}</span> | Aksi: <span className="font-semibold text-indigo-700">{selectedLog.action}</span>
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedLog(null)}
                                className="text-gray-400 hover:text-gray-600 rounded-lg p-1.5 hover:bg-gray-200 transition"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                    Deskripsi
                                </label>
                                <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-200">
                                    {selectedLog.description}
                                </p>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                    Metadata & Data Perubahan (Properties JSON)
                                </label>
                                <pre className="p-4 bg-slate-900 text-emerald-400 rounded-xl text-xs font-mono overflow-x-auto shadow-inner leading-relaxed">
                                    {JSON.stringify(selectedLog.properties, null, 2)}
                                </pre>
                            </div>
                        </div>
                        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setSelectedLog(null)}
                                className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition shadow-sm"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Prune Old Logs */}
            {showPruneModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-gray-100 overflow-hidden transform transition-all">
                        <form onSubmit={handlePruneSubmit}>
                            <div className="px-6 py-4 border-b border-gray-200 bg-rose-50/50 flex items-center justify-between">
                                <h3 className="text-base font-bold text-rose-900 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                    Bersihkan Log Lawas
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowPruneModal(false)}
                                    className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <div className="p-6 space-y-4 text-sm text-gray-600">
                                <p>
                                    Tindakan ini akan menghapus permanen catatan log audit yang lebih lama dari jumlah hari yang dipilih untuk menghemat ruang penyimpanan.
                                </p>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                                        Hapus Log Lebih Lama Dari:
                                    </label>
                                    <select
                                        value={pruneDays}
                                        onChange={(e) => setPruneDays(e.target.value)}
                                        className="w-full text-sm rounded-lg border-gray-300 focus:border-rose-500 focus:ring-rose-500 shadow-sm"
                                    >
                                        <option value="30">30 Hari (1 Bulan)</option>
                                        <option value="60">60 Hari (2 Bulan)</option>
                                        <option value="90">90 Hari (3 Bulan)</option>
                                        <option value="180">180 Hari (6 Bulan)</option>
                                        <option value="365">365 Hari (1 Tahun)</option>
                                    </select>
                                </div>
                            </div>
                            <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowPruneModal(false)}
                                    disabled={isPruning}
                                    className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition shadow-sm"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={isPruning}
                                    className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition disabled:opacity-50"
                                >
                                    {isPruning ? 'Membersihkan...' : 'Hapus Log Sekarang'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

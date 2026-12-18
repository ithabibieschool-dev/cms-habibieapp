import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { 
    PageProps, 
    SystemBackupItem, 
    SystemBackupStats, 
    PaginatedData 
} from '@/types';

interface Props extends PageProps {
    backups: PaginatedData<SystemBackupItem>;
    stats: SystemBackupStats;
}

export default function BackupsIndex({ backups, stats }: Props) {
    const [isCreatingBackup, setIsCreatingBackup] = useState(false);
    const [deleteBackupId, setDeleteBackupId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleCreateBackup = () => {
        if (confirm('Apakah Anda yakin ingin membuat cadangan database snapshot sekarang? Proses ini akan mengekspor struktur tabel dan data ke file .sql.')) {
            setIsCreatingBackup(true);
            router.post(
                route('backups.store'),
                {},
                {
                    onFinish: () => setIsCreatingBackup(false),
                }
            );
        }
    };

    const handleDeleteBackup = () => {
        if (!deleteBackupId) return;
        setIsDeleting(true);
        router.delete(
            route('backups.destroy', deleteBackupId),
            {
                onFinish: () => {
                    setIsDeleting(false);
                    setDeleteBackupId(null);
                },
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                (usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen') ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-800">
                            Cadangan Data & Database Sistem
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Manajemen snapshot database MySQL dan pemeliharaan arsip pencadangan berkala
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={route('audit-logs.index')}
                            className="inline-flex items-center px-3.5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 transition"
                        >
                            <svg className="w-4 h-4 mr-1.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Log Audit Aktivitas
                        </Link>
                        <button
                            type="button"
                            onClick={handleCreateBackup}
                            disabled={isCreatingBackup}
                            className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 transition disabled:opacity-50"
                        >
                            {isCreatingBackup ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Membuat Cadangan...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                                    </svg>
                                    Buat Cadangan Sekarang
                                </>
                            )}
                        </button>
                    </div>
                </div>
                )
            }
        >
            <Head title="Cadangan Data Sistem" />

            <div className={(usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen')
                ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none'
                : 'py-6 space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'
            }>
                {(usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen') && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            💾 CADANGAN DATA &amp; DATABASE SISTEM
                        </span>
                        <div className="flex items-center gap-1.5">
                            <Link href={route('audit-logs.index')} className="px-2.5 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm">
                                📜 Log Audit
                            </Link>
                            <button type="button" onClick={handleCreateBackup} disabled={isCreatingBackup} className="px-2.5 py-1 text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-sm disabled:opacity-50">
                                {isCreatingBackup ? 'Membuat...' : '+ Buat Cadangan'}
                            </button>
                        </div>
                    </div>
                )}
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total File Cadangan</p>
                                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total_backups}</p>
                            </div>
                            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Ukuran Penyimpanan</p>
                                <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.formatted_size}</p>
                            </div>
                            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Cadangan Terakhir</p>
                                <p className="text-sm font-bold text-indigo-700 mt-2">{stats.last_backup_at}</p>
                            </div>
                            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Format Cadangan</p>
                                <p className="text-lg font-bold text-purple-700 mt-1">MySQL .SQL Dump</p>
                            </div>
                            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info Card */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100 flex items-start gap-3 shadow-sm">
                    <div className="p-2 bg-blue-100 text-blue-700 rounded-lg shrink-0 mt-0.5">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div className="text-xs text-blue-900 leading-relaxed">
                        <p className="font-semibold text-sm mb-0.5">Tips Keamanan Data Cadangan</p>
                        Cadangan mencakup seluruh skema tabel dan baris data aplikasi (pengguna, siswa, nilai rapor, transaksi kasir, log, dan pengaturan). Sangat disarankan untuk mengunduh salinan berkas cadangan ke perangkat penyimpanan luar (offline/cold storage) atau cloud drive sekolah secara berkala guna mengantisipasi bencana server.
                    </div>
                </div>

                {/* Backups List Table */}
                <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="text-base font-bold text-gray-900">Riwayat File Cadangan Database</h3>
                        <span className="text-xs text-gray-500 font-mono">Direktori: storage/app/backups</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50/75">
                                <tr>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama Berkas</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Ukuran</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Dibuat Oleh</th>
                                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Waktu Pembuatan</th>
                                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200 text-sm">
                                {backups.data.length > 0 ? (
                                    backups.data.map((backup) => (
                                        <tr key={backup.id} className="hover:bg-gray-50/60 transition">
                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                    </div>
                                                    <span className="font-mono text-xs font-semibold text-gray-900">
                                                        {backup.file_name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs text-gray-700">
                                                {backup.formatted_size}
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                {backup.status === 'selesai' && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                                        Selesai
                                                    </span>
                                                )}
                                                {backup.status === 'proses' && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                                                        Proses
                                                    </span>
                                                )}
                                                {backup.status === 'gagal' && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                                                        Gagal
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap text-xs text-gray-700">
                                                {backup.creator ? backup.creator.name : 'Sistem Otomatis'}
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap text-xs text-gray-500 font-mono">
                                                {new Date(backup.created_at).toLocaleString('id-ID', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: '2-digit',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    second: '2-digit',
                                                })}
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap text-right text-xs">
                                                <div className="flex items-center justify-end gap-2">
                                                    <a
                                                        href={route('backups.download', backup.id)}
                                                        className="inline-flex items-center px-2.5 py-1.5 font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition shadow-sm"
                                                    >
                                                        <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                        </svg>
                                                        Unduh
                                                    </a>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteBackupId(backup.id)}
                                                        className="inline-flex items-center px-2.5 py-1.5 font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition shadow-sm"
                                                    >
                                                        <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                                            <svg className="w-10 h-10 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                            </svg>
                                            Belum ada arsip cadangan database. Klik tombol "Buat Cadangan Sekarang" untuk membuat berkas pertama.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {backups.links && backups.links.length > 3 && (
                        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50/50 flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                                Menampilkan <span className="font-medium text-gray-700">{backups.from || 0}</span> sampai{' '}
                                <span className="font-medium text-gray-700">{backups.to || 0}</span> dari{' '}
                                <span className="font-medium text-gray-700">{backups.total}</span> arsip
                            </div>
                            <div className="flex gap-1">
                                {backups.links.map((link, idx) => (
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

            {/* Modal Confirm Delete */}
            {deleteBackupId && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-gray-100 overflow-hidden transform transition-all">
                        <div className="px-6 py-4 border-b border-gray-200 bg-rose-50/50 flex items-center justify-between">
                            <h3 className="text-base font-bold text-rose-900 flex items-center gap-2">
                                <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Konfirmasi Hapus Cadangan
                            </h3>
                            <button
                                type="button"
                                onClick={() => setDeleteBackupId(null)}
                                className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="p-6 text-sm text-gray-600 space-y-2">
                            <p>
                                Apakah Anda yakin ingin menghapus berkas cadangan database ini dari penyimpanan server?
                            </p>
                            <p className="text-xs text-rose-600 font-semibold">
                                Berkas fisik .sql akan dihapus secara permanen dan tidak dapat dipulihkan kembali!
                            </p>
                        </div>
                        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setDeleteBackupId(null)}
                                disabled={isDeleting}
                                className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition shadow-sm"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleDeleteBackup}
                                disabled={isDeleting}
                                className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition disabled:opacity-50"
                            >
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus Cadangan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

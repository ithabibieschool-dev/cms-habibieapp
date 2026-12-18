import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination from '@/Components/Pagination';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';

interface BroadcastItem {
    id: number;
    title: string;
    target_audience: string;
    target_class_id: number | null;
    message_template: string;
    total_recipients: number;
    total_sent: number;
    total_failed: number;
    status: 'draft' | 'processing' | 'completed';
    created_at: string;
    sent_at: string | null;
    creator?: { id: number; name: string } | null;
    target_class?: { id: number; name: string } | null;
}

interface LogItem {
    id: number;
    whatsapp_broadcast_id: number | null;
    phone_number: string;
    recipient_name: string | null;
    recipient_type: string;
    message_type: string;
    message_body: string;
    status: 'queued' | 'sent' | 'failed';
    provider: string;
    error_message: string | null;
    sent_at: string | null;
    created_at: string;
    broadcast?: { id: number; title: string } | null;
}

interface Props extends PageProps {
    activeTab: 'broadcasts' | 'logs' | 'config';
    config: {
        provider: string;
        api_url: string;
        api_token: string;
        sender_number: string;
    };
    logs: {
        data: LogItem[];
        links?: any[];
        from?: number | null;
        to?: number | null;
        total?: number;
        current_page: number;
        last_page: number;
    };
    broadcasts: BroadcastItem[];
    classes: Array<{ id: number; name: string }>;
    filters: {
        status?: string;
        message_type?: string;
        search?: string;
    };
    stats: {
        total_messages: number;
        total_sent: number;
        total_failed: number;
        total_broadcasts: number;
    };
}

export default function WhatsappGatewayIndex({ activeTab = 'broadcasts', config, logs, broadcasts, classes, filters, stats }: Props) {
    const [currentTab, setCurrentTab] = useState<'broadcasts' | 'logs' | 'config'>(activeTab);
    const [showNewBroadcastModal, setShowNewBroadcastModal] = useState(false);

    // Form Siaran Baru
    const broadcastForm = useForm({
        title: '',
        target_audience: 'all_parents',
        target_class_id: '',
        message_template: 'Yth. Bapak/Ibu {name},\n\nPemberitahuan dari {school_name}:\n',
    });

    const handleBroadcastSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        broadcastForm.post(route('whatsapp-gateway.broadcasts.store'), {
            onSuccess: () => {
                setShowNewBroadcastModal(false);
                broadcastForm.reset();
            },
        });
    };

    const handleProcessBroadcast = (broadcastId: number) => {
        if (confirm('Apakah Anda yakin ingin memproses dan mengirimkan siaran pesan massal ini sekarang?')) {
            router.post(route('whatsapp-gateway.broadcasts.process', broadcastId));
        }
    };

    // Form Konfigurasi Gateway
    const configForm = useForm({
        whatsapp_provider: config.provider || 'mock_simulated',
        whatsapp_api_url: config.api_url || '',
        whatsapp_api_token: '',
        whatsapp_sender_number: config.sender_number || '',
    });

    const handleConfigSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        configForm.put(route('whatsapp-gateway.config.update'));
    };

    // Form Tes Kirim Pesan
    const testForm = useForm({
        phone: '',
        message: 'Halo, ini adalah pesan uji coba dari sistem WhatsApp Gateway Sekolah.',
    });

    const handleTestSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        testForm.post(route('whatsapp-gateway.test'), {
            onSuccess: () => testForm.reset('message'),
        });
    };

    return (
        <AuthenticatedLayout header={
            (usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen')
                ? undefined
                : <h2 className="text-xl font-bold text-slate-800">Integrasi WhatsApp Gateway & Saluran Siaran</h2>
        }>
            <Head title="WhatsApp Gateway & Siaran Massal" />

            <div className={(usePage<PageProps>().props.activeTemplate?.slug === 'fm27' || usePage<PageProps>().props.activeTemplate?.layout_shell === 'dual-topbar-widescreen')
                ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none'
                : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'
            }>
                {/* 4 KPI Ringkasan */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Total Pesan Diproses</span>
                        <div className="text-2xl font-extrabold text-slate-800 mt-1">{stats.total_messages}</div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <span className="text-xs font-semibold text-emerald-600 uppercase">Berhasil Terkirim</span>
                        <div className="text-2xl font-extrabold text-emerald-600 mt-1">{stats.total_sent}</div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <span className="text-xs font-semibold text-rose-600 uppercase">Gagal / Ditolak</span>
                        <div className="text-2xl font-extrabold text-rose-600 mt-1">{stats.total_failed}</div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                        <span className="text-xs font-semibold text-indigo-600 uppercase">Status Gateway</span>
                        <div className="mt-1 flex items-center gap-1.5 font-bold text-sm text-indigo-700">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            {config.provider === 'mock_simulated' ? 'Mock (Simulasi)' : config.provider}
                        </div>
                    </div>
                </div>

                {/* Tab Switcher */}
                <div className="flex border-b border-slate-200">
                    <button
                        type="button"
                        onClick={() => setCurrentTab('broadcasts')}
                        className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
                            currentTab === 'broadcasts'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        📢 Siaran Massal (Broadcast)
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentTab('logs')}
                        className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
                            currentTab === 'logs'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        📋 Log Pesan Keluar ({stats.total_messages})
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentTab('config')}
                        className={`py-3 px-6 text-sm font-bold border-b-2 transition ${
                            currentTab === 'config'
                                ? 'border-indigo-600 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        ⚙️ Konfigurasi Gateway & Tes
                    </button>
                </div>

                {/* TAB 1: SIARAN MASSAL (BROADCAST) */}
                {currentTab === 'broadcasts' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-slate-800">Kampanye Siaran Pengumuman Massal</h3>
                                <p className="text-xs text-slate-500">
                                    Kirimkan pengumuman edaran libur, jadwal ujian, atau agenda yayasan sekaligus ke nomor WhatsApp wali murid.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowNewBroadcastModal(true)}
                                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-sm transition"
                            >
                                + Buat Siaran Baru
                            </button>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-slate-600">
                                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase">
                                        <tr>
                                            <th className="py-3 px-4">Judul Kampanye</th>
                                            <th className="py-3 px-4">Target Audiens</th>
                                            <th className="py-3 px-4 text-center">Estimasi Penerima</th>
                                            <th className="py-3 px-4 text-center">Terkirim / Gagal</th>
                                            <th className="py-3 px-4 text-center">Status</th>
                                            <th className="py-3 px-4 text-center">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {broadcasts.length > 0 ? (
                                            broadcasts.map((b) => (
                                                <tr key={b.id} className="hover:bg-slate-50/50">
                                                    <td className="py-3.5 px-4">
                                                        <div className="font-bold text-slate-900">{b.title}</div>
                                                        <div className="text-[11px] text-slate-400">
                                                            Dibuat oleh: {b.creator?.name || 'Admin'} •{' '}
                                                            {new Date(b.created_at).toLocaleDateString('id-ID')}
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        <span className="font-semibold text-slate-800 capitalize">
                                                            {b.target_audience === 'all_parents'
                                                                ? 'Seluruh Orang Tua Murid'
                                                                : b.target_audience === 'class_parents'
                                                                ? `Orang Tua Kelas ${b.target_class?.name || ''}`
                                                                : b.target_audience}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center font-bold text-slate-700">
                                                        {b.total_recipients} kontak
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <span className="text-emerald-600 font-bold">{b.total_sent}</span> /{' '}
                                                        <span className="text-rose-600 font-bold">{b.total_failed}</span>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        <span
                                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                                                b.status === 'completed'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : b.status === 'processing'
                                                                    ? 'bg-blue-100 text-blue-800 animate-pulse'
                                                                    : 'bg-amber-100 text-amber-800'
                                                            }`}
                                                        >
                                                            {b.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        {b.status !== 'completed' ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleProcessBroadcast(b.id)}
                                                                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
                                                            >
                                                                Kirimkan Sekarang
                                                            </button>
                                                        ) : (
                                                            <span className="text-xs text-slate-400">Selesai</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={6} className="text-center py-8 text-slate-400">
                                                    Belum ada kampanye siaran pengumuman.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: LOG PESAN KELUAR */}
                {currentTab === 'logs' && (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                            <div>
                                <h3 className="text-sm font-bold text-slate-800">Riwayat Pesan Terkirim Otomatis</h3>
                                <p className="text-xs text-slate-500">Mencakup notifikasi presensi scan harian, pengingat tagihan SPP, dan siaran massal.</p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs text-slate-600">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase">
                                    <tr>
                                        <th className="py-3 px-4">Tujuan & Penerima</th>
                                        <th className="py-3 px-4">Jenis Pesan</th>
                                        <th className="py-3 px-4">Cuplikan Isi Pesan</th>
                                        <th className="py-3 px-4 text-center">Status</th>
                                        <th className="py-3 px-4">Waktu Terkirim</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {logs.data.length > 0 ? (
                                        logs.data.map((log) => {
                                            const typeLabel =
                                                log.message_type === 'attendance_alert'
                                                    ? 'Presensi Harian'
                                                    : log.message_type === 'tuition_reminder'
                                                    ? 'Tagihan SPP'
                                                    : log.message_type === 'broadcast'
                                                    ? 'Siaran Massal'
                                                    : 'Pemberitahuan Sistem';

                                            return (
                                                <tr key={log.id} className="hover:bg-slate-50/50">
                                                    <td className="py-3 px-4">
                                                        <div className="font-bold text-slate-800">{log.recipient_name || 'Wali Murid'}</div>
                                                        <div className="font-mono text-slate-500 text-[11px]">{log.phone_number}</div>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-slate-100 text-slate-700 uppercase">
                                                            {typeLabel}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4 max-w-xs truncate text-slate-700" title={log.message_body}>
                                                        {log.message_body}
                                                    </td>
                                                    <td className="py-3 px-4 text-center">
                                                        <span
                                                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                                                                log.status === 'sent'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : log.status === 'failed'
                                                                    ? 'bg-rose-100 text-rose-800'
                                                                    : 'bg-amber-100 text-amber-800'
                                                            }`}
                                                        >
                                                            {log.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4 text-slate-500 text-[11px]">
                                                        {new Date(log.created_at).toLocaleString('id-ID')}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="text-center py-8 text-slate-400">
                                                Belum ada catatan log pesan keluar.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <Pagination
                            links={logs.links}
                            from={logs.from}
                            to={logs.to}
                            total={logs.total}
                            currentPage={logs.current_page}
                            lastPage={logs.last_page}
                            itemLabel="log pesan"
                        />
                    </div>
                )}

                {/* TAB 3: KONFIGURASI GATEWAY & TES */}
                {currentTab === 'config' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Pengaturan Gateway */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                            <div className="border-b border-slate-100 pb-3">
                                <h3 className="text-sm font-bold text-slate-800">Pengaturan Driver WhatsApp Gateway</h3>
                                <p className="text-xs text-slate-500">
                                    Dukungan integrasi vendor penyedia API WhatsApp (Fonnte, WPPConnect, Baileys, atau Webhook Kustom).
                                </p>
                            </div>

                            <form onSubmit={handleConfigSubmit} className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">Penyedia Driver (Provider)</label>
                                    <select
                                        value={configForm.data.whatsapp_provider}
                                        onChange={(e) => configForm.setData('whatsapp_provider', e.target.value)}
                                        className="w-full text-xs rounded-xl border-slate-200"
                                    >
                                        <option value="mock_simulated">Mock Simulated (Pengujian Lokal / Otomatis Sukses)</option>
                                        <option value="fonnte">Fonnte (API Gateway Indonesia)</option>
                                        <option value="wppconnect">WPPConnect / Baileys Self-Hosted</option>
                                        <option value="generic_webhook">Custom Webhook REST API</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">API Endpoint URL</label>
                                    <input
                                        type="url"
                                        value={configForm.data.whatsapp_api_url}
                                        onChange={(e) => configForm.setData('whatsapp_api_url', e.target.value)}
                                        placeholder="https://api.fonnte.com/send atau endpoint server Anda"
                                        className="w-full text-xs rounded-xl border-slate-200"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">API Token / Secret Key</label>
                                    <input
                                        type="password"
                                        value={configForm.data.whatsapp_api_token}
                                        onChange={(e) => configForm.setData('whatsapp_api_token', e.target.value)}
                                        placeholder="Masukkan token API baru (kosongkan jika tidak diubah)"
                                        className="w-full text-xs rounded-xl border-slate-200"
                                    />
                                    {config.api_token && (
                                        <p className="text-[11px] text-slate-400 mt-1">Token tersimpan saat ini: {config.api_token}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">Nomor WhatsApp Pengirim Sekolah</label>
                                    <input
                                        type="text"
                                        value={configForm.data.whatsapp_sender_number}
                                        onChange={(e) => configForm.setData('whatsapp_sender_number', e.target.value)}
                                        placeholder="Contoh: 6281234567890"
                                        className="w-full text-xs rounded-xl border-slate-200"
                                    />
                                </div>

                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={configForm.processing}
                                        className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                                    >
                                        {configForm.processing ? 'Menyimpan...' : 'Simpan Pengaturan Gateway'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Uji Coba Pengiriman Pesan Langsung */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                            <div className="border-b border-slate-100 pb-3">
                                <h3 className="text-sm font-bold text-slate-800">Uji Coba Pengiriman Pesan Instan</h3>
                                <p className="text-xs text-slate-500">
                                    Kirim pesan tes langsung ke nomor penguji untuk memverifikasi sambungan gateway aktif.
                                </p>
                            </div>

                            <form onSubmit={handleTestSubmit} className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">Nomor WhatsApp Tujuan</label>
                                    <input
                                        type="text"
                                        required
                                        value={testForm.data.phone}
                                        onChange={(e) => testForm.setData('phone', e.target.value)}
                                        placeholder="081234567890 atau 62812..."
                                        className="w-full text-xs rounded-xl border-slate-200"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">Isi Pesan Uji</label>
                                    <textarea
                                        rows={4}
                                        required
                                        value={testForm.data.message}
                                        onChange={(e) => testForm.setData('message', e.target.value)}
                                        className="w-full text-xs rounded-xl border-slate-200"
                                    />
                                </div>

                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={testForm.processing}
                                        className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                                    >
                                        {testForm.processing ? 'Mengirim...' : 'Kirim Pesan Tes'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL BUAT SIARAN BARU */}
            {showNewBroadcastModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-base font-bold text-slate-900">Buat Kampanye Siaran WhatsApp Baru</h3>
                            <p className="text-xs text-slate-500">
                                Gunakan tag variabel <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-bold">{'{name}'}</code> untuk nama wali murid dan <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-bold">{'{school_name}'}</code> untuk nama sekolah.
                            </p>
                        </div>

                        <form onSubmit={handleBroadcastSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Judul Kampanye Siaran</label>
                                <input
                                    type="text"
                                    required
                                    value={broadcastForm.data.title}
                                    onChange={(e) => broadcastForm.setData('title', e.target.value)}
                                    placeholder="Contoh: Pengumuman Jadwal Penilaian Akhir Semester"
                                    className="w-full text-xs rounded-xl border-slate-200"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Target Audiens Penerima</label>
                                <select
                                    value={broadcastForm.data.target_audience}
                                    onChange={(e) => broadcastForm.setData('target_audience', e.target.value)}
                                    className="w-full text-xs rounded-xl border-slate-200"
                                >
                                    <option value="all_parents">Seluruh Orang Tua / Wali Siswa Aktif</option>
                                    <option value="class_parents">Orang Tua / Wali Kelas Tertentu</option>
                                    <option value="all_teachers">Seluruh Guru & Pendidik</option>
                                </select>
                            </div>

                            {broadcastForm.data.target_audience === 'class_parents' && (
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 block mb-1">Pilih Rombel Kelas Target</label>
                                    <select
                                        value={broadcastForm.data.target_class_id}
                                        onChange={(e) => broadcastForm.setData('target_class_id', e.target.value)}
                                        className="w-full text-xs rounded-xl border-slate-200"
                                        required
                                    >
                                        <option value="">-- Pilih Kelas --</option>
                                        {classes.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Template Pesan WhatsApp</label>
                                <textarea
                                    rows={5}
                                    required
                                    value={broadcastForm.data.message_template}
                                    onChange={(e) => broadcastForm.setData('message_template', e.target.value)}
                                    className="w-full text-xs rounded-xl border-slate-200"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowNewBroadcastModal(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={broadcastForm.processing}
                                    className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                                >
                                    {broadcastForm.processing ? 'Menyimpan...' : 'Simpan Draf Siaran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}


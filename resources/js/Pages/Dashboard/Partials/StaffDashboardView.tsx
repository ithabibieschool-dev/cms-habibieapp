import { Employee } from '@/types';
import { Link } from '@inertiajs/react';

export interface KaryawanStats {
    employee: Employee | null;
    today_attendance: { id: number; status: string; check_in?: string | null } | null;
    month_present_count: number;
    month_sick_count: number;
    month_leave_count: number;
    total_active_staff: number;
    staff_checked_in_today: number;
}

interface StaffDashboardViewProps {
    user: any;
    karyawanData: KaryawanStats;
    schoolName: string;
    startTime: string;
    lateTolerance: number;
}

export default function StaffDashboardView({
    user,
    karyawanData,
    schoolName,
    startTime,
    lateTolerance,
}: StaffDashboardViewProps) {
    const isCheckedIn = Boolean(karyawanData.today_attendance?.check_in);

    const staffAppCards = [
        {
            title: 'Presensi & Kehadiran Staf',
            description: 'Rekam jam masuk, presensi pulang, dan riwayat kehadiran kerja bulanan',
            icon: '⏰',
            badge: `${karyawanData.month_present_count} Hari Hadir Bulan Ini`,
            badgeColor: 'bg-emerald-100 text-emerald-800',
            href: route('employee-attendances.index'),
            buttonText: 'Catat / Lihat Presensi',
        },
        {
            title: 'Direktori Pegawai & Guru',
            description: 'Daftar pendidik dan tenaga kependidikan lengkap dengan kontak & divisi',
            icon: '👥',
            badge: `${karyawanData.total_active_staff} Rekan Kerja`,
            badgeColor: 'bg-brand-light text-brand-primary',
            href: route('employees.index'),
            buttonText: 'Buka Direktori',
        },
        {
            title: 'Sarana, Prasarana & Fasilitas',
            description: 'Manajemen inventaris aset sekolah, ketersediaan ruangan dan sarpras',
            icon: '📦',
            badge: 'Inventaris & Sarpras',
            badgeColor: 'bg-purple-100 text-purple-800',
            href: route('inventories.index'),
            buttonText: 'Kelola Fasilitas',
        },
        {
            title: 'Keuangan & Layanan SPP',
            description: 'Pencatatan pembayaran tagihan sekolah, kuitansi digital dan kas operasional',
            icon: '💳',
            badge: 'Keuangan & Kas',
            badgeColor: 'bg-sky-100 text-sky-800',
            href: route('billing.index'),
            buttonText: 'Layanan Keuangan',
        },
    ];

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* 1. Welcome Hero Banner Staf */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-dark via-[#004B82] to-accent-cyan p-6 sm:p-7 text-white shadow-xs">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                            <span>Staf Tata Usaha & Operasional</span>
                            <span>•</span>
                            <span>Jam Kerja: {startTime} WIB</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                            Selamat Bertugas, {user.name}! 💼
                        </h1>
                        <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
                            Dukung kelancaran layanan prima dan operasional terpadu di {schoolName}. Pilih aplikasi kerja Anda di bawah ini.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <Link
                            href={route('employee-attendances.index')}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xs transition min-h-[44px] ${
                                isCheckedIn
                                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 hover:bg-emerald-500/30'
                                    : 'bg-white text-brand-dark hover:bg-brand-light hover:text-brand-primary'
                            }`}
                        >
                            <span>{isCheckedIn ? '✓ Sudah Presensi Masuk' : '⏰ Catat Presensi Saya'}</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* 2. Ringkasan Status Presensi Hari Ini */}
            <div className="rounded-2xl border border-line-subtle bg-white p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand-primary text-lg">
                        📌
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-ink-main">Status Presensi Masuk Hari Ini</h4>
                        <p className="text-xs text-ink-muted mt-0.5">
                            {isCheckedIn
                                ? `Tercatat hadir pada pukul ${karyawanData.today_attendance?.check_in || startTime} WIB`
                                : 'Anda belum merekam presensi masuk hari ini'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                    <span className={`px-3 py-1 rounded-full font-semibold ${
                        isCheckedIn ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                        {isCheckedIn ? 'Hadir Tepat Waktu' : 'Belum Check-In'}
                    </span>
                </div>
            </div>

            {/* 3. App Launcher Cards Staf */}
            <div>
                <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-sm font-bold text-ink-main flex items-center gap-2">
                        <span>🏢</span>
                        <span>Aplikasi & Ruang Kerja Staf</span>
                    </h3>
                    <span className="text-xs text-ink-muted">Akses cepat tugas operasional</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
                    {staffAppCards.map((card, idx) => (
                        <Link
                            key={idx}
                            href={card.href}
                            className="group flex flex-col justify-between p-5 rounded-2xl bg-white border border-line-subtle shadow-2xs hover:shadow-md hover:border-brand-sky hover:-translate-y-0.5 transition-all duration-200"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-2xl p-2.5 rounded-xl bg-slate-50 group-hover:bg-brand-light transition">
                                        {card.icon}
                                    </span>
                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${card.badgeColor}`}>
                                        {card.badge}
                                    </span>
                                </div>
                                <h4 className="text-base font-bold text-ink-main group-hover:text-brand-primary transition">
                                    {card.title}
                                </h4>
                                <p className="mt-1 text-xs text-ink-muted leading-relaxed line-clamp-2">
                                    {card.description}
                                </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-line-subtle flex items-center justify-between text-xs font-semibold text-brand-primary group-hover:text-brand-dark">
                                <span>{card.buttonText}</span>
                                <span className="transform group-hover:translate-x-1 transition duration-200">&rarr;</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}

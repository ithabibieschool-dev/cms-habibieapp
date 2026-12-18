import { ParentPortalOverview, Student } from '@/types';
import { Link } from '@inertiajs/react';

export interface OrangTuaStats {
    available_children: Student[];
    active_child_overview: ParentPortalOverview | null;
}

interface ParentDashboardViewProps {
    user: any;
    orangTuaData: OrangTuaStats;
    schoolName: string;
    formatCurrency: (amount: number) => string;
}

export default function ParentDashboardView({
    user,
    orangTuaData,
    schoolName,
    formatCurrency,
}: ParentDashboardViewProps) {
    const ov = orangTuaData.active_child_overview;

    const parentAppCards = [
        {
            title: 'Informasi SPP & Pembayaran',
            description: 'Status SPP bulanan, rincian pos tagihan, dan bukti kuitansi digital',
            icon: '💳',
            badge: ov?.billing.total_arrears && ov.billing.total_arrears > 0 ? `Tunggakan ${formatCurrency(ov.billing.total_arrears)}` : 'Lunas (Tidak Ada Tunggakan)',
            badgeColor: ov?.billing.total_arrears && ov.billing.total_arrears > 0 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800',
            href: route('parent-portal.index'),
            buttonText: 'Rincian Pembayaran',
        },
        {
            title: 'Kehadiran Sekolah Ananda',
            description: 'Catatan presensi masuk harian, sakit, izin, dan persentase kehadiran',
            icon: '🕒',
            badge: ov?.attendance ? `${ov.attendance.present} Hari Hadir` : 'Rekap Presensi',
            badgeColor: 'bg-emerald-100 text-emerald-800',
            href: route('parent-portal.index'),
            buttonText: 'Pantau Kehadiran',
        },
        {
            title: 'Capaian Nilai & Laporan Belajar',
            description: 'Umpan balik pendidik, skor tugas berkala, dan evaluasi capaian rapor',
            icon: '📈',
            badge: ov?.academics.average_score && ov.academics.average_score > 0 ? `Rata-rata: ${ov.academics.average_score}` : 'Evaluasi Belajar',
            badgeColor: 'bg-brand-light text-brand-primary',
            href: route('parent-portal.index'),
            buttonText: 'Tinjau Nilai',
        },
        {
            title: 'Galeri Karya & Portofolio Anak',
            description: 'Dokumentasi karya mandiri, projek kelas, dan piagam prestasi ananda',
            icon: '🎨',
            badge: `${ov?.portfolios.total_approved || 0} Karya Tervalidasi`,
            badgeColor: 'bg-purple-100 text-purple-800',
            href: route('parent-portal.index'),
            buttonText: 'Lihat Karya',
        },
        {
            title: 'Bimbingan & Konseling Sekolah',
            description: 'Catatan konsultasi wali kelas, guru pendamping, dan guru BK',
            icon: '💬',
            badge: 'Wali Kelas & Konselor',
            badgeColor: 'bg-sky-100 text-sky-800',
            href: route('parent-portal.index'),
            buttonText: 'Hubungi Sekolah',
        },
    ];

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* 1. Welcome Hero Banner Orang Tua */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-dark via-[#004B82] to-accent-cyan p-6 sm:p-7 text-white shadow-xs">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                            <span>Portal Orang Tua / Wali Murid</span>
                            <span>•</span>
                            <span>{schoolName}</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                            Selamat Datang, Bapak/Ibu {user.name}! 👨‍👩‍👧
                        </h1>
                        <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
                            Pantau proses belajar, rekap absensi, dan administrasi sekolah putra-putri Anda dengan mudah dan transparan.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <Link
                            href={route('parent-portal.index')}
                            className="inline-flex items-center gap-2 bg-white text-brand-dark hover:bg-brand-light hover:text-brand-primary px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xs transition min-h-[44px]"
                        >
                            <span>Buka Portal Lengkap &rarr;</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* 2. Profil Ringkas Anak Terpilih */}
            {ov ? (
                <div className="rounded-2xl border border-line-subtle bg-white p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-light text-brand-primary border border-brand-sky font-bold text-base shadow-2xs">
                            {ov.student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="text-sm sm:text-base font-bold text-ink-main">{ov.student.name}</h4>
                                <span className="rounded-md bg-slate-100 px-2 py-0.2 text-[10px] font-semibold text-slate-600 capitalize">
                                    {ov.student.learning_type}
                                </span>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">
                                NISN: <strong>{ov.student.nisn || '-'}</strong> • Kelas: <strong>{ov.student.current_class?.name || 'Reguler'}</strong>
                            </p>
                        </div>
                    </div>

                    {orangTuaData.available_children.length > 1 && (
                        <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-line-subtle">
                            <span className="text-xs text-ink-muted">Pilih Anak:</span>
                            <div className="flex gap-1.5">
                                {orangTuaData.available_children.map((child) => (
                                    <Link
                                        key={child.id}
                                        href={route('dashboard', { student_id: child.id })}
                                        className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                                            child.id === ov.student.id
                                                ? 'bg-brand-primary text-white shadow-2xs'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        {child.name.split(' ')[0]}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl border border-line-subtle bg-white p-6 text-center text-xs text-ink-muted">
                    Belum ada data siswa yang tertaut dengan akun wali murid ini.
                </div>
            )}

            {/* 3. App Launcher Cards Orang Tua */}
            <div>
                <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-sm font-bold text-ink-main flex items-center gap-2">
                        <span>🌟</span>
                        <span>Fitur & Layanan Wali Murid</span>
                    </h3>
                    <span className="text-xs text-ink-muted">Akses informasi dalam 1 klik</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {parentAppCards.map((card, idx) => (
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

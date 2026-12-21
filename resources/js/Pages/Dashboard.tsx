import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { hasRole } from '@/Utils/authorization';
import { Head, router, usePage } from '@inertiajs/react';
import React, { Suspense, useState } from 'react';
import AdminDashboardView, { AdminStats } from './Dashboard/Partials/AdminDashboardView';
import FinanceGovDashboardView, { FinanceGovStats } from './Dashboard/Partials/FinanceGovDashboardView';
import ItDashboardView, { ItStats } from './Dashboard/Partials/ItDashboardView';
import KepalaTuDashboardView, { KepalaTuStats } from './Dashboard/Partials/KepalaTuDashboardView';
import LeaderDashboardView, { LeaderStats } from './Dashboard/Partials/LeaderDashboardView';
import NonFinanceGovDashboardView, { NonFinanceGovStats } from './Dashboard/Partials/NonFinanceGovDashboardView';
import ParentDashboardView, { OrangTuaStats } from './Dashboard/Partials/ParentDashboardView';
import PartnerDashboardView, { PartnerStats } from './Dashboard/Partials/PartnerDashboardView';
import StaffDashboardView, { KaryawanStats } from './Dashboard/Partials/StaffDashboardView';
import StudentDashboardView, { SiswaStats } from './Dashboard/Partials/StudentDashboardView';
import SupportTeacherDashboardView, { SupportTeacherStats } from './Dashboard/Partials/SupportTeacherDashboardView';
import TeacherDashboardView, { GuruStats } from './Dashboard/Partials/TeacherDashboardView';
import VicePrincipalDashboardView, { VicePrincipalStats } from './Dashboard/Partials/VicePrincipalDashboardView';

const LazyFm27AdminPortalView = React.lazy(() => import('./Dashboard/Partials/Fm27AdminPortalView'));
const LazyCustomHtmlSlotPortalView = React.lazy(() => import('./Dashboard/Partials/CustomHtmlSlotPortalView'));

type DashboardRoleView =
    | 'Leader'
    | 'Divisi IT'
    | 'Admin'
    | 'Kepala TU'
    | 'Wakil Kepala Sekolah'
    | 'Tata Kelola Non-Keuangan'
    | 'Tata Kelola Keuangan'
    | 'Guru'
    | 'Guru Support'
    | 'Mitra Les'
    | 'Karyawan'
    | 'Orang Tua'
    | 'Siswa';

interface DashboardProps extends PageProps {
    dashboardData: {
        leader?: LeaderStats;
        it?: ItStats;
        admin?: AdminStats;
        kepala_tu?: KepalaTuStats;
        wakasek?: VicePrincipalStats;
        non_finance_gov?: NonFinanceGovStats;
        finance_gov?: FinanceGovStats;
        guru?: GuruStats;
        guru_support?: SupportTeacherStats;
        mitra_les?: PartnerStats;
        karyawan?: KaryawanStats;
        orang_tua?: OrangTuaStats;
        siswa?: SiswaStats;
    };
    activeRole: DashboardRoleView;
    availableRoles: string[];
    userRole: string;
}

export default function Dashboard({
    dashboardData,
    activeRole: initialRole,
    availableRoles,
    userRole,
}: DashboardProps) {
    const { auth, systemSettings, activeTemplate } = usePage<PageProps>().props;
    const user = auth.user;

    const [activeRoleView, setActiveRoleView] = useState<DashboardRoleView>(initialRole);
    const [isLoadingRole, setIsLoadingRole] = useState(false);

    const isSuperadminUser = hasRole(user, 'Superadmin') || userRole === 'Superadmin';

    const roleKeyMap: Record<DashboardRoleView, keyof DashboardProps['dashboardData']> = {
        Leader: 'leader',
        'Divisi IT': 'it',
        Admin: 'admin',
        'Kepala TU': 'kepala_tu',
        'Wakil Kepala Sekolah': 'wakasek',
        'Tata Kelola Non-Keuangan': 'non_finance_gov',
        'Tata Kelola Keuangan': 'finance_gov',
        Guru: 'guru',
        'Guru Support': 'guru_support',
        'Mitra Les': 'mitra_les',
        Karyawan: 'karyawan',
        'Orang Tua': 'orang_tua',
        Siswa: 'siswa',
    };

    const handleRoleChange = (role: DashboardRoleView) => {
        setActiveRoleView(role);
        const key = roleKeyMap[role];
        if (isSuperadminUser && !dashboardData[key]) {
            setIsLoadingRole(true);
            router.get(
                route('dashboard'),
                { role },
                {
                    preserveState: true,
                    preserveScroll: true,
                    only: ['dashboardData', 'activeRole'],
                    onFinish: () => setIsLoadingRole(false),
                }
            );
        }
    };

    const schoolName = systemSettings?.school_name || 'Sekolah Terpadu Bangsa';
    const schoolNpsn = systemSettings?.school_npsn || '10203040';
    const schoolAddress = systemSettings?.school_address || 'Jl. Pendidikan No. 123, Nusantara';
    const schoolPhone = systemSettings?.school_phone || '(021) 7890123';
    const schoolEmail = systemSettings?.school_email || 'info@sekolah.sch.id';
    const schoolLogoUrl = systemSettings?.school_logo_url || null;
    const startTime = systemSettings?.school_start_time || '07:00';
    const lateTolerance = systemSettings?.attendance_late_tolerance ?? 15;

    const portalLayout = activeTemplate?.portal_layout || 'modern-app-launcher';
    const isFm27 = portalLayout === 'fm27-split-workspace' || activeTemplate?.slug === 'fm27';
    const isCustomSlots = portalLayout === 'custom-html-slots';

    const featureLms = Boolean(systemSettings?.feature_lms);
    const featureHomeschooling = Boolean(systemSettings?.feature_homeschooling);
    const featureCbt = Boolean(systemSettings?.feature_cbt);

    const currentDateFormatted = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(new Date());

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const roleMeta: Record<DashboardRoleView, { buttonLabel: string; title: string; subtitle: string }> = {
        Leader: {
            buttonLabel: '👑 Leader',
            title: 'Dasbor Eksekutif Leader (Helicopter View)',
            subtitle: 'Ringkasan arus kas, kapasitas CRM, dan persetujuan strategis lintas kampus',
        },
        'Divisi IT': {
            buttonLabel: '🖥️ Divisi IT',
            title: 'Dasbor Telemetri & Infrastruktur IT',
            subtitle: 'Pemantauan master data, matriks RBAC, backup database, dan audit trail',
        },
        Admin: {
            buttonLabel: '🏢 Admin',
            title: 'Dasbor Kendali Administrator',
            subtitle: `Pusat kendali operasional, finansial, dan audit sistem ${schoolName}`,
        },
        'Kepala TU': {
            buttonLabel: '📋 Kepala TU',
            title: 'Dasbor Tata Usaha (Kepala TU)',
            subtitle: 'Pengelolaan terpadu Finance, Siswa, SDM, Akademik, Persuratan & Layanan Orang Tua',
        },
        'Wakil Kepala Sekolah': {
            buttonLabel: '🧭 Wakasek',
            title: 'Dasbor Koordinator Tim Guru (Wakasek)',
            subtitle: 'Orkestrasi tim guru, beban ajar, kurikulum, dan tinjauan HS Planning',
        },
        'Tata Kelola Non-Keuangan': {
            buttonLabel: '🗂️ Non-Keuangan',
            title: 'Dasbor Tata Kelola Non-Keuangan',
            subtitle: 'Pengelolaan kesiswaan, akademik, SDM, presensi, dan administrasi persuratan',
        },
        'Tata Kelola Keuangan': {
            buttonLabel: '💳 Keuangan',
            title: 'Dasbor Tata Kelola Keuangan',
            subtitle: 'Pengelolaan tagihan SPP, kas masuk/keluar, penggajian, dan laporan keuangan',
        },
        Guru: {
            buttonLabel: '👨‍🏫 Guru',
            title: 'Dasbor Akademik & Mengajar Guru',
            subtitle: 'Manajemen materi ajar, nilai siswa, bimbingan, dan rombel binaan',
        },
        'Guru Support': {
            buttonLabel: '🤝 Guru Support',
            title: 'Dasbor Guru Support & Pendampingan',
            subtitle: 'Pendampingan belajar individual, IEP, dan catatan observasi harian',
        },
        'Mitra Les': {
            buttonLabel: '🎯 Mitra Les',
            title: 'Portal Mitra Les & Ekstrakurikuler',
            subtitle: 'Jadwal kelas mitra, presensi latihan, dan progres keterampilan siswa',
        },
        Karyawan: {
            buttonLabel: '💼 Karyawan',
            title: 'Dasbor Operasional & Staf',
            subtitle: 'Presensi harian, administrasi kantor, dan layanan operasional sekolah',
        },
        'Orang Tua': {
            buttonLabel: '👨‍👩‍👧 Orang Tua',
            title: 'Portal Pemantauan Orang Tua / Wali',
            subtitle: 'Pantau perkembangan belajar, absensi, portofolio, dan tagihan SPP anak',
        },
        Siswa: {
            buttonLabel: '🎓 Siswa',
            title: 'Dasbor Belajar Siswa',
            subtitle: 'Akses materi pembelajaran mandiri, tugas aktif, dan portofolio karya',
        },
    };

    const switcherRoles: DashboardRoleView[] = (
        Array.isArray(availableRoles) && availableRoles.length > 0
            ? availableRoles.filter((r): r is DashboardRoleView => r in roleKeyMap)
            : (Object.keys(roleKeyMap) as DashboardRoleView[])
    );

    const roleSwitcherNode = isSuperadminUser ? (
        <div
            className={
                isFm27
                    ? 'fm-panel px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2 shrink-0'
                    : 'rounded-2xl border border-brand-sky bg-white p-3.5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3'
            }
        >
            <div className="flex items-center gap-2">
                <span
                    className={
                        isFm27
                            ? 'text-[10.5px] font-extrabold uppercase tracking-wider text-gray-800 bg-[#D8DDE3] px-2 py-0.5 rounded border border-gray-400'
                            : 'text-xs font-bold uppercase tracking-wider text-brand-primary bg-brand-light px-2.5 py-1 rounded-lg border border-brand-sky'
                    }
                >
                    Role Switcher:
                </span>
                <span className="text-[11px] text-ink-muted hidden md:inline">
                    Beralih pratinjau tampilan sesuai peran pengguna:
                </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
                {switcherRoles.map((role) => {
                    const isCurrent = activeRoleView === role;
                    const isCurrentLoading = isCurrent && isLoadingRole;
                    return (
                        <button
                            key={role}
                            type="button"
                            disabled={isLoadingRole}
                            onClick={() => handleRoleChange(role)}
                            className={
                                isFm27
                                    ? `px-2.5 py-1 text-[11px] font-bold rounded transition-all inline-flex items-center gap-1 ${
                                          isCurrent
                                              ? 'bg-[#1565D8] text-white shadow-2xs'
                                              : 'bg-[#E2E6EC] text-gray-800 hover:bg-[#D5DBE3] border border-[#B5BDC6]'
                                      }`
                                    : `px-3.5 py-2 text-xs font-medium min-h-[36px] rounded-xl transition-all inline-flex items-center gap-1.5 ${
                                          isCurrent
                                              ? 'bg-brand-primary hover:bg-brand-dark text-white shadow-2xs font-semibold'
                                              : 'bg-slate-100 text-slate-700 hover:bg-brand-light hover:text-brand-primary'
                                      } ${isLoadingRole ? 'opacity-80' : ''}`
                            }
                        >
                            {isCurrentLoading && (
                                <svg className="animate-spin -ml-0.5 mr-1 h-3 w-3 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            )}
                            {roleMeta[role]?.buttonLabel ?? role}
                        </button>
                    );
                })}
            </div>
        </div>
    ) : null;

    return (
        <AuthenticatedLayout
            header={
                isFm27 || isCustomSlots ? undefined : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl sm:text-2xl font-bold leading-tight text-ink-main">
                                    {roleMeta[activeRoleView]?.title ?? `Dasbor ${activeRoleView}`}
                                </h2>
                                <span className="rounded-xl bg-brand-light px-2.5 py-1 text-xs font-semibold text-brand-primary border border-brand-sky">
                                    Mode: {activeRoleView}
                                </span>
                            </div>
                            <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                                {roleMeta[activeRoleView]?.subtitle ?? `Tampilan dasbor untuk peran ${activeRoleView}`}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-2 rounded-xl border border-line-subtle bg-white px-3.5 py-2 text-xs font-medium text-ink-muted shadow-2xs">
                                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                {currentDateFormatted}
                            </span>
                        </div>
                    </div>
                )
            }
        >
            <Head title={`Dasbor ${activeRoleView} - ${schoolName}`} />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {/* ROLE SWITCHER TAB (Jika bukan custom-html-slots yang sudah punya [slot:role-switcher]) */}
                {!isCustomSlots && roleSwitcherNode}

                {/* Indikator Loading On-Demand Role */}
                {isLoadingRole && !dashboardData[roleKeyMap[activeRoleView]] && (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-line-subtle shadow-2xs space-y-4 animate-pulse">
                        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-primary border-t-transparent" />
                        <div className="text-center">
                            <h3 className="text-sm font-semibold text-ink-main">Memuat Data Dasbor {activeRoleView}</h3>
                            <p className="text-xs text-ink-muted mt-0.5">Mengambil data secara efisien untuk peran {activeRoleView}...</p>
                        </div>
                    </div>
                )}

                {/* 1. TAMPILAN DASHBOARD: ADMIN / SUPERADMIN */}
                {activeRoleView === 'Admin' && dashboardData.admin && (
                    isCustomSlots ? (
                        <Suspense fallback={<div className="py-12 text-center text-xs text-slate-500">Memuat Template Portal...</div>}>
                            <LazyCustomHtmlSlotPortalView
                                user={user}
                                portalHtml={activeTemplate?.portal_html}
                                adminData={dashboardData.admin}
                                schoolName={schoolName}
                                schoolNpsn={schoolNpsn}
                                schoolAddress={schoolAddress}
                                formatCurrency={formatCurrency}
                                roleSwitcherNode={roleSwitcherNode}
                            />
                        </Suspense>
                    ) : isFm27 ? (
                        <Suspense fallback={<div className="py-12 text-center text-xs text-slate-500">Memuat Portal Taktis FM27...</div>}>
                            <LazyFm27AdminPortalView
                                user={user}
                                adminData={dashboardData.admin}
                                schoolName={schoolName}
                                schoolNpsn={schoolNpsn}
                                schoolAddress={schoolAddress}
                                schoolLogoUrl={schoolLogoUrl}
                                featureLms={featureLms}
                                featureHomeschooling={featureHomeschooling}
                                featureCbt={featureCbt}
                                formatCurrency={formatCurrency}
                            />
                        </Suspense>
                    ) : (
                        <AdminDashboardView
                            user={user}
                            adminData={dashboardData.admin}
                            schoolNpsn={schoolNpsn}
                            featureLms={featureLms}
                            featureHomeschooling={featureHomeschooling}
                            featureCbt={featureCbt}
                            formatCurrency={formatCurrency}
                        />
                    )
                )}

                {/* 1C. TAMPILAN DASHBOARD: KEPALA TU */}
                {activeRoleView === 'Kepala TU' && dashboardData.kepala_tu && (
                    <KepalaTuDashboardView user={user} stats={dashboardData.kepala_tu} />
                )}

                {/* TAMPILAN DASHBOARD: TATA KELOLA NON-KEUANGAN */}
                {activeRoleView === 'Tata Kelola Non-Keuangan' && dashboardData.non_finance_gov && (
                    <NonFinanceGovDashboardView user={user} stats={dashboardData.non_finance_gov} />
                )}

                {/* TAMPILAN DASHBOARD: TATA KELOLA KEUANGAN */}
                {activeRoleView === 'Tata Kelola Keuangan' && dashboardData.finance_gov && (
                    <FinanceGovDashboardView
                        user={user}
                        stats={dashboardData.finance_gov}
                        formatCurrency={formatCurrency}
                    />
                )}

                {/* 2. TAMPILAN DASHBOARD: GURU / PENDIDIK */}
                {activeRoleView === 'Guru' && dashboardData.guru && (
                    <TeacherDashboardView
                        user={user}
                        guruData={dashboardData.guru}
                        featureLms={featureLms}
                        featureCbt={featureCbt}
                    />
                )}

                {/* 3. TAMPILAN DASHBOARD: KARYAWAN / STAF ADMINISTRASI */}
                {activeRoleView === 'Karyawan' && dashboardData.karyawan && (
                    <StaffDashboardView
                        user={user}
                        karyawanData={dashboardData.karyawan}
                        schoolName={schoolName}
                        startTime={startTime}
                        lateTolerance={lateTolerance}
                    />
                )}

                {/* 4. TAMPILAN DASHBOARD: ORANG TUA / WALI MURID */}
                {activeRoleView === 'Orang Tua' && dashboardData.orang_tua && (
                    <ParentDashboardView
                        user={user}
                        orangTuaData={dashboardData.orang_tua}
                        schoolName={schoolName}
                        formatCurrency={formatCurrency}
                    />
                )}

                {/* 5. TAMPILAN DASHBOARD: SISWA / MURID */}
                {activeRoleView === 'Siswa' && dashboardData.siswa && (
                    <StudentDashboardView
                        user={user}
                        siswaData={dashboardData.siswa}
                        schoolName={schoolName}
                    />
                )}

                {/* 6. TAMPILAN DASHBOARD: LEADER */}
                {activeRoleView === 'Leader' && dashboardData.leader && (
                    <LeaderDashboardView stats={dashboardData.leader} />
                )}

                {/* 7. TAMPILAN DASHBOARD: DIVISI IT */}
                {activeRoleView === 'Divisi IT' && dashboardData.it && (
                    <ItDashboardView stats={dashboardData.it} />
                )}

                {/* 8. TAMPILAN DASHBOARD: WAKIL KEPALA SEKOLAH */}
                {activeRoleView === 'Wakil Kepala Sekolah' && dashboardData.wakasek && (
                    <VicePrincipalDashboardView stats={dashboardData.wakasek} />
                )}

                {/* 9. TAMPILAN DASHBOARD: GURU SUPPORT */}
                {activeRoleView === 'Guru Support' && dashboardData.guru_support && (
                    <SupportTeacherDashboardView user={user} stats={dashboardData.guru_support} />
                )}

                {/* 10. TAMPILAN DASHBOARD: MITRA LES */}
                {activeRoleView === 'Mitra Les' && dashboardData.mitra_les && (
                    <PartnerDashboardView stats={dashboardData.mitra_les} />
                )}

                {/* Info Identitas Instansi di Footer Dashboard (Hanya Mode Modern) */}
                {!isFm27 && (
                    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-4 text-xs text-gray-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <strong>{schoolName}</strong> (NPSN: {schoolNpsn}) • {schoolAddress}
                        </div>
                        <div>
                            Kontak: {schoolPhone} • {schoolEmail}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

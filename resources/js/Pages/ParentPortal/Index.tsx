import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { StudentPaymentItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import LeaveApplicationModal from './Partials/LeaveApplicationModal';
import ParentAcademicsTab from './Partials/ParentAcademicsTab';
import ParentAttendanceTab from './Partials/ParentAttendanceTab';
import ParentBillingTab from './Partials/ParentBillingTab';
import ParentOverviewTab from './Partials/ParentOverviewTab';
import ParentPortalHeader from './Partials/ParentPortalHeader';
import ParentPortalStatCards from './Partials/ParentPortalStatCards';
import ParentPortfoliosTab from './Partials/ParentPortfoliosTab';
import PaymentReceiptModal from './Partials/PaymentReceiptModal';
import { ParentPortalProps } from './types';

export default function ParentPortalIndex({
    availableStudents,
    activeStudentId,
    overview,
}: ParentPortalProps) {
    const { flash, systemSettings, activeTemplate } = usePage<any>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);
    const [showLeaveModal, setShowLeaveModal] = useState(false);
    const [selectedReceiptPayment, setSelectedReceiptPayment] =
        useState<StudentPaymentItem | null>(null);

    const [activeTab, setActiveTab] = useState<
        'overview' | 'attendance' | 'academics' | 'portfolios' | 'billing'
    >('overview');

    const handleSwitchChild = (studentId: number) => {
        router.get(
            route('parent-portal.index'),
            { student_id: studentId },
            { preserveState: true, preserveScroll: true }
        );
    };

    if (!overview || availableStudents.length === 0) {
        return (
            <AuthenticatedLayout
                header={
                    <h1 className="text-xl font-bold tracking-tight text-slate-900">
                        Portal Dasbor Orang Tua / Wali Murid
                    </h1>
                }
            >
                <Head title="Portal Orang Tua - Sistem Sekolah" />
                <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                        <svg
                            className="h-8 w-8"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                            />
                        </svg>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900">
                        Belum Ada Siswa Terhubung
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
                        Akun orang tua ini belum terhubung dengan data anak mana pun. Hubungi bagian tata usaha sekolah untuk mengaitkan akun Anda dengan NIS anak.
                    </p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const { student, attendance, academics, portfolios, iep, mentoring, billing, progress_reports, leaves } =
        overview;

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200 mb-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                            Portal Wali Murid
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                            Pantau Perkembangan Belajar Anak
                        </h1>
                        <p className="text-xs text-slate-500 sm:text-sm">
                            Informasi presensi kehadiran, nilai tugas, portofolio karya, IEP, dan status tagihan sekolah anak.
                        </p>
                    </div>
                </div>
                )
            }
        >
            <Head title={`Portal Wali Murid - ${student.name}`} />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8'}>
                {/* Flash Alert */}
                {flash?.success && !dismissFlash && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-emerald-800 shadow-2xs">
                        <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-sm font-medium">{flash.success}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-500 hover:text-emerald-700"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {flash?.error && !dismissFlash && (
                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-rose-800 shadow-2xs">
                        <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <span className="text-sm font-medium">{flash.error}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-rose-500 hover:text-rose-700"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* 1. Header & Profil Banner Anak Terpilih */}
                <ParentPortalHeader
                    student={student}
                    availableStudents={availableStudents}
                    activeStudentId={activeStudentId}
                    onSwitchChild={handleSwitchChild}
                    onOpenLeaveModal={() => setShowLeaveModal(true)}
                />

                {/* 2. Empat Kartu Indikator Utama */}
                <ParentPortalStatCards
                    attendance={attendance}
                    academics={academics}
                    portfolios={portfolios}
                    iep={iep}
                    billing={billing}
                />

                {/* 3. Tab Navigasi Detail */}
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('overview')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            activeTab === 'overview'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        Ringkasan & Mentoring
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('attendance')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            activeTab === 'attendance'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        Riwayat Presensi
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('academics')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            activeTab === 'academics'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        Nilai & Tugas
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('portfolios')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            activeTab === 'portfolios'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        Portofolio & IEP
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('billing')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            activeTab === 'billing'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        Tagihan & Kuitansi
                    </button>
                </div>

                {/* 4. Tab Content */}
                {/* TAB 1: OVERVIEW & MENTORING */}
                {activeTab === 'overview' && (
                    <ParentOverviewTab
                        mentoring={mentoring}
                        progressReports={progress_reports}
                    />
                )}

                {/* TAB 2: RIWAYAT PRESENSI */}
                {activeTab === 'attendance' && (
                    <ParentAttendanceTab
                        attendance={attendance}
                        leaves={leaves}
                        onOpenLeaveModal={() => setShowLeaveModal(true)}
                    />
                )}

                {/* TAB 3: NILAI & TUGAS */}
                {activeTab === 'academics' && (
                    <ParentAcademicsTab academics={academics} />
                )}

                {/* TAB 4: PORTOFOLIO & IEP */}
                {activeTab === 'portfolios' && (
                    <ParentPortfoliosTab iep={iep} portfolios={portfolios} />
                )}

                {/* TAB 5: TAGIHAN & KUITANSI */}
                {activeTab === 'billing' && (
                    <ParentBillingTab
                        billing={billing}
                        student={student}
                        schoolName={systemSettings?.school_name}
                        onSelectReceipt={(pay) => setSelectedReceiptPayment(pay)}
                    />
                )}
            </div>

            {/* Modal Ajukan Izin / Sakit Anak */}
            <LeaveApplicationModal
                show={showLeaveModal}
                student={student}
                onClose={() => setShowLeaveModal(false)}
            />

            {/* Modal Dokumen Kuitansi Pembayaran Sah */}
            <PaymentReceiptModal
                payment={selectedReceiptPayment}
                student={student}
                school={systemSettings}
                onClose={() => setSelectedReceiptPayment(null)}
            />
        </AuthenticatedLayout>
    );
}

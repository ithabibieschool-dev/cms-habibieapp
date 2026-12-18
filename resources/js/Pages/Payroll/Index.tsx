import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import DisbursePayrollModal from './Partials/DisbursePayrollModal';
import EmployeeSalaryConfigModal from './Partials/EmployeeSalaryConfigModal';
import PayrollCashAdvancesTab from './Partials/PayrollCashAdvancesTab';
import PayrollConfigsTab from './Partials/PayrollConfigsTab';
import PayrollKpiCards from './Partials/PayrollKpiCards';
import PayrollMySlipsTab from './Partials/PayrollMySlipsTab';
import PayrollRunTab from './Partials/PayrollRunTab';
import PayrollSettingsCard from './Partials/PayrollSettingsCard';
import SlipAdjustmentModal from './Partials/SlipAdjustmentModal';
import {
    EmployeeItem,
    PayrollIndexProps,
    PayrollSlipItem,
} from './types';

export default function PayrollIndex({
    canManage,
    runs,
    activeRun,
    employees,
    cashAdvances,
    cashAccounts,
    expenseCategories,
    payrollSettings,
    mySlips,
    stats,
}: PayrollIndexProps) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [activeTab, setActiveTab] = useState<'runs' | 'configs' | 'advances' | 'my_slips'>(
        canManage ? 'runs' : 'my_slips'
    );

    const [editingEmployee, setEditingEmployee] = useState<EmployeeItem | null>(null);
    const [editingSlip, setEditingSlip] = useState<PayrollSlipItem | null>(null);
    const [showDisburseModal, setShowDisburseModal] = useState(false);
    const [disburseInitialSlipIds, setDisburseInitialSlipIds] = useState<number[] | undefined>(undefined);
    const [selectedSlipIds, setSelectedSlipIds] = useState<number[]>([]);

    const openDisburseModal = (initialIds?: number[]) => {
        setDisburseInitialSlipIds(initialIds || (selectedSlipIds.length > 0 ? selectedSlipIds : undefined));
        setShowDisburseModal(true);
    };

    const toggleSelectSlip = (slipId: number) => {
        setSelectedSlipIds((prev) =>
            prev.includes(slipId) ? prev.filter((id) => id !== slipId) : [...prev, slipId]
        );
    };

    const toggleSelectAllUnpaid = () => {
        const unpaidSlips = activeRun?.slips?.filter((s) => s.status !== 'paid') || [];
        if (selectedSlipIds.length === unpaidSlips.length) {
            setSelectedSlipIds([]);
        } else {
            setSelectedSlipIds(unpaidSlips.map((s) => s.id));
        }
    };

    const handlePublishRun = () => {
        if (!activeRun) return;
        router.patch(route('payroll.runs.publish', activeRun.id), {}, { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Penggajian Terotomatisasi (Payroll) & Slip Gaji Digital
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Kalkulasi otomatis gaji pokok, honor sesi KBM, potongan presensi/kasbon, dan penyerapan langsung ke Buku Besar Kas.
                        </p>
                    </div>
                </div>
                )
            }
        >
            <Head title="Penggajian & Slip Gaji" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            💼 PENGGAJIAN TEROTOMATISASI (PAYROLL) &amp; SLIP GAJI DIGITAL
                        </span>
                    </div>
                )}
                {/* Statistik Ringkas (Khusus Admin / Pengelola Keuangan) */}
                {canManage && <PayrollKpiCards stats={stats} activeRun={activeRun} />}

                {/* Setting Khusus Payroll: Kategori Pos Beban & Rekening Kas Sumber */}
                {canManage && (
                    <PayrollSettingsCard
                        cashAccounts={cashAccounts}
                        expenseCategories={expenseCategories}
                        payrollSettings={payrollSettings}
                    />
                )}

                {/* Navigasi Tab */}
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
                    {canManage && (
                        <>
                            <button
                                type="button"
                                onClick={() => setActiveTab('configs')}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                    activeTab === 'configs'
                                        ? 'bg-indigo-600 text-white shadow-xs'
                                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                }`}
                            >
                                1. Skema Gaji &amp; Honor Pegawai
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('advances')}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                    activeTab === 'advances'
                                        ? 'bg-indigo-600 text-white shadow-xs'
                                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                }`}
                            >
                                2. Kasbon &amp; Pinjaman Staf
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('runs')}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                                    activeTab === 'runs'
                                        ? 'bg-indigo-600 text-white shadow-xs'
                                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                }`}
                            >
                                3. Hitung &amp; Cairkan Payroll
                            </button>
                        </>
                    )}
                    <button
                        type="button"
                        onClick={() => setActiveTab('my_slips')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            activeTab === 'my_slips'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        Slip Gaji Digital Saya ({mySlips.length})
                    </button>
                </div>

                {/* TAB 1: EKSEKUSI PAYROLL & SLIP BULANAN */}
                {canManage && activeTab === 'runs' && (
                    <PayrollRunTab
                        runs={runs}
                        activeRun={activeRun}
                        selectedSlipIds={selectedSlipIds}
                        onToggleSelectSlip={toggleSelectSlip}
                        onToggleSelectAllUnpaid={toggleSelectAllUnpaid}
                        onClearSelection={() => setSelectedSlipIds([])}
                        onOpenDisburseModal={openDisburseModal}
                        onOpenEditSlip={(slip) => setEditingSlip(slip)}
                        onPublishRun={handlePublishRun}
                    />
                )}

                {/* TAB 2: KONFIGURASI GAJI & HONOR PEGAWAI */}
                {canManage && activeTab === 'configs' && (
                    <PayrollConfigsTab
                        employees={employees}
                        onOpenEditConfig={(emp) => setEditingEmployee(emp)}
                    />
                )}

                {/* TAB 3: KASBON & PINJAMAN STAF */}
                {canManage && activeTab === 'advances' && (
                    <PayrollCashAdvancesTab
                        employees={employees}
                        cashAdvances={cashAdvances}
                    />
                )}

                {/* TAB 4: SLIP GAJI SAYA (PORTAL GURU & STAF) */}
                {activeTab === 'my_slips' && <PayrollMySlipsTab mySlips={mySlips} />}
            </div>

            {/* MODAL KONFIGURASI GAJI PEGAWAI */}
            <EmployeeSalaryConfigModal
                employee={editingEmployee}
                onClose={() => setEditingEmployee(null)}
            />

            {/* MODAL EDIT SLIP GAJI */}
            <SlipAdjustmentModal
                slip={editingSlip}
                onClose={() => setEditingSlip(null)}
            />

            {/* MODAL PENCAIRAN & PENYERAPAN KE BUKU BESAR KAS */}
            <DisbursePayrollModal
                isOpen={showDisburseModal}
                activeRun={activeRun}
                initialSlipIds={disburseInitialSlipIds}
                cashAccounts={cashAccounts}
                expenseCategories={expenseCategories}
                payrollSettings={payrollSettings}
                onClose={() => setShowDisburseModal(false)}
                onSuccess={() => setSelectedSlipIds([])}
            />
        </AuthenticatedLayout>
    );
}

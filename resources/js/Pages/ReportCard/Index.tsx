import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    PageProps,
    ReportCardOverviewData,
    ReportCardSettings,
    SchoolClass,
    Semester,
    Subject,
    SubjectGradingData,
} from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { IconBook, IconCheckCircle, IconSettings, IconUsers } from '@/Components/ReportCardIcons';
import React, { useState } from 'react';
import HomeroomOverviewTab from './Partials/HomeroomOverviewTab';
import ReportSettingsTab from './Partials/ReportSettingsTab';
import SubjectGradesEntryTab from './Partials/SubjectGradesEntryTab';

interface Props {
    classes: Array<SchoolClass & { grade_level?: { name: string }; academic_year?: { name: string } }>;
    homeroomClasses?: Array<SchoolClass & { grade_level?: { name: string }; academic_year?: { name: string } }>;
    semesters: Semester[];
    subjects: Subject[];
    selectedClassId: number;
    selectedSemesterId: number | null;
    selectedSubjectId: number;
    overviewData: ReportCardOverviewData | null;
    subjectGradingData: SubjectGradingData | null;
    settings: ReportCardSettings;
    canManageHomeroom?: boolean;
    canManageSettings?: boolean;
}

export default function ReportCardIndex({
    classes,
    homeroomClasses,
    semesters,
    subjects,
    selectedClassId,
    selectedSemesterId,
    selectedSubjectId,
    overviewData,
    subjectGradingData,
    settings,
    canManageHomeroom = true,
    canManageSettings = true,
}: Props) {
    const { flash, activeTemplate } = usePage<PageProps>().props;
    const isFm27 =
        activeTemplate?.slug === 'fm27' ||
        activeTemplate?.layout_shell === 'dual-topbar-widescreen';

    // Detect initial tab from URL query param if present
    const urlParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const requestedTab = urlParams.get('tab') as 'homeroom' | 'subject' | 'settings' | null;
    const resolvedInitialTab: 'homeroom' | 'subject' | 'settings' =
        requestedTab === 'subject'
            ? 'subject'
            : requestedTab === 'settings' && canManageSettings
            ? 'settings'
            : canManageHomeroom
            ? 'homeroom'
            : 'subject';
    const [activeTab, setActiveTab] = useState<'homeroom' | 'subject' | 'settings'>(resolvedInitialTab);

    return (
        <AuthenticatedLayout>
            <Head title="Generate & Penerbitan Rapor Siswa - Habibie School" />

            <div
                className={
                    isFm27
                        ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none'
                        : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'
                }
            >
                {isFm27 ? (
                    <div className="fm-panel p-2.5 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase mr-1">
                                📊 Penerbitan Rapor Siswa:
                            </span>
                            {[
                                ...(canManageHomeroom
                                    ? [{ key: 'homeroom', label: '👥 Monitoring & Cetak Wali Kelas' }]
                                    : []),
                                { key: 'subject', label: '📝 Input Nilai Guru Mapel' },
                                ...(canManageSettings
                                    ? [{ key: 'settings', label: '⚙ Pengaturan Komponen Rapor' }]
                                    : []),
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key as any)}
                                    className={`px-2.5 py-1 rounded text-[11px] border transition ${
                                        activeTab === tab.key
                                            ? 'bg-[#14171D] text-white border-black font-extrabold'
                                            : 'bg-[#E2E6EC] text-gray-800 border-[#B5BDC6] font-semibold hover:bg-[#D5DBE3]'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                        <span className="text-[10.5px] text-gray-600 font-semibold">
                            Cetak Presisi A4 & F4 • Kurikulum Terpadu
                        </span>
                    </div>
                ) : (
                    <>
                        {/* PAGE HEADER */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2.5">
                                    <span className="w-9 h-9 rounded-xl bg-[#005A9C] text-white flex items-center justify-center text-base shadow-sm">
                                        📊
                                    </span>
                                    Penerbitan Rapor Siswa Terpadu
                                </h1>
                                <p className="text-sm text-gray-600 mt-1">
                                    Pengisian nilai semi-manual guru mapel, monitoring kelengkapan wali kelas, serta cetak presisi tinggi A4 & F4.
                                </p>
                            </div>
                        </div>

                        {/* TAB SWITCHER */}
                        <div className="flex flex-col sm:flex-row border-b border-gray-200 bg-white rounded-2xl p-1.5 shadow-sm gap-1">
                            {canManageHomeroom && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('homeroom')}
                                    className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                                        activeTab === 'homeroom'
                                            ? 'bg-[#005A9C] text-white shadow-md shadow-blue-900/15'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                                >
                                    <IconUsers className="w-4 h-4" />
                                    <span>Monitoring & Cetak Wali Kelas</span>
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => setActiveTab('subject')}
                                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                                    activeTab === 'subject'
                                        ? 'bg-[#005A9C] text-white shadow-md shadow-blue-900/15'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                            >
                                <IconBook className="w-4 h-4" />
                                <span>Input Nilai Guru Mapel (Semi-Manual)</span>
                            </button>

                            {canManageSettings && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('settings')}
                                    className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                                        activeTab === 'settings'
                                            ? 'bg-[#005A9C] text-white shadow-md shadow-blue-900/15'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                                >
                                    <IconSettings className="w-4 h-4" />
                                    <span>Pengaturan Komponen Rapor</span>
                                </button>
                            )}
                        </div>
                    </>
                )}

                {/* FLASH NOTIFICATION */}
                {flash?.success && (
                    <div
                        className={
                            isFm27
                                ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center gap-2 shrink-0'
                                : 'p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-800 text-sm font-semibold animate-in fade-in'
                        }
                    >
                        <IconCheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {/* TAB PANELS */}
                <div className={isFm27 ? 'flex-1 min-h-0 overflow-auto' : ''}>
                    {activeTab === 'homeroom' && canManageHomeroom && (
                        <HomeroomOverviewTab
                            classes={homeroomClasses ?? classes}
                            semesters={semesters}
                            subjects={subjects}
                            selectedClassId={selectedClassId}
                            selectedSemesterId={selectedSemesterId}
                            overviewData={overviewData}
                            settings={settings}
                        />
                    )}

                    {activeTab === 'subject' && (
                        <SubjectGradesEntryTab
                            classes={classes}
                            semesters={semesters}
                            subjects={subjects}
                            selectedClassId={selectedClassId}
                            selectedSemesterId={selectedSemesterId}
                            selectedSubjectId={selectedSubjectId}
                            subjectGradingData={subjectGradingData}
                        />
                    )}

                    {activeTab === 'settings' && canManageSettings && (
                        <ReportSettingsTab settings={settings} />
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

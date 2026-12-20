import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps, SchoolTerminology, SystemSettings, TemplateManifest } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import SchoolCmsTab from './Partials/SchoolCmsTab';
import SchoolFeatureTogglesTab from './Partials/SchoolFeatureTogglesTab';
import SchoolIdentityTab from './Partials/SchoolIdentityTab';
import SchoolPresetTab from './Partials/SchoolPresetTab';
import SchoolTemplatesTab from './Partials/SchoolTemplatesTab';

interface PresetItem {
    name: string;
    description: string;
    features: Record<string, boolean>;
    terminology: Record<string, string>;
}

interface SettingsIndexProps {
    settings: SystemSettings & Record<string, any>;
    presets?: Record<string, PresetItem>;
    currentPreset?: string;
    terminology?: SchoolTerminology;
    cmsData?: {
        headline: string;
        subheadline: string;
        vision: string;
        mission: string;
        facilities_summary: string;
        featured_programs: Array<{ title: string; desc: string }>;
        testimonials: string;
    };
    installedTemplates?: TemplateManifest[];
    activeTab?: string;
}

export default function SettingsIndex({
    settings,
    presets = {},
    currentPreset = 'reguler_formal',
    terminology = {
        teacher: 'Guru',
        student: 'Siswa',
        class: 'Kelas / Rombel',
        subject: 'Mata Pelajaran',
        report_card: 'Rapor Semester',
        guardian: 'Orang Tua / Wali',
    },
    cmsData,
    installedTemplates = [],
    activeTab = 'general',
}: SettingsIndexProps) {
    const { activeTemplate, flash } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const validTabs = ['general', 'templates', 'preset', 'cms', 'features'] as const;
    const initialTab = validTabs.includes(activeTab as any)
        ? (activeTab as 'general' | 'templates' | 'preset' | 'cms' | 'features')
        : 'general';
    const [currentNavTab, setCurrentNavTab] = useState<'general' | 'templates' | 'preset' | 'cms' | 'features'>(initialTab);
    const [visibleFlash, setVisibleFlash] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    useEffect(() => {
        if (validTabs.includes(activeTab as any)) {
            setCurrentNavTab(activeTab as 'general' | 'templates' | 'preset' | 'cms' | 'features');
        }
    }, [activeTab]);

    useEffect(() => {
        if (flash?.success) {
            setVisibleFlash({ type: 'success', message: flash.success });
            const timer = setTimeout(() => setVisibleFlash(null), 5000);
            return () => clearTimeout(timer);
        }
        if (flash?.error) {
            setVisibleFlash({ type: 'error', message: flash.error });
            const timer = setTimeout(() => setVisibleFlash(null), 7000);
            return () => clearTimeout(timer);
        }
    }, [flash?.success, flash?.error]);

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div>
                    <h2 className="text-xl font-bold leading-tight text-slate-900">
                        Pengaturan Sistem & Konfigurasi Sekolah
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Identitas & logo resmi sekolah, preset jenis sekolah, kamus istilah dinamis, situs web profil publik, dan modul fitur aktif.
                    </p>
                </div>
                )
            }
        >
            <Head title="Pengaturan Sistem" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {/* Tab Switcher */}
                <div className={isFm27
                    ? 'fm-panel p-2 shrink-0 flex flex-wrap items-center gap-1.5'
                    : 'flex flex-wrap gap-2 border-b border-slate-200 pb-2'
                }>
                    {isFm27 && (
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase mr-1">
                            ⚙️ PENGATURAN &amp; CMS:
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={() => setCurrentNavTab('general')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            currentNavTab === 'general'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        🏫 Identitas & Logo Sekolah
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentNavTab('templates')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            currentNavTab === 'templates'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        🎨 Template Desain (CMS)
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentNavTab('preset')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            currentNavTab === 'preset'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        🎯 Preset & Kamus Istilah
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentNavTab('cms')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            currentNavTab === 'cms'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        🌐 Profil Publik (CMS)
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentNavTab('features')}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                            currentNavTab === 'features'
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                        }`}
                    >
                        ⚡ Sakelar Modul Fitur
                    </button>
                </div>

                <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-3' : 'space-y-4'}>
                {visibleFlash && (
                    <div
                        role="alert"
                        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-semibold shadow-xs transition ${
                            visibleFlash.type === 'success'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-rose-200 bg-rose-50 text-rose-800'
                        }`}
                    >
                        <div className="flex items-center gap-2">
                            {visibleFlash.type === 'success' ? (
                                <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                <svg className="w-4 h-4 text-rose-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                            <span>{visibleFlash.message}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setVisibleFlash(null)}
                            className="text-current opacity-60 hover:opacity-100 p-0.5 rounded"
                            aria-label="Tutup notifikasi"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}
                {/* TAB 1: IDENTITAS & LOGO SEKOLAH */}
                {currentNavTab === 'general' && <SchoolIdentityTab settings={settings} />}

                {/* TAB 2: GALERI & MANAJEMEN TEMPLATE DESAIN (CMS) */}
                {currentNavTab === 'templates' && (
                    <SchoolTemplatesTab
                        installedTemplates={installedTemplates}
                        activeTemplate={activeTemplate}
                    />
                )}

                {/* TAB 3: PRESET & KAMUS ISTILAH */}
                {currentNavTab === 'preset' && (
                    <SchoolPresetTab
                        presets={presets}
                        currentPreset={currentPreset}
                        terminology={terminology}
                    />
                )}

                {/* TAB 3: PROFIL PUBLIK (CMS) */}
                {currentNavTab === 'cms' && <SchoolCmsTab settings={settings} cmsData={cmsData} />}

                {/* TAB 4: SAKELAR MODUL FITUR */}
                {currentNavTab === 'features' && <SchoolFeatureTogglesTab settings={settings} />}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

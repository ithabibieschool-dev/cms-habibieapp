import InputError from '@/Components/InputError';
import { TemplateManifest } from '@/types';
import { router, useForm } from '@inertiajs/react';
import React, { useRef, useState } from 'react';

interface Props {
    installedTemplates: TemplateManifest[];
    activeTemplate?: TemplateManifest;
}

export default function SchoolTemplatesTab({ installedTemplates = [], activeTemplate }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [processingSlug, setProcessingSlug] = useState<string | null>(null);
    const [showGuide, setShowGuide] = useState<boolean>(false);

    const uploadForm = useForm<{
        template_zip: File | null;
    }>({
        template_zip: null,
    });

    const hasFm27Installed = installedTemplates.some((t) => t.slug === 'fm27');

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadForm.data.template_zip) return;

        uploadForm.post(route('settings.templates.upload'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                uploadForm.reset();
                if (fileInputRef.current) fileInputRef.current.value = '';
            },
        });
    };

    const handleActivate = (slug: string) => {
        if (processingSlug) return;
        setProcessingSlug(slug);
        router.put(
            route('settings.templates.activate', slug),
            {},
            {
                preserveScroll: true,
                onFinish: () => setProcessingSlug(null),
            }
        );
    };

    const handleDelete = (tpl: TemplateManifest) => {
        if (tpl.is_builtin) return;
        if (
            !confirm(
                `Apakah Anda yakin ingin menghapus paket template tambahan "${tpl.name}" (${tpl.slug})?${
                    tpl.is_active ? '\n\nKarena template ini sedang aktif, sistem akan otomatis kembali ke Template Bawaan (Modern SaaS).' : ''
                }`
            )
        ) {
            return;
        }

        setProcessingSlug(tpl.slug);
        router.delete(route('settings.templates.destroy', tpl.slug), {
            preserveScroll: true,
            onFinish: () => setProcessingSlug(null),
        });
    };

    const handleInstallFm27 = () => {
        setProcessingSlug('fm27-install');
        router.post(
            route('settings.templates.install-fm27'),
            {},
            {
                preserveScroll: true,
                onFinish: () => setProcessingSlug(null),
            }
        );
    };

    const getShellLabel = (shell: string) => {
        switch (shell) {
            case 'sidebar-left':
                return 'Sidebar Kiri (Standar)';
            case 'dual-topbar-widescreen':
                return 'Dual-Topbar Widescreen (FM27)';
            case 'custom-html-shell':
                return 'Custom HTML Shell (layout.html)';
            default:
                return shell;
        }
    };

    const getPortalLabel = (portal: string) => {
        switch (portal) {
            case 'modern-app-launcher':
                return 'App Launcher Cards + KPI';
            case 'fm27-split-workspace':
                return 'Split-Pane Taktis + Atribut 1-20';
            case 'custom-html-slots':
                return 'Custom HTML Slots (portal.html)';
            default:
                return portal;
        }
    };

    return (
        <div className="space-y-6">
            {/* 1. HEADER & UPLOAD PANEL */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-base">
                                🎨
                            </span>
                            <h3 className="text-base font-bold text-slate-900">
                                Galeri & Manajemen Template Desain (CMS Theme Engine)
                            </h3>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 max-w-3xl leading-relaxed">
                            Kelola tata letak (*layout shell*) dan desain portal sekolah seperti CMS. Hanya <strong>1 template yang sedang aktif</strong> yang dimuat oleh browser (*Zero-Bloat Lazy Loading*), sehingga memiliki banyak template tambahan tidak akan memberatkan performa aplikasi.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                            href={route('settings.templates.download', 'starter-kit')}
                            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 transition inline-flex items-center gap-1.5"
                        >
                            <span>📥</span>
                            <span>Unduh Starter Kit (.zip)</span>
                        </a>
                        <button
                            type="button"
                            onClick={() => setShowGuide(!showGuide)}
                            className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 transition"
                        >
                            {showGuide ? 'Tutup Panduan Slot' : '📖 Panduan Buat Template Baru'}
                        </button>
                    </div>
                </div>

                {/* Upload Form & FM27 Add-on Quick Installer */}
                <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <form
                        onSubmit={handleUploadSubmit}
                        className="lg:col-span-7 bg-slate-50/90 border border-slate-200/90 rounded-2xl p-4"
                    >
                        <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
                            Upload Paket Template Tambahan Baru (.zip)
                        </label>
                        <p className="text-[11px] text-slate-500 mb-3">
                            Unggah file <code>.zip</code> yang berisi <code>template.json</code>, <code>theme.css</code>, serta opsional <code>layout.html</code> &amp; <code>portal.html</code>.
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".zip,application/zip"
                                onChange={(e) =>
                                    uploadForm.setData('template_zip', e.target.files?.[0] || null)
                                }
                                className="block text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border file:border-slate-300 file:text-xs file:font-bold file:bg-white file:text-slate-700 hover:file:bg-slate-50 cursor-pointer"
                            />
                            <button
                                type="submit"
                                disabled={!uploadForm.data.template_zip || uploadForm.processing}
                                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-2xs transition"
                            >
                                {uploadForm.processing ? 'Mengunggah...' : '⬆️ Upload & Instal (.zip)'}
                            </button>
                        </div>
                        <InputError message={uploadForm.errors.template_zip} className="mt-1.5" />
                    </form>

                    <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-4 flex flex-col justify-between space-y-3">
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded border border-amber-400/30">
                                    Paket Template Tambahan Resmi
                                </span>
                                <span className="text-[11px] font-mono text-slate-400">v1.2.0</span>
                            </div>
                            <h4 className="text-sm font-extrabold mt-1.5">
                                ⚽ FM27 Tactical Widescreen ERP
                            </h4>
                            <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                                Paket template tambahan bergaya Football Manager untuk klien yang menyukai tampilan padat data dalam satu layar.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            {!hasFm27Installed ? (
                                <button
                                    type="button"
                                    disabled={processingSlug === 'fm27-install'}
                                    onClick={handleInstallFm27}
                                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
                                >
                                    {processingSlug === 'fm27-install'
                                        ? 'Menginstal...'
                                        : '➕ Tambahkan ke Galeri Template'}
                                </button>
                            ) : (
                                <span className="text-[11px] font-bold text-emerald-400">
                                    ✓ Sudah Terinstal di Galeri
                                </span>
                            )}
                            <a
                                href={route('settings.templates.download', 'fm27')}
                                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition"
                            >
                                📦 Unduh File fm27.zip
                            </a>
                        </div>
                    </div>
                </div>

                {/* Collapsible Developer Guide */}
                {showGuide && (
                    <div className="mt-5 bg-indigo-950 text-indigo-100 rounded-2xl p-5 text-xs space-y-4">
                        <div className="flex items-center justify-between border-b border-indigo-800 pb-3">
                            <div>
                                <h4 className="text-sm font-extrabold text-white">
                                    Panduan Membuat Paket Template Tambahan (.zip)
                                </h4>
                                <p className="text-[11px] text-indigo-300 mt-0.5">
                                    Anda dapat membuat template baru kapan saja tanpa perlu mengedit kode React atau menjalankan build ulang.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-indigo-900/50 border border-indigo-800 rounded-xl p-3.5 space-y-1.5">
                                <div className="font-extrabold text-amber-300">
                                    1. Isi File Arsip .zip
                                </div>
                                <ul className="text-[11px] space-y-1 text-indigo-200 font-mono">
                                    <li>• template.json (Wajib)</li>
                                    <li>• theme.css (Wajib)</li>
                                    <li>• layout.html (Opsional)</li>
                                    <li>• portal.html (Opsional)</li>
                                    <li>• preview.png/svg (Opsional)</li>
                                </ul>
                            </div>

                            <div className="bg-indigo-900/50 border border-indigo-800 rounded-xl p-3.5 space-y-1.5">
                                <div className="font-extrabold text-emerald-300">
                                    2. Tag Slot pada layout.html
                                </div>
                                <p className="text-[11px] text-indigo-200">
                                    Gunakan <code>"layout_shell": "custom-html-shell"</code> di <code>template.json</code>:
                                </p>
                                <div className="text-[10.5px] font-mono text-indigo-200 space-y-0.5">
                                    <div>[slot:brand-logo]</div>
                                    <div>[slot:main-nav]</div>
                                    <div>[slot:sub-nav]</div>
                                    <div>[slot:search-trigger]</div>
                                    <div>[slot:user-menu]</div>
                                    <div>[slot:page-content] (Wajib)</div>
                                </div>
                            </div>

                            <div className="bg-indigo-900/50 border border-indigo-800 rounded-xl p-3.5 space-y-1.5">
                                <div className="font-extrabold text-sky-300">
                                    3. Tag Slot &amp; Token portal.html
                                </div>
                                <p className="text-[11px] text-indigo-200">
                                    Gunakan <code>"portal_layout": "custom-html-slots"</code>:
                                </p>
                                <div className="text-[10.5px] font-mono text-indigo-200 space-y-0.5">
                                    <div>[slot:quick-modules], [slot:kpi-cards]</div>
                                    <div>[slot:staff-table], [slot:vision-panel]</div>
                                    <div>[slot:finance-chart], [slot:audit-logs]</div>
                                    <div>[slot:attendance-today], [slot:facilities-list]</div>
                                    <div>{'{{school_name}}, {{total_students}}, dll.'}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* 2. INSTALLED TEMPLATES GALLERY GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {installedTemplates.map((tpl) => {
                    const isActive = Boolean(tpl.is_active || activeTemplate?.slug === tpl.slug);
                    const isBusy = processingSlug === tpl.slug;

                    return (
                        <div
                            key={tpl.slug}
                            className={`rounded-2xl border-2 bg-white overflow-hidden transition-all flex flex-col justify-between ${
                                isActive
                                    ? 'border-indigo-600 shadow-md ring-2 ring-indigo-600/15'
                                    : 'border-slate-200 shadow-xs hover:border-slate-300'
                            }`}
                        >
                            <div>
                                {/* Visual Mockup Header */}
                                <div
                                    className="h-36 p-4 flex flex-col justify-between relative overflow-hidden"
                                    style={{
                                        backgroundColor: tpl.preview_color || (tpl.is_builtin ? '#005A9C' : '#14171D'),
                                    }}
                                >
                                    <div className="flex items-center justify-between z-10">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                                                tpl.is_builtin
                                                    ? 'bg-sky-400/20 text-sky-100 border border-sky-300/30'
                                                    : 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                                            }`}
                                        >
                                            {tpl.is_builtin ? '🔒 Template Bawaan Inti' : '🧩 Template Tambahan (.zip)'}
                                        </span>

                                        {isActive && (
                                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold shadow-2xs">
                                                ✓ SEDANG AKTIF
                                            </span>
                                        )}
                                    </div>

                                    {/* Mini Wireframe Illustration of the Layout Shell */}
                                    <div className="z-10 bg-white/10 backdrop-blur-xs border border-white/20 rounded-xl p-2.5 text-white">
                                        {tpl.layout_shell === 'sidebar-left' ? (
                                            <div className="flex items-center gap-2.5 h-12">
                                                <div className="w-10 h-full rounded bg-white/25 flex flex-col gap-1 p-1">
                                                    <div className="h-1.5 w-full bg-white/70 rounded" />
                                                    <div className="h-1 w-3/4 bg-white/40 rounded" />
                                                    <div className="h-1 w-3/4 bg-white/40 rounded" />
                                                </div>
                                                <div className="flex-1 h-full flex flex-col justify-between">
                                                    <div className="grid grid-cols-4 gap-1">
                                                        <div className="h-5 rounded bg-white/30" />
                                                        <div className="h-5 rounded bg-white/30" />
                                                        <div className="h-5 rounded bg-white/30" />
                                                        <div className="h-5 rounded bg-white/30" />
                                                    </div>
                                                    <div className="h-4 rounded bg-white/20 w-full" />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col gap-1.5 h-12">
                                                <div className="h-2.5 w-full rounded bg-black/50 flex items-center gap-1 px-1.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                                    <div className="w-6 h-1 bg-white/70 rounded" />
                                                    <div className="w-6 h-1 bg-white/40 rounded" />
                                                    <div className="w-6 h-1 bg-white/40 rounded" />
                                                </div>
                                                <div className="grid grid-cols-12 gap-1.5 flex-1">
                                                    <div className="col-span-6 rounded bg-[#9CB814]/80" />
                                                    <div className="col-span-6 rounded bg-white/30" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Template Body Info */}
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <h4 className="text-base font-extrabold text-slate-900">
                                                {tpl.name}
                                            </h4>
                                            <p className="text-[11px] text-slate-500 mt-0.5">
                                                Slug: <code className="font-mono text-slate-700">{tpl.slug}</code> • Versi{' '}
                                                {tpl.version} • Oleh {tpl.author}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                                        {tpl.description}
                                    </p>

                                    <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                                        <div className="bg-slate-50 rounded-xl p-2 border border-slate-200/70">
                                            <span className="text-slate-400 block text-[10px]">Struktur Navigasi:</span>
                                            <span className="font-bold text-slate-800">
                                                {getShellLabel(tpl.layout_shell)}
                                            </span>
                                        </div>
                                        <div className="bg-slate-50 rounded-xl p-2 border border-slate-200/70">
                                            <span className="text-slate-400 block text-[10px]">Tata Letak Portal:</span>
                                            <span className="font-bold text-slate-800">
                                                {getPortalLabel(tpl.portal_layout)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Footer */}
                            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    {isActive ? (
                                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                                            <span>✓</span>
                                            <span>Template Aktif</span>
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleActivate(tpl.slug)}
                                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-2xs transition"
                                        >
                                            {isBusy ? 'Mengaktifkan...' : '⚡ Aktifkan Template'}
                                        </button>
                                    )}
                                </div>

                                {!tpl.is_builtin && (
                                    <div className="flex items-center gap-2">
                                        <a
                                            href={route('settings.templates.download', tpl.slug)}
                                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-300 transition"
                                            title="Unduh paket .zip template ini"
                                        >
                                            📦 Unduh .zip
                                        </a>
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleDelete(tpl)}
                                            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition"
                                            title="Hapus paket template tambahan"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

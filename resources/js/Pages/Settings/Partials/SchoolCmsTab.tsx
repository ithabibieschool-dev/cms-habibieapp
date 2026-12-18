import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import React from 'react';

interface Props {
    settings: Record<string, any>;
    cmsData?: {
        headline: string;
        subheadline: string;
        vision: string;
        mission: string;
        facilities_summary: string;
        featured_programs: Array<{ title: string; desc: string }>;
        testimonials: string;
    };
}

export default function SchoolCmsTab({ settings, cmsData }: Props) {
    const cmsForm = useForm({
        cms_headline: settings.cms_headline || cmsData?.headline || '',
        cms_subheadline: settings.cms_subheadline || cmsData?.subheadline || '',
        cms_vision: settings.cms_vision || cmsData?.vision || '',
        cms_mission: settings.cms_mission || cmsData?.mission || '',
        cms_facilities: settings.cms_facilities || cmsData?.facilities_summary || '',
    });

    const submitCms = (e: React.FormEvent) => {
        e.preventDefault();
        cmsForm.put(route('settings.cms.update'), { preserveScroll: true });
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="border-b border-slate-100 pb-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">🌐</span>
                        Konten Website Profil Publik (Landing Page)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Kelola narasi sambutan, tagline, visi misi, dan fasilitas yang ditampilkan pada situs web publik sekolah.
                    </p>
                </div>
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition self-start sm:self-auto"
                >
                    <span>Buka Situs Publik ↗</span>
                </a>
            </div>

            <form onSubmit={submitCms} className="space-y-4 max-w-2xl">
                <div>
                    <InputLabel htmlFor="cms_headline" value="Headline / Judul Utama Banner Beranda" />
                    <TextInput
                        id="cms_headline"
                        type="text"
                        className="mt-1 block w-full text-xs font-medium"
                        value={cmsForm.data.cms_headline}
                        onChange={(e) => cmsForm.setData('cms_headline', e.target.value)}
                        placeholder="Contoh: Membentuk Generasi Unggul Berkarakter Mandiri"
                    />
                    <InputError message={cmsForm.errors.cms_headline} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor="cms_subheadline" value="Sub-Headline / Narasi Singkat" />
                    <textarea
                        id="cms_subheadline"
                        rows={2}
                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs font-medium focus:border-indigo-500 focus:ring-indigo-500"
                        value={cmsForm.data.cms_subheadline}
                        onChange={(e) => cmsForm.setData('cms_subheadline', e.target.value)}
                        placeholder="Narasi pendukung di bawah judul utama beranda..."
                    />
                    <InputError message={cmsForm.errors.cms_subheadline} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor="cms_vision" value="Visi Sekolah" />
                    <textarea
                        id="cms_vision"
                        rows={2}
                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs font-medium focus:border-indigo-500 focus:ring-indigo-500"
                        value={cmsForm.data.cms_vision}
                        onChange={(e) => cmsForm.setData('cms_vision', e.target.value)}
                        placeholder="Visi jangka panjang institusi..."
                    />
                    <InputError message={cmsForm.errors.cms_vision} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor="cms_mission" value="Misi Sekolah (Daftar Poin)" />
                    <textarea
                        id="cms_mission"
                        rows={4}
                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs font-medium focus:border-indigo-500 focus:ring-indigo-500"
                        value={cmsForm.data.cms_mission}
                        onChange={(e) => cmsForm.setData('cms_mission', e.target.value)}
                        placeholder="Tulis poin misi per baris, contoh:&#10;1. Mengembangkan nalar kritis...&#10;2. Menanamkan akhlak mulia..."
                    />
                    <InputError message={cmsForm.errors.cms_mission} className="mt-1" />
                </div>

                <div>
                    <InputLabel htmlFor="cms_facilities" value="Ringkasan Fasilitas & Sarana Prasarana" />
                    <textarea
                        id="cms_facilities"
                        rows={3}
                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs font-medium focus:border-indigo-500 focus:ring-indigo-500"
                        value={cmsForm.data.cms_facilities}
                        onChange={(e) => cmsForm.setData('cms_facilities', e.target.value)}
                        placeholder="Laboratorium komputer, lapangan olahraga, asrama, perpustakaan digital..."
                    />
                    <InputError message={cmsForm.errors.cms_facilities} className="mt-1" />
                </div>

                <div className="flex justify-end pt-3 border-t border-slate-100">
                    <button
                        type="submit"
                        disabled={cmsForm.processing}
                        className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
                    >
                        {cmsForm.processing ? 'Menyimpan...' : 'Simpan Konten Website'}
                    </button>
                </div>
            </form>
        </div>
    );
}

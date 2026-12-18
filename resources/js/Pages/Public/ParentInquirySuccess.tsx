import { PageProps, TrialClassItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import React from 'react';

interface Props {
    trialClass: TrialClassItem;
}

export default function ParentInquirySuccess({ trialClass }: Props) {
    const { systemSettings } = usePage<PageProps>().props;

    const schoolName = systemSettings?.school_name || 'Sekolah Terpadu Unggulan';
    const schoolPhone = systemSettings?.school_phone || '081234567890';

    const waLink = `https://wa.me/${schoolPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Halo Tim Yayasan ${schoolName}, saya ${trialClass.parent_name} sudah mengisi formulir pendaftaran dengan nomor ${trialClass.registration_number}.`
    )}`;

    return (
        <div className="min-h-screen bg-linear-to-b from-indigo-50/50 via-white to-slate-50 text-slate-800 flex flex-col justify-between">
            <Head title={`Pendaftaran Diterima - ${trialClass.parent_name}`} />

            <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 py-4">
                <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
                    <span className="font-extrabold text-sm text-slate-900">{schoolName}</span>
                    <Link href={route('home')} className="text-xs text-indigo-600 font-semibold hover:underline">
                        Beranda
                    </Link>
                </div>
            </header>

            <main className="max-w-xl mx-auto px-4 py-12 w-full">
                <div className="bg-white rounded-3xl p-8 shadow-xl shadow-indigo-100/50 border border-slate-100 text-center space-y-6">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                            Data Pendaftaran Diterima
                        </span>
                        <h1 className="text-2xl font-black text-slate-900 mt-2">
                            Terima Kasih, Bapak/Ibu {trialClass.parent_name}!
                        </h1>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                            Data Anda telah tercatat di sistem kami. Tim yayasan kami akan segera menghubungi Anda.
                        </p>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl text-left space-y-2">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Nomor Antrean:</span>
                            <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                                {trialClass.registration_number}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Nama Orang Tua:</span>
                            <span className="font-bold text-slate-800">{trialClass.parent_name}</span>
                        </div>
                        {trialClass.student_name && (
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">Nama Anak:</span>
                                <span className="font-semibold text-slate-700">{trialClass.student_name}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">No. Telepon / WA:</span>
                            <span className="font-semibold text-slate-700">{trialClass.parent_phone}</span>
                        </div>
                    </div>

                    <div className="space-y-3 pt-2">
                        <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-emerald-200 transition"
                        >
                            <span>Hubungi Tim Yayasan Via WhatsApp</span>
                        </a>

                        <Link
                            href={route('public.parent-inquiry.index')}
                            className="w-full inline-flex items-center justify-center py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
                        >
                            Kembali ke Halaman Pendaftaran
                        </Link>
                    </div>
                </div>
            </main>

            <footer className="py-6 text-center text-xs text-slate-400">
                &copy; {new Date().getFullYear()} {schoolName}.
            </footer>
        </div>
    );
}

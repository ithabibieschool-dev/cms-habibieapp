import { PageProps, TrialClassItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import React from 'react';

interface Props {
    trialClass: TrialClassItem;
}

export default function TrialClassSuccess({ trialClass }: Props) {
    const { systemSettings } = usePage<PageProps>().props;

    const schoolName = systemSettings?.school_name || 'Sekolah Terpadu Unggulan';
    const schoolPhone = systemSettings?.school_phone || '081234567890';

    const waLink = `https://wa.me/${schoolPhone.replace(/\D/g, '')}?text=Halo%20Admin%20${encodeURIComponent(schoolName)},%20saya%20sudah%20mendaftarkan%20trial%20class%20ananda%20${encodeURIComponent(trialClass.student_name)}%20dengan%20nomor%20registrasi%20${encodeURIComponent(trialClass.registration_number)}.`;

    return (
        <div className="min-h-screen bg-linear-to-b from-indigo-50/50 via-white to-slate-50 text-slate-800 flex flex-col justify-between">
            <Head title={`Pendaftaran Trial Berhasil - ${trialClass.student_name}`} />

            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 py-4">
                <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
                    <span className="font-extrabold text-sm text-slate-900">{schoolName}</span>
                    <Link href={route('home')} className="text-xs text-indigo-600 font-semibold hover:underline">
                        Beranda
                    </Link>
                </div>
            </header>

            {/* Content Ticket */}
            <main className="max-w-xl mx-auto px-4 py-12 w-full">
                <div className="bg-white rounded-3xl p-8 shadow-xl shadow-indigo-100/50 border border-slate-100 text-center space-y-6">
                    {/* Checkmark icon */}
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                            Pendaftaran Berhasil Diterima
                        </span>
                        <h1 className="text-2xl font-black text-slate-900 mt-2">
                            Terima Kasih, Bapak/Ibu {trialClass.parent_name}!
                        </h1>
                        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                            Data pendaftaran trial class ananda telah masuk ke sistem admisi kami.
                        </p>
                    </div>

                    {/* Registration Card */}
                    <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl text-left space-y-2">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Nomor Registrasi:</span>
                            <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                                {trialClass.registration_number}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Nama Calon Siswa:</span>
                            <span className="font-bold text-slate-800">{trialClass.student_name}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Target Jenjang:</span>
                            <span className="font-semibold text-slate-700">{trialClass.target_grade_level?.name}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">WhatsApp Ortu:</span>
                            <span className="font-semibold text-slate-700">{trialClass.parent_phone}</span>
                        </div>
                    </div>

                    {/* Step-by-step next */}
                    <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl text-left text-xs text-indigo-950 space-y-2">
                        <span className="font-bold text-indigo-900 block">Langkah Selanjutnya:</span>
                        <ol className="list-decimal pl-4 space-y-1 text-slate-600">
                            <li>Tim koordinator guru kami akan meninjau profil & minat belajar ananda.</li>
                            <li>Kami akan menentukan guru pendamping terbaik dan menghubungi nomor WhatsApp Anda untuk konfirmasi jadwal.</li>
                            <li>Setelah trial selesai, Anda akan menerima evaluasi dan Surat Penawaran Biaya resmi.</li>
                        </ol>
                    </div>

                    {/* Actions */}
                    <div className="space-y-3 pt-2">
                        <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md shadow-emerald-200 transition"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                            </svg>
                            <span>Konfirmasi Cepat Via WhatsApp</span>
                        </a>

                        <Link
                            href={route('public.trial-class.index')}
                            className="w-full inline-block py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
                        >
                            Daftarkan Siswa Lainnya
                        </Link>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="py-6 text-center text-xs text-slate-400">
                &copy; {new Date().getFullYear()} {schoolName}. Hak cipta dilindungi undang-undang.
            </footer>
        </div>
    );
}

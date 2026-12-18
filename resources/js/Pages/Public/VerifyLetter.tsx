import { OfficialLetterItem, PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    letter: OfficialLetterItem | null;
    verificationCode: string;
    isValid: boolean;
}

export default function VerifyLetter({ letter, verificationCode, isValid }: Props) {
    const { systemSettings } = usePage<PageProps>().props;
    const [copied, setCopied] = useState(false);

    const schoolName = systemSettings?.school_name || 'Sekolah Karakter Bangsa';
    const schoolNpsn = systemSettings?.school_npsn || '69781234';
    const schoolAddress = systemSettings?.school_address || 'Jl. Pendidikan Karakter Bangsa No. 123, Nusantara';
    const schoolPhone = systemSettings?.school_phone || '(021) 7890-1234';
    const schoolEmail = systemSettings?.school_email || 'info@sekolahkarakterbangsa.sch.id';
    const schoolPrincipal = systemSettings?.school_principal_name || 'Dr. H. Ahmad Dahlan, M.Pd.';

    const handleCopy = () => {
        navigator.clipboard.writeText(verificationCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-indigo-50/30 text-slate-800 font-sans antialiased selection:bg-indigo-500 selection:text-white pb-16">
            <Head title={`Verifikasi E-Surat Resmi - ${verificationCode}`} />

            <style>{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    body {
                        background: white !important;
                    }
                    .print-card {
                        box-shadow: none !important;
                        border: 1px solid #cbd5e1 !important;
                        max-width: 100% !important;
                    }
                }
            `}</style>

            {/* Top Navigation Bar */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20 no-print">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                            SKB
                        </div>
                        <div>
                            <span className="font-extrabold text-sm tracking-tight text-slate-900 block">
                                {schoolName}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400 block tracking-wider uppercase">
                                Portal Verifikasi E-Surat Resmi
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/"
                            className="text-xs font-semibold text-slate-600 hover:text-indigo-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
                        >
                            Beranda Utama
                        </Link>
                        <Link
                            href="/login"
                            className="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg shadow-sm transition"
                        >
                            Masuk Portal
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8">
                {/* STATUS BANNER */}
                {isValid && letter ? (
                    <div className="bg-white rounded-3xl border border-emerald-200/80 p-6 sm:p-8 shadow-xl shadow-emerald-500/5 print-card relative overflow-hidden">
                        {/* Decorative Top Accent */}
                        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-600" />

                        {/* Status Icon & Title */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-slate-100">
                            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0 shadow-xs">
                                <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <div>
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 mb-1">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    DOKUMEN RESMI TERVERIFIKASI SAH
                                </div>
                                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                    Keaslian Surat Terkonfirmasi
                                </h1>
                                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                                    Surat ini terdaftar secara resmi dalam sistem administrasi dan pangkalan data persuratan {schoolName}.
                                </p>
                            </div>
                        </div>

                        {/* Verification Code Box */}
                        <div className="my-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Kode Unik Validasi Digital (QR Token)
                                </span>
                                <span className="font-mono text-base font-extrabold text-indigo-700 tracking-wider">
                                    {verificationCode}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 shadow-xs transition"
                                >
                                    {copied ? '✓ Tersalin' : 'Salin Kode'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="no-print px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5"
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                    </svg>
                                    <span>Cetak Bukti Validasi</span>
                                </button>
                            </div>
                        </div>

                        {/* Metadata Grid */}
                        <div className="space-y-4">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 border-b border-slate-100">
                                Rincian Metadata Dokumen
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Nomor Surat Dinas</span>
                                    <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">
                                        {letter.letter_number}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Perihal / Judul Surat</span>
                                    <span className="font-bold text-slate-900 mt-0.5 block">
                                        {letter.title}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Tanggal Penerbitan Resmi</span>
                                    <span className="font-semibold text-slate-800 mt-0.5 block">
                                        {new Date(letter.letter_date).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                        })}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Masa Berlaku Dokumen</span>
                                    <span className="font-semibold text-slate-800 mt-0.5 block">
                                        {letter.valid_until
                                            ? new Date(letter.valid_until).toLocaleDateString('id-ID', {
                                                  day: 'numeric',
                                                  month: 'long',
                                                  year: 'numeric',
                                              })
                                            : 'Berlaku Permanen'}
                                    </span>
                                </div>

                                <div className="sm:col-span-2 p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Keperluan / Peruntukan Dokumen</span>
                                    <span className="font-medium text-slate-900 mt-0.5 block italic">
                                        "{letter.purpose}"
                                    </span>
                                </div>
                            </div>

                            {/* Siswa Terkait */}
                            {letter.student && (
                                <div className="mt-6 pt-4 border-t border-slate-100">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                                        Identitas Siswa Penerima Surat
                                    </h3>
                                    <div className="p-4 rounded-2xl bg-indigo-50/40 border border-indigo-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                        <div>
                                            <p className="font-extrabold text-slate-900 text-sm">
                                                {letter.student.name}
                                            </p>
                                            <p className="text-slate-600 mt-0.5">
                                                NIS: <span className="font-mono font-semibold">{letter.student.nis || '-'}</span> • NISN: <span className="font-mono font-semibold">{letter.student.nisn || '-'}</span>
                                            </p>
                                            <p className="text-slate-500 mt-0.5">
                                                Rombel: <span className="font-semibold text-slate-700">{letter.student.current_class?.name || 'Fase Fondasi'}</span> • Jalur: <span className="font-semibold text-slate-700">{letter.student.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'}</span>
                                            </p>
                                        </div>
                                        <span className="self-start sm:self-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase">
                                            Status Siswa Aktif
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Penandatangan & Stempel */}
                            <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                        Penandatangan Elektronik
                                    </span>
                                    <p className="font-bold text-slate-900 text-sm mt-1">
                                        {letter.signatory_name || schoolPrincipal}
                                    </p>
                                    <p className="text-slate-600">
                                        {letter.signatory_title || 'Kepala Sekolah'}
                                    </p>
                                    <span className="inline-block mt-2 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold border border-indigo-100">
                                        VERIFIED BY DIGITAL SIGNATURE
                                    </span>
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                        Institusi Penerbit
                                    </span>
                                    <p className="font-bold text-slate-900 text-sm mt-1">
                                        {schoolName}
                                    </p>
                                    <p className="text-slate-600">
                                        NPSN: {schoolNpsn} • {schoolPhone}
                                    </p>
                                    <p className="text-slate-500 text-[11px] mt-0.5 line-clamp-1">
                                        {schoolAddress}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Security Footer Notice */}
                        <div className="mt-8 pt-4 border-t border-slate-200 flex items-start gap-3 text-slate-500 text-[11px]">
                            <svg className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p>
                                Dokumen ini diterbitkan secara sah dan diproteksi dengan kode verifikasi unik. Keaslian dokumen dapat diuji kapan saja oleh lembaga/instansi terkait melalui pemindaian kode QR resmi institusi pendidikan.
                            </p>
                        </div>
                    </div>
                ) : (
                    /* INVALID / CANCELLED / NOT FOUND BANNER */
                    <div className="bg-white rounded-3xl border border-rose-200 p-8 shadow-xl shadow-rose-500/5 print-card relative overflow-hidden text-center">
                        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-rose-500 via-red-500 to-rose-600" />

                        <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-4 shadow-xs">
                            <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>

                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-rose-100 text-rose-800 mb-2">
                            {letter?.status === 'batal' ? 'DOKUMEN TELAH DIBATALKAN' : 'DOKUMEN TIDAK DITEMUKAN / TIDAK VALID'}
                        </div>

                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                            {letter?.status === 'batal'
                                ? 'Surat Telah Dicabut / Tidak Berlaku'
                                : 'Kode Dokumen Tidak Terdaftar'}
                        </h1>

                        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-2">
                            {letter?.status === 'batal'
                                ? `Surat resmi ini telah dibatalkan oleh pihak sekolah karena: "${letter.cancellation_reason || 'Pencabutan administratif'}". Dokumen fisik tidak lagi memiliki kekuatan hukum.`
                                : `Kode verifikasi "${verificationCode}" tidak ditemukan di dalam pangkalan data administrasi persuratan ${schoolName}. Mohon periksa kembali keabsahan fisik surat.`}
                        </p>

                        {letter && (
                            <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 max-w-md mx-auto text-left text-xs space-y-1">
                                <p className="font-bold text-slate-800">No. Surat: {letter.letter_number}</p>
                                <p className="text-slate-600">Perihal: {letter.title}</p>
                                <p className="text-slate-500">Penerima: {letter.student?.name || '-'}</p>
                                <p className="text-rose-600 font-semibold mt-1">Status: DIBATALKAN</p>
                            </div>
                        )}

                        <div className="mt-8 pt-6 border-t border-slate-100 text-xs text-slate-500">
                            <p>
                                Jika Anda memerlukan klarifikasi lebih lanjut, silakan hubungi bagian Tata Usaha sekolah melalui telepon <strong>{schoolPhone}</strong> atau email <strong>{schoolEmail}</strong>.
                            </p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

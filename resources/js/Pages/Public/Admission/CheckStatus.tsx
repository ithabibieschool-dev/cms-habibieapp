import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { AdmissionApplicationItem, PageProps } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Props {
    application: AdmissionApplicationItem | null;
    initialQuery: {
        registration_number?: string;
        birth_date?: string;
    };
}

export default function CheckStatus({ application, initialQuery }: Props) {
    const { flash, systemSettings } = usePage<PageProps>().props;
    const [dismissFlash, setDismissFlash] = useState(false);

    const schoolName = systemSettings?.school_name || 'Sekolah Karakter Bangsa';
    const schoolPhone = systemSettings?.school_phone || '(021) 7890-1234';
    const schoolEmail = systemSettings?.school_email || 'info@sekolahkarakterbangsa.sch.id';

    const { data, setData, post, processing, errors } = useForm({
        registration_number: initialQuery.registration_number || '',
        birth_date: initialQuery.birth_date || '',
    });

    const handleSearch: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('ppdb.query'));
    };

    const statusBadge = (status: string) => {
        switch (status) {
            case 'accepted':
                return {
                    bg: 'bg-emerald-50 border-emerald-300 text-emerald-800',
                    pill: 'bg-emerald-100 text-emerald-800',
                    label: 'SELAMAT! CALON SISWA DITERIMA',
                    desc: 'Calon siswa dinyatakan resmi diterima. Silakan hubungi bagian tata usaha untuk proses daftar ulang.',
                };
            case 'assessed':
                return {
                    bg: 'bg-purple-50 border-purple-300 text-purple-800',
                    pill: 'bg-purple-100 text-purple-800',
                    label: 'TAHAP ASESMEN & OBSERVASI',
                    desc: 'Calon siswa sedang dalam tahapan observasi kesiapan belajar dan wawancara peminatan.',
                };
            case 'under_review':
                return {
                    bg: 'bg-amber-50 border-amber-300 text-amber-800',
                    pill: 'bg-amber-100 text-amber-800',
                    label: 'BERKAS SEDANG DIVERIFIKASI',
                    desc: 'Tim admisi sekolah sedang meninjau kelengkapan dokumen pendaftaran yang Anda kirimkan.',
                };
            case 'rejected':
                return {
                    bg: 'bg-rose-50 border-rose-300 text-rose-800',
                    pill: 'bg-rose-100 text-rose-800',
                    label: 'BELUM DAPAT DITERIMA',
                    desc: 'Mohon maaf, kuota penerimaan telah penuh atau berkas belum memenuhi kualifikasi tahun ini.',
                };
            default:
                return {
                    bg: 'bg-blue-50 border-blue-300 text-blue-800',
                    pill: 'bg-blue-100 text-blue-800',
                    label: 'FORMULIR BERHASIL DITERIMA',
                    desc: 'Pendaftaran Anda telah tersimpan di sistem antrean seleksi admisi sekolah.',
                };
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-indigo-50/30 text-slate-800 font-sans antialiased selection:bg-indigo-500 selection:text-white pb-20">
            <Head title={`Cek Status Pendaftaran PPDB - ${schoolName}`} />

            <style>{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    body {
                        background: white !important;
                    }
                    .print-area {
                        border: 1px solid #cbd5e1 !important;
                        box-shadow: none !important;
                        max-width: 100% !important;
                    }
                }
            `}</style>

            {/* Navbar Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 no-print">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm group-hover:scale-105 transition">
                            SKB
                        </div>
                        <div>
                            <span className="font-extrabold text-sm tracking-tight text-slate-900 block group-hover:text-indigo-600 transition">
                                {schoolName}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400 block tracking-wider uppercase">
                                Pelacak Status PPDB Online
                            </span>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2">
                        <Link
                            href={route('ppdb.index')}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 transition"
                        >
                            Daftar PPDB Baru
                        </Link>
                        <Link
                            href="/"
                            className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition"
                        >
                            Beranda
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Area */}
            <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8">
                {/* Flash Message Sukses Pendaftaran */}
                {flash?.success && !dismissFlash && (
                    <div className="mb-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 shadow-sm flex items-start justify-between gap-3 no-print">
                        <div className="flex items-start gap-3">
                            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold shrink-0 mt-0.5">✓</span>
                            <div>
                                <h3 className="font-bold text-sm">Pendaftaran Berhasil Dikirim!</h3>
                                <p className="text-xs mt-0.5">{flash.success}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="text-emerald-600 hover:text-emerald-800 font-bold"
                        >
                            &times;
                        </button>
                    </div>
                )}

                {/* Form Input Query Pencarian */}
                <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm no-print mb-8">
                    <div className="text-center max-w-md mx-auto mb-6">
                        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                            Lacak Status Pendaftaran Siswa
                        </h1>
                        <p className="text-xs text-slate-500 mt-1">
                            Masukkan Nomor Registrasi PPDB dan Tanggal Lahir calon siswa untuk melihat hasil seleksi terkini.
                        </p>
                    </div>

                    <form onSubmit={handleSearch} className="max-w-md mx-auto space-y-4 text-xs">
                        <div>
                            <InputLabel htmlFor="registration_number" value="Nomor Registrasi PPDB *" />
                            <TextInput
                                id="registration_number"
                                value={data.registration_number}
                                onChange={(e) => setData('registration_number', e.target.value)}
                                placeholder="Contoh: PPDB-2026-0001"
                                className="mt-1 w-full text-xs font-mono font-bold uppercase"
                                required
                            />
                            <InputError message={errors.registration_number} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="birth_date" value="Tanggal Lahir Calon Siswa *" />
                            <TextInput
                                id="birth_date"
                                type="date"
                                value={data.birth_date}
                                onChange={(e) => setData('birth_date', e.target.value)}
                                className="mt-1 w-full text-xs"
                                required
                            />
                            <InputError message={errors.birth_date} className="mt-1" />
                        </div>

                        <PrimaryButton
                            type="submit"
                            disabled={processing}
                            className="w-full justify-center text-xs py-2.5 bg-indigo-600 hover:bg-indigo-700 font-bold shadow-md shadow-indigo-100"
                        >
                            {processing ? 'Mencari Data...' : 'Cari Status Pendaftaran'}
                        </PrimaryButton>
                    </form>
                </div>

                {/* Hasil Query / Kartu Status */}
                {application ? (
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-lg print-area space-y-6">
                        {/* Status Card Banner */}
                        {(() => {
                            const badge = statusBadge(application.status);
                            return (
                                <div className={`p-5 rounded-2xl border ${badge.bg} flex items-start gap-3`}>
                                    <div className="text-2xl mt-0.5">📌</div>
                                    <div>
                                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${badge.pill}`}>
                                            {badge.label}
                                        </span>
                                        <p className="text-xs mt-1.5 leading-relaxed font-medium">
                                            {badge.desc}
                                        </p>
                                        {application.review_notes && (
                                            <p className="text-xs mt-2 italic border-t border-slate-200/60 pt-2 font-normal">
                                                Catatan Panitia: "{application.review_notes}"
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Rincian Identitas Dokumen */}
                        <div>
                            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                                <h3 className="font-bold text-sm text-slate-900">
                                    Bukti Tanda Terima Pendaftaran PPDB
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-xs transition"
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                    </svg>
                                    <span>Cetak Tanda Terima</span>
                                </button>
                            </div>

                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Nomor Registrasi PPDB</span>
                                    <span className="font-mono font-black text-indigo-700 text-sm mt-0.5 block">
                                        {application.registration_number}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Gelombang Pendaftaran</span>
                                    <span className="font-bold text-slate-800 mt-0.5 block">
                                        {application.batch?.name || '-'}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Nama Lengkap Calon Siswa</span>
                                    <span className="font-bold text-slate-900 mt-0.5 block uppercase">
                                        {application.name}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Jalur Pembelajaran & Jenjang</span>
                                    <span className="font-bold text-slate-800 mt-0.5 block capitalize">
                                        {application.learning_type} • {application.grade_level?.name || 'Fase Fondasi'}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Tempat, Tanggal Lahir</span>
                                    <span className="font-medium text-slate-800 mt-0.5 block">
                                        {(application.birth_place || '-') + ', ' + new Date(application.birth_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </span>
                                </div>

                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <span className="text-slate-400 block text-[11px]">Nama Orang Tua / Narahubung</span>
                                    <span className="font-medium text-slate-800 mt-0.5 block">
                                        {application.father_name || application.mother_name || '-'} ({application.father_phone || application.phone || '-'})
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Kontak Bantuan */}
                        <div className="pt-4 border-t border-slate-200 text-xs text-slate-500">
                            <p>
                                Untuk pertanyaan atau informasi jadwal asesmen lebih lanjut, silakan hubungi Sekretariat Panitia PPDB <strong>{schoolName}</strong> di nomor telepon <strong>{schoolPhone}</strong> atau email <strong>{schoolEmail}</strong>.
                            </p>
                        </div>
                    </div>
                ) : initialQuery.registration_number ? (
                    <div className="bg-white rounded-3xl border border-rose-200 p-8 shadow-sm text-center max-w-md mx-auto">
                        <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full mx-auto flex items-center justify-center mb-3">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">Data Tidak Ditemukan</h3>
                        <p className="text-xs text-slate-500 mt-1">
                            Nomor registrasi <strong>{initialQuery.registration_number}</strong> dengan tanggal lahir yang dimasukkan tidak cocok dalam basis data kami. Mohon periksa kembali bukti formulir Anda.
                        </p>
                    </div>
                ) : null}
            </main>
        </div>
    );
}

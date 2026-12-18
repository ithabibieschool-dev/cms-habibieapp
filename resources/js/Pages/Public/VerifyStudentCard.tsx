import { Head, Link } from '@inertiajs/react';
import { SystemSettings } from '@/types';

interface VerifiedStudentPayload {
    id: number;
    name: string;
    nisn?: string | null;
    nis?: string | null;
    gender: 'L' | 'P';
    birth_place?: string | null;
    birth_date?: string | null;
    blood_type?: string | null;
    learning_type: string;
    status: string;
    class_name: string;
    grade_level_name: string;
    academic_year_name: string;
}

interface Props {
    data: {
        student: VerifiedStudentPayload;
        school: SystemSettings;
        verified_at: string;
    } | null;
    identifier: string;
}

export default function VerifyStudentCard({ data, identifier }: Props) {
    const isValid = !!data?.student;
    const student = data?.student;
    const school = data?.school;

    const schoolName = school?.school_name || 'Sekolah Karakter Bangsa';
    const schoolNpsn = school?.school_npsn || '69781234';
    const schoolAddress = school?.school_address || 'Jl. Pendidikan No. 45, Jakarta Selatan';
    const schoolPhone = school?.school_phone || '(021) 7890-1234';
    const schoolEmail = school?.school_email || 'info@sekolahkarakterbangsa.sch.id';

    const getStatusBadge = (status?: string) => {
        switch (status) {
            case 'aktif':
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                        Siswa Aktif Resmi
                    </span>
                );
            case 'lulus':
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
                        Alumni / Telah Lulus
                    </span>
                );
            case 'mutasi':
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        Mutasi Keluar
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800 border border-gray-300">
                        {status || 'Terdaftar'}
                    </span>
                );
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-slate-900 to-slate-950 text-white flex flex-col justify-between py-10 px-4 sm:px-6">
            <Head title={isValid ? `Verifikasi Identitas: ${student?.name}` : 'Verifikasi Kartu Pelajar'} />

            {/* Container */}
            <div className="max-w-md w-full mx-auto space-y-6">
                {/* School Header Brand */}
                <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl p-2.5 mx-auto border border-white/20 shadow-lg flex items-center justify-center">
                        {school?.school_logo_url ? (
                            <img
                                src={school.school_logo_url}
                                alt="Logo"
                                className="w-full h-full object-contain rounded-xl"
                            />
                        ) : (
                            <svg className="w-10 h-10 text-indigo-400" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z" />
                            </svg>
                        )}
                    </div>

                    <h1 className="text-lg font-black tracking-tight text-white uppercase drop-shadow-sm">
                        {schoolName}
                    </h1>
                    <div className="flex items-center justify-center gap-2 text-xs text-indigo-200">
                        <span>NPSN: {schoolNpsn}</span>
                        <span>•</span>
                        <span>Portal Validasi Pelajar</span>
                    </div>
                </div>

                {/* Main Verification Card */}
                {isValid && student ? (
                    <div className="bg-white text-gray-900 rounded-3xl shadow-2xl border border-indigo-100/30 overflow-hidden">
                        {/* Status Header Banner */}
                        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-5 text-white text-center">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-2 border border-white/40 shadow-inner">
                                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h2 className="text-base font-extrabold tracking-wide uppercase">
                                Dokumen Sah & Terverifikasi
                            </h2>
                            <p className="text-xs text-emerald-100 mt-0.5">
                                Terdaftar resmi pada Pangkalan Data Siswa Sekolah
                            </p>
                        </div>

                        {/* Student Details Body */}
                        <div className="p-6 space-y-5">
                            {/* Student Name & Status */}
                            <div className="text-center pb-4 border-b border-gray-100">
                                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">
                                    {student.name}
                                </h3>
                                <div className="mt-2 flex items-center justify-center gap-2">
                                    {getStatusBadge(student.status)}
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                        student.learning_type === 'homeschooling'
                                            ? 'bg-amber-100 text-amber-800'
                                            : 'bg-indigo-100 text-indigo-800'
                                    }`}>
                                        {student.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'}
                                    </span>
                                </div>
                            </div>

                            {/* Key-Value Details */}
                            <div className="space-y-3 text-xs">
                                <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                                    <span className="text-gray-400 font-medium">Nomor Induk Siswa Nasional (NISN)</span>
                                    <span className="font-mono font-bold text-indigo-700 text-sm">
                                        {student.nisn || '-'}
                                    </span>
                                </div>

                                {student.nis && (
                                    <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                                        <span className="text-gray-400 font-medium">Nomor Induk Siswa (NIS)</span>
                                        <span className="font-mono font-semibold text-gray-800">
                                            {student.nis}
                                        </span>
                                    </div>
                                )}

                                <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                                    <span className="text-gray-400 font-medium">Rombel / Kelas</span>
                                    <span className="font-bold text-gray-800">
                                        {student.class_name} ({student.grade_level_name})
                                    </span>
                                </div>

                                <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                                    <span className="text-gray-400 font-medium">Jenis Kelamin</span>
                                    <span className="font-semibold text-gray-800">
                                        {student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                                    <span className="text-gray-400 font-medium">Tempat, Tanggal Lahir</span>
                                    <span className="font-medium text-gray-800">
                                        {student.birth_place || '-'}, {student.birth_date || '-'}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                                    <span className="text-gray-400 font-medium">Tahun Ajaran Aktif</span>
                                    <span className="font-semibold text-gray-700">
                                        {student.academic_year_name}
                                    </span>
                                </div>

                                {student.blood_type && (
                                    <div className="flex justify-between items-center py-1.5 border-b border-gray-100">
                                        <span className="text-gray-400 font-medium">Golongan Darah</span>
                                        <span className="font-bold text-gray-800">
                                            {student.blood_type}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Verification Timestamp */}
                            <div className="bg-slate-50 p-3.5 rounded-xl border border-gray-200/80 text-[11px] text-gray-500 space-y-1">
                                <div className="flex items-center text-gray-700 font-semibold">
                                    <svg className="w-3.5 h-3.5 text-emerald-600 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                    Validasi Server Resmi
                                </div>
                                <p>
                                    Diverifikasi pada: <span className="font-mono text-gray-700">{data?.verified_at}</span>
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Error State / Not Found */
                    <div className="bg-white text-gray-900 rounded-3xl shadow-2xl p-6 text-center space-y-4 border border-rose-200">
                        <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Identitas Siswa Tidak Ditemukan
                            </h2>
                            <p className="text-xs text-gray-500 mt-1">
                                Nomor pengenal <strong className="font-mono text-rose-600 font-bold">"{identifier}"</strong> tidak tercatat dalam basis data resmi sekolah.
                            </p>
                        </div>

                        <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-500 text-left space-y-1">
                            <p className="font-semibold text-gray-700">Kemungkinan penyebab:</p>
                            <ul className="list-disc list-inside space-y-0.5 text-gray-600">
                                <li>Kode QR rusak atau tidak lengkap saat dipindai.</li>
                                <li>Kartu pelajar telah kadaluarsa atau ditarik oleh pihak sekolah.</li>
                                <li>Nomor identitas belum didaftarkan oleh bagian Tata Usaha.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {/* Footer Action */}
                <div className="text-center space-y-2">
                    <p className="text-[11px] text-slate-400">
                        {schoolAddress} • Telp: {schoolPhone}
                    </p>
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center text-xs font-semibold text-indigo-300 hover:text-white transition"
                        >
                            ← Kembali ke Beranda Sekolah
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

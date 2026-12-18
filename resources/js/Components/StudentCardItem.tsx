import { AcademicYear, StudentCardItem as StudentCardItemType, SystemSettings } from '@/types';
import { useState } from 'react';

interface Props {
    student: StudentCardItemType;
    school: SystemSettings;
    academicYear?: AcademicYear | null;
    principalName?: string | null;
    principalNip?: string | null;
    mode?: 'interactive' | 'both' | 'front-only' | 'back-only';
    className?: string;
    onPrint?: () => void;
}

export default function StudentCardItem({
    student,
    school,
    academicYear,
    principalName,
    principalNip,
    mode = 'interactive',
    className = '',
}: Props) {
    const [isFlipped, setIsFlipped] = useState(false);

    const schoolName = school?.school_name || 'Sekolah Karakter Bangsa';
    const schoolNpsn = school?.school_npsn || '69781234';
    const schoolAddress = school?.school_address || 'Jl. Pendidikan No. 45, Jakarta Selatan';
    const schoolPhone = school?.school_phone || '(021) 7890-1234';
    const schoolEmail = school?.school_email || 'info@sekolahkarakterbangsa.sch.id';

    const effectivePrincipalName = principalName || school?.school_principal_name || 'Kepala Sekolah';
    const effectivePrincipalNip = principalNip || school?.school_principal_nip || '-';

    const formatDate = (dateStr?: string | null) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    // QR Code API url
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
        student.qr_verification_url
    )}`;

    // Front Side Component
    const CardFront = () => (
        <div
            className="w-[85.6mm] h-[54mm] bg-gradient-to-br from-white via-indigo-50/30 to-slate-50 text-gray-900 rounded-[3.5mm] border border-indigo-200/90 shadow-md relative overflow-hidden flex flex-col justify-between p-[3mm] select-none print:shadow-none print:border-gray-300 print:rounded-[3mm]"
            style={{ boxSizing: 'border-box' }}
        >
            {/* Header background ornament */}
            <div className="absolute top-0 left-0 right-0 h-[14.5mm] bg-gradient-to-r from-indigo-700 via-indigo-800 to-indigo-900 -z-0" />
            <div className="absolute top-0 right-0 w-[28mm] h-[14.5mm] bg-white/10 skew-x-12 -z-0" />

            {/* Header Content */}
            <div className="relative z-10 flex items-center justify-between text-white pb-[1mm] border-b border-indigo-400/40">
                <div className="flex items-center gap-[2mm]">
                    <div className="w-[8mm] h-[8mm] bg-white rounded-full flex items-center justify-center p-[0.6mm] shadow-sm shrink-0">
                        {school?.school_logo_url ? (
                            <img
                                src={school.school_logo_url}
                                alt="Logo"
                                className="w-full h-full object-contain rounded-full"
                            />
                        ) : (
                            <svg className="w-full h-full text-indigo-700" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z" />
                            </svg>
                        )}
                    </div>
                    <div>
                        <h4 className="text-[2.7mm] font-black uppercase tracking-tight leading-tight line-clamp-1 drop-shadow-sm">
                            {schoolName}
                        </h4>
                        <div className="flex items-center gap-[1.5mm] text-[1.9mm] text-indigo-100 font-medium leading-none mt-[0.4mm]">
                            <span>NPSN: {schoolNpsn}</span>
                            <span>•</span>
                            <span className="font-bold text-amber-300">KARTU PELAJAR</span>
                        </div>
                    </div>
                </div>

                <div className="text-right shrink-0">
                    <span className="inline-block px-[1.8mm] py-[0.5mm] rounded-[1mm] bg-indigo-950/60 border border-indigo-400/40 text-[1.8mm] font-semibold text-indigo-100 uppercase tracking-wider">
                        {student.academic_year_name || academicYear?.name || 'TA 2026/2027'}
                    </span>
                </div>
            </div>

            {/* Body Content */}
            <div className="relative z-10 flex gap-[3.5mm] items-center my-auto pt-[1mm]">
                {/* Foto Siswa */}
                <div className="shrink-0 flex flex-col items-center">
                    <div className="w-[20mm] h-[25mm] rounded-[2mm] border-[0.6mm] border-indigo-600/40 overflow-hidden bg-indigo-100 shadow-sm flex items-center justify-center relative">
                        {student.photo_url ? (
                            <img
                                src={student.photo_url}
                                alt={student.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-indigo-100 to-indigo-200 text-indigo-600">
                                <svg className="w-[10mm] h-[10mm]" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                </svg>
                                <span className="text-[1.8mm] font-bold mt-[0.5mm] uppercase">
                                    {student.gender === 'L' ? 'LAKI-LAKI' : 'PEREMPUAN'}
                                </span>
                            </div>
                        )}
                        <span className={`absolute bottom-0 inset-x-0 text-center text-[1.6mm] font-bold py-[0.3mm] text-white ${
                            student.gender === 'L' ? 'bg-blue-600/90' : 'bg-pink-600/90'
                        }`}>
                            {student.gender === 'L' ? 'L' : 'P'}
                        </span>
                    </div>

                    {/* Golongan Darah */}
                    {student.blood_type && (
                        <span className="mt-[1mm] text-[1.7mm] font-semibold text-gray-500 bg-gray-100 px-[1.5mm] py-[0.2mm] rounded border border-gray-200">
                            Gol. Darah: <strong>{student.blood_type}</strong>
                        </span>
                    )}
                </div>

                {/* Data Biodata Siswa */}
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <h3 className="text-[3.2mm] font-black text-gray-900 tracking-tight leading-tight truncate uppercase">
                        {student.name}
                    </h3>

                    <div className="mt-[1mm] space-y-[0.7mm] text-[2.1mm] text-gray-700">
                        <div className="flex items-center">
                            <span className="w-[15mm] text-gray-400 font-medium">NISN / NIS</span>
                            <span className="mr-[1mm] text-gray-400">:</span>
                            <span className="font-mono font-bold text-indigo-700 truncate">
                                {student.nisn || '-'}{student.nis ? ` / ${student.nis}` : ''}
                            </span>
                        </div>
                        <div className="flex items-center">
                            <span className="w-[15mm] text-gray-400 font-medium">Rombel</span>
                            <span className="mr-[1mm] text-gray-400">:</span>
                            <span className="font-semibold text-gray-800 truncate">
                                {student.class_name || student.grade_level_name || 'Kelas Belum Ditentukan'}
                            </span>
                        </div>
                        <div className="flex items-center">
                            <span className="w-[15mm] text-gray-400 font-medium">TTL</span>
                            <span className="mr-[1mm] text-gray-400">:</span>
                            <span className="font-medium text-gray-800 truncate">
                                {student.birth_place || '-'}, {formatDate(student.birth_date)}
                            </span>
                        </div>
                        <div className="flex items-center">
                            <span className="w-[15mm] text-gray-400 font-medium">Jalur</span>
                            <span className="mr-[1mm] text-gray-400">:</span>
                            <span className={`inline-block px-[1.5mm] py-[0.2mm] rounded text-[1.8mm] font-semibold ${
                                student.learning_type === 'homeschooling'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-800'
                            }`}>
                                {student.learning_type === 'homeschooling' ? 'Homeschooling' : 'Reguler'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* QR Code Verifikasi */}
                <div className="shrink-0 flex flex-col items-center justify-center pl-[1mm]">
                    <div className="w-[15.5mm] h-[15.5mm] bg-white p-[0.7mm] rounded-[1.5mm] border border-gray-200 shadow-sm flex items-center justify-center">
                        <img
                            src={qrCodeUrl}
                            alt="QR Verifikasi"
                            className="w-full h-full object-contain"
                        />
                    </div>
                    <span className="text-[1.5mm] font-bold text-gray-400 tracking-wider uppercase mt-[0.8mm]">
                        SCAN VERIFIKASI
                    </span>
                </div>
            </div>

            {/* Bottom Bar: Barcode / Status */}
            <div className="relative z-10 pt-[1mm] border-t border-gray-200/80 flex items-center justify-between text-[1.8mm] text-gray-500">
                <div className="font-mono font-semibold tracking-wider text-gray-600">
                    *{student.barcode_value}*
                </div>
                <div className="flex items-center gap-[1.5mm]">
                    <span className="w-[1.6mm] h-[1.6mm] rounded-full bg-emerald-500 inline-block" />
                    <span className="font-bold text-emerald-700 uppercase">SISWA AKTIF RESMI</span>
                </div>
            </div>
        </div>
    );

    // Back Side Component
    const CardBack = () => (
        <div
            className="w-[85.6mm] h-[54mm] bg-white text-gray-900 rounded-[3.5mm] border border-indigo-200/90 shadow-md relative overflow-hidden flex flex-col justify-between p-[3mm] select-none print:shadow-none print:border-gray-300 print:rounded-[3mm]"
            style={{ boxSizing: 'border-box' }}
        >
            {/* Top Bar ornament */}
            <div className="absolute top-0 left-0 right-0 h-[2.5mm] bg-indigo-700" />

            {/* Header Ketentuan */}
            <div className="pt-[1mm] border-b border-gray-200 pb-[1mm]">
                <h4 className="text-[2.4mm] font-black text-center uppercase tracking-tight text-indigo-900">
                    TATA TERTIB & KETENTUAN KARTU PELAJAR
                </h4>
                <p className="text-[1.7mm] text-center text-gray-400 font-medium">
                    {schoolName}
                </p>
            </div>

            {/* Butir Ketentuan */}
            <div className="my-auto py-[1mm] space-y-[1mm] text-[1.9mm] text-gray-600 leading-tight">
                <div className="flex items-start gap-[1.5mm]">
                    <span className="font-bold text-indigo-600 shrink-0">1.</span>
                    <span>Kartu ini adalah tanda bukti identitas resmi peserta didik di {schoolName}.</span>
                </div>
                <div className="flex items-start gap-[1.5mm]">
                    <span className="font-bold text-indigo-600 shrink-0">2.</span>
                    <span>Wajib dibawa setiap hari selama kegiatan pembelajaran dan agenda sekolah.</span>
                </div>
                <div className="flex items-start gap-[1.5mm]">
                    <span className="font-bold text-indigo-600 shrink-0">3.</span>
                    <span>Dilarang mencoret, merusak, atau meminjamkan kartu ini kepada orang lain.</span>
                </div>
                <div className="flex items-start gap-[1.5mm]">
                    <span className="font-bold text-indigo-600 shrink-0">4.</span>
                    <span>Bagi yang menemukan kartu ini, mohon mengembalikan ke kantor Tata Usaha sekolah.</span>
                </div>
            </div>

            {/* Legalitas: Tanda Tangan & Stempel */}
            <div className="pt-[1mm] border-t border-gray-200 flex items-end justify-between">
                {/* Kontak Sekolah */}
                <div className="text-[1.7mm] text-gray-500 space-y-[0.3mm] max-w-[42mm]">
                    <p className="font-semibold text-gray-800 truncate">{schoolAddress}</p>
                    <p>Telp: {schoolPhone} • Email: {schoolEmail}</p>
                </div>

                {/* Tanda Tangan & Stempel Digital */}
                <div className="text-right shrink-0 relative pr-[1mm]">
                    <p className="text-[1.8mm] text-gray-500 font-medium">
                        Kepala Sekolah,
                    </p>
                    
                    {/* Stempel & Paraf Area */}
                    <div className="h-[7mm] flex items-center justify-end relative my-[0.3mm]">
                        {/* Stempel Bulat Imitasi */}
                        <div className="absolute right-[12mm] w-[8mm] h-[8mm] rounded-full border-[0.4mm] border-blue-600/40 text-blue-700/50 flex items-center justify-center text-[1.2mm] font-bold uppercase rotate-[-12deg] pointer-events-none">
                            STEMPEL
                        </div>
                        {/* TTD Signature Font */}
                        <span className="font-serif italic font-bold text-[3mm] text-indigo-900 tracking-wider">
                            {effectivePrincipalName ? effectivePrincipalName.split(' ')[0] : 'Admin'}
                        </span>
                    </div>

                    <p className="text-[2.1mm] font-bold text-gray-900 underline leading-none">
                        {effectivePrincipalName}
                    </p>
                    <p className="text-[1.7mm] font-mono text-gray-500 leading-none mt-[0.4mm]">
                        NIP: {effectivePrincipalNip}
                    </p>
                </div>
            </div>
        </div>
    );

    // MODE: Render Both Side-by-Side (Untuk Mode Cetak / Lembar A4)
    if (mode === 'both') {
        return (
            <div className={`flex flex-wrap items-center gap-[4mm] ${className}`}>
                <div className="student-card-front print:m-0">
                    <CardFront />
                </div>
                <div className="student-card-back print:m-0">
                    <CardBack />
                </div>
            </div>
        );
    }

    if (mode === 'front-only') {
        return (
            <div className={`student-card-front ${className}`}>
                <CardFront />
            </div>
        );
    }

    if (mode === 'back-only') {
        return (
            <div className={`student-card-back ${className}`}>
                <CardBack />
            </div>
        );
    }

    // MODE: Interactive Flip Card (Untuk Pratinjau Layar Web)
    return (
        <div className={`flex flex-col items-center ${className}`}>
            {/* 3D Flip Card Container */}
            <div
                className="group cursor-pointer select-none"
                style={{ perspective: '1000px' }}
                onClick={() => setIsFlipped(!isFlipped)}
                title="Klik untuk membalik kartu (Depan / Belakang)"
            >
                <div
                    className="relative transition-transform duration-500"
                    style={{
                        transformStyle: 'preserve-3d',
                        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    }}
                >
                    {/* Front Face */}
                    <div
                        className="backface-hidden"
                        style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                        }}
                    >
                        <CardFront />
                    </div>

                    {/* Back Face */}
                    <div
                        className="absolute inset-0 backface-hidden"
                        style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'rotateY(180deg)',
                        }}
                    >
                        <CardBack />
                    </div>
                </div>
            </div>

            {/* Flip helper indicator */}
            <div className="mt-2.5 flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="inline-flex items-center text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
                >
                    <svg className="w-3.5 h-3.5 mr-1 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    {isFlipped ? 'Tampilkan Sisi Depan' : 'Tampilkan Sisi Belakang'}
                </button>
            </div>
        </div>
    );
}

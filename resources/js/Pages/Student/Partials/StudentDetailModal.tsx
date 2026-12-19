import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Student } from '@/types';
import { formatFullAddress } from '@/Utils/formatters';
import { Link } from '@inertiajs/react';
import React from 'react';

interface Props {
    student: Student | null;
    show: boolean;
    onClose: () => void;
    onEdit: (student: Student) => void;
}

export default function StudentDetailModal({
    student,
    show,
    onClose,
    onEdit,
}: Props) {
    if (!student) return null;

    const formatWaLink = (phone: string | null | undefined) => {
        if (!phone) return null;
        const cleaned = phone.replace(/\D/g, '').replace(/^0/, '62');
        return `https://wa.me/${cleaned}`;
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="3xl">
            <div className="overflow-hidden rounded-2xl bg-white">
                {/* Header Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 bg-gray-50/70 p-6">
                    <div className="flex items-center gap-4">
                        <div
                            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-bold shadow-xs ${
                                student.gender === 'L'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-rose-100 text-rose-700'
                            }`}
                        >
                            {student.name.charAt(0)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg font-bold text-gray-900">
                                    {student.name}
                                </h3>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                        student.status === 'aktif'
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : student.status === 'calon_siswa'
                                            ? 'bg-amber-100 text-amber-800'
                                            : student.status === 'lulus'
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-rose-100 text-rose-800'
                                    }`}
                                >
                                    {student.status.replace('_', ' ')}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500 font-mono mt-0.5">
                                NISN: {student.nisn || '-'} | NIS: {student.nis || '-'}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                                <span
                                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                        student.learning_type === 'homeschooling'
                                            ? 'bg-purple-100 text-purple-700'
                                            : 'bg-blue-100 text-blue-700'
                                    }`}
                                >
                                    Jalur: {student.learning_type === 'homeschooling' ? '★ Homeschooling' : 'Reguler'}
                                </span>
                                {student.current_class && (
                                    <span className="rounded-md bg-gray-200/70 px-2 py-0.5 text-[10px] font-semibold text-gray-700">
                                        Kelas: {student.current_class.name}
                                    </span>
                                )}
                                {student.branch && (
                                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                                        Cabang: {student.branch.name}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="self-start sm:self-center rounded-lg p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content Grid */}
                <div className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        {/* Section 1: Identitas Pribadi */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-4 space-y-2.5 shadow-2xs">
                            <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center gap-1.5">
                                <span>👤</span> Identitas Pribadi
                            </h4>
                            <div className="space-y-1.5 text-gray-700">
                                <div className="flex justify-between py-0.5 border-b border-gray-50">
                                    <span className="text-gray-500">NIK:</span>
                                    <strong className="font-mono">{student.nik || '-'}</strong>
                                </div>
                                <div className="flex justify-between py-0.5 border-b border-gray-50">
                                    <span className="text-gray-500">Tempat, Tgl Lahir:</span>
                                    <span>
                                        {student.birth_place || '-'}, {student.birth_date || '-'}
                                    </span>
                                </div>
                                <div className="flex justify-between py-0.5 border-b border-gray-50">
                                    <span className="text-gray-500">Jenis Kelamin:</span>
                                    <span>{student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                                </div>
                                <div className="flex justify-between py-0.5 border-b border-gray-50">
                                    <span className="text-gray-500">Agama:</span>
                                    <span>{student.religion || '-'}</span>
                                </div>
                                <div className="flex justify-between py-0.5 border-b border-gray-50">
                                    <span className="text-gray-500">Gol. Darah:</span>
                                    <span className="font-bold">{student.blood_type || '-'}</span>
                                </div>
                                <div className="flex justify-between py-0.5 border-b border-gray-50">
                                    <span className="text-gray-500">Telepon / WhatsApp:</span>
                                    <span>{student.phone || '-'}</span>
                                </div>
                                <div className="flex justify-between py-0.5 border-b border-gray-50">
                                    <span className="text-gray-500">Email:</span>
                                    <span>{student.email || '-'}</span>
                                </div>
                                <div className="py-0.5">
                                    <span className="text-gray-500 block mb-0.5">Alamat Tempat Tinggal:</span>
                                    <p className="text-gray-800 bg-gray-50 p-2 rounded-lg text-[11px] leading-relaxed">
                                        {formatFullAddress(student) || '-'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Orang Tua & Kontak Darurat */}
                        <div className="rounded-2xl border border-gray-200 bg-white p-4 space-y-2.5 shadow-2xs">
                            <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center gap-1.5">
                                <span>👨‍👩‍👧</span> Orang Tua & Kontak Darurat
                            </h4>
                            <div className="space-y-2.5 text-gray-700">
                                {/* Ayah */}
                                <div className="bg-gray-50/80 p-2.5 rounded-xl border border-gray-100">
                                    <span className="text-[10px] text-gray-400 uppercase font-bold block">
                                        Ayah Kandung
                                    </span>
                                    <div className="flex items-center justify-between mt-0.5">
                                        <span className="font-semibold text-gray-900">
                                            {student.father_name || '-'}
                                        </span>
                                        {student.father_phone && (
                                            <a
                                                href={formatWaLink(student.father_phone) || '#'}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold hover:underline"
                                            >
                                                <span>WA: {student.father_phone}</span>
                                            </a>
                                        )}
                                    </div>
                                </div>

                                {/* Ibu */}
                                <div className="bg-gray-50/80 p-2.5 rounded-xl border border-gray-100">
                                    <span className="text-[10px] text-gray-400 uppercase font-bold block">
                                        Ibu Kandung
                                    </span>
                                    <div className="flex items-center justify-between mt-0.5">
                                        <span className="font-semibold text-gray-900">
                                            {student.mother_name || '-'}
                                        </span>
                                        {student.mother_phone && (
                                            <a
                                                href={formatWaLink(student.mother_phone) || '#'}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold hover:underline"
                                            >
                                                <span>WA: {student.mother_phone}</span>
                                            </a>
                                        )}
                                    </div>
                                </div>

                                {/* Kontak Darurat */}
                                <div className="bg-amber-50/60 p-2.5 rounded-xl border border-amber-200/60">
                                    <span className="text-[10px] text-amber-800 uppercase font-bold block">
                                        Kontak Darurat
                                    </span>
                                    <div className="flex items-center justify-between mt-0.5">
                                        <span className="font-semibold text-gray-900">
                                            {student.emergency_contact_name || student.guardian_name || '-'}
                                        </span>
                                        {student.emergency_contact_phone && (
                                            <span className="text-[11px] text-amber-900 font-mono font-bold">
                                                {student.emergency_contact_phone}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Riwayat Kesehatan / Khusus */}
                        <div className="md:col-span-2 rounded-2xl border border-gray-200 bg-white p-4 space-y-2 shadow-2xs">
                            <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center gap-1.5">
                                <span>🩺</span> Catatan Riwayat Kesehatan & Kebutuhan Khusus (IEP)
                            </h4>
                            <p className="text-gray-700 whitespace-pre-line text-xs bg-gray-50 p-3 rounded-xl border border-gray-100 leading-relaxed">
                                {student.medical_history ||
                                    'Tidak ada riwayat alergi, penyakit khusus, atau catatan kebutuhan belajar yang dicatat.'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-100 bg-gray-50/80 px-6 py-4">
                    <div className="flex items-center gap-2">
                        {/* Link to full dossier */}
                        <Link
                            href={route('students.show', student.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-brand-dark transition"
                        >
                            <span>Lihat Buku Induk Lengkap</span>
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </Link>
                        <a
                            href={route('student-cards.print-single', student.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition shadow-2xs"
                        >
                            <span>🪪 Cetak Kartu</span>
                        </a>
                    </div>

                    <div className="flex items-center gap-2">
                        <SecondaryButton type="button" onClick={onClose} className="text-xs">
                            Tutup
                        </SecondaryButton>
                        <PrimaryButton
                            type="button"
                            onClick={() => {
                                onClose();
                                onEdit(student);
                            }}
                            className="text-xs"
                        >
                            Edit Siswa
                        </PrimaryButton>
                    </div>
                </div>
            </div>
        </Modal>
    );
}

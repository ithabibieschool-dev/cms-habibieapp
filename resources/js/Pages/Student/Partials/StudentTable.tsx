import PrimaryButton from '@/Components/PrimaryButton';
import { PaginatedData, Student } from '@/types';
import { Link } from '@inertiajs/react';
import React from 'react';

interface Props {
    students: PaginatedData<Student>;
    onOpenDetail: (student: Student) => void;
    onOpenEdit: (student: Student) => void;
    onDelete: (student: Student) => void;
    onOpenCreate: () => void;
}

export default function StudentTable({
    students,
    onOpenDetail,
    onOpenEdit,
    onDelete,
    onOpenCreate,
}: Props) {
    if (!students || !students.data || students.data.length === 0) {
        return (
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-xs">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                    <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                        />
                    </svg>
                </div>
                <h4 className="mt-4 text-base font-bold text-gray-800">
                    Tidak ada data siswa ditemukan
                </h4>
                <p className="mt-1 text-xs text-gray-500 max-w-sm mx-auto">
                    Sesuaikan filter pencarian di atas atau daftarkan peserta didik baru ke Buku Induk.
                </p>
                <div className="mt-5">
                    <PrimaryButton type="button" onClick={onOpenCreate} className="text-xs">
                        + Registrasi Siswa Baru
                    </PrimaryButton>
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-50/75 text-gray-600 font-semibold uppercase tracking-wider text-[11px]">
                        <tr>
                            <th className="py-3.5 pl-4 pr-3 min-w-[220px]">Siswa & Identitas</th>
                            <th className="py-3.5 px-3">Jalur Belajar</th>
                            <th className="py-3.5 px-3 min-w-[140px]">Rombel Kelas</th>
                            <th className="py-3.5 px-3 min-w-[180px]">Orang Tua / Wali</th>
                            <th className="py-3.5 px-3 text-center">Status</th>
                            <th className="py-3.5 pr-4 text-right min-w-[140px]">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {students.data.map((student) => {
                            const parentName =
                                student.father_name ||
                                student.mother_name ||
                                student.guardian_name ||
                                '-';
                            const parentPhone =
                                student.father_phone ||
                                student.mother_phone ||
                                student.emergency_contact_phone ||
                                '';
                            const waClean = parentPhone
                                ? parentPhone.replace(/\D/g, '').replace(/^0/, '62')
                                : '';

                            return (
                                <tr key={student.id} className="transition hover:bg-gray-50/80">
                                    {/* Siswa & Identitas */}
                                    <td className="py-3.5 pl-4 pr-3">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold text-xs shadow-2xs ${
                                                    student.gender === 'L'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-rose-100 text-rose-700'
                                                }`}
                                            >
                                                {student.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => onOpenDetail(student)}
                                                        className="font-bold text-gray-900 hover:text-brand-primary text-left transition"
                                                    >
                                                        {student.name}
                                                    </button>
                                                    <span className="text-[10px] text-gray-400">
                                                        ({student.gender})
                                                    </span>
                                                    {student.branch && (
                                                        <span
                                                            className="inline-flex items-center rounded px-1.5 py-0.2 text-[9px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                            title={student.branch.name}
                                                        >
                                                            {student.branch.code}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                                                    NISN: {student.nisn || '-'} | NIS: {student.nis || '-'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Jalur Belajar */}
                                    <td className="py-3.5 px-3">
                                        {student.learning_type === 'homeschooling' ? (
                                            <span className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2.5 py-1 text-[11px] font-bold text-purple-700 border border-purple-200/60">
                                                <span>★</span> Homeschooling
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 border border-blue-200/60">
                                                Reguler
                                            </span>
                                        )}
                                    </td>

                                    {/* Kelas Rombel & Tingkatan Akademik */}
                                    <td className="py-3.5 px-3">
                                        {student.current_class ? (
                                            <div>
                                                <span className="font-semibold text-gray-900">
                                                    {student.current_class.name}
                                                </span>
                                                {student.current_class.homeroom_teacher && (
                                                    <p className="text-[10px] text-gray-500 truncate max-w-[130px]">
                                                        Wali: {student.current_class.homeroom_teacher.name}
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                                                Belum Dialokasikan
                                            </span>
                                        )}
                                        {(student.grade_level?.name || student.current_class?.grade_level?.name) && (
                                            <p className="text-[10px] font-semibold text-indigo-700 mt-0.5">
                                                Tingkat: {student.grade_level?.name || student.current_class?.grade_level?.name}
                                            </p>
                                        )}
                                    </td>

                                    {/* Orang Tua / Wali & WhatsApp Action */}
                                    <td className="py-3.5 px-3">
                                        <p className="font-medium text-gray-800">
                                            {parentName}
                                        </p>
                                        {parentPhone ? (
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-[10px] text-gray-500 font-mono">
                                                    {parentPhone}
                                                </span>
                                                <a
                                                    href={`https://wa.me/${waClean}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1 py-0.2 text-[9px] font-bold text-emerald-700 hover:bg-emerald-100 transition"
                                                    title="Kirim Pesan WhatsApp ke Orang Tua"
                                                >
                                                    <span>WA</span>
                                                </a>
                                            </div>
                                        ) : (
                                            <span className="text-[10px] text-gray-400 font-mono">-</span>
                                        )}
                                    </td>

                                    {/* Status Siswa */}
                                    <td className="py-3.5 px-3 text-center">
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                                                student.status === 'aktif'
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : student.status === 'belum_ada_kelas'
                                                    ? 'bg-slate-100 text-slate-700'
                                                    : student.status === 'calon_siswa'
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : student.status === 'lulus'
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-rose-100 text-rose-800'
                                            }`}
                                        >
                                            {student.status.replace(/_/g, ' ')}
                                        </span>
                                    </td>

                                    {/* Action Buttons */}
                                    <td className="py-3.5 pr-4 text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {/* Cetak Kartu Pelajar */}
                                            <a
                                                href={route('student-cards.print-single', student.id)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="rounded-lg p-1.5 text-purple-600 hover:bg-purple-50 transition"
                                                title="Cetak Kartu Pelajar"
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                                </svg>
                                            </a>

                                            {/* Detail Ringkas Modal */}
                                            <button
                                                type="button"
                                                onClick={() => onOpenDetail(student)}
                                                className="rounded-lg p-1.5 text-brand-primary hover:bg-brand-light transition"
                                                title="Lihat Detail Ringkas Siswa"
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </button>

                                            {/* Link ke Profil Buku Induk Lengkap */}
                                            <Link
                                                href={route('students.show', student.id)}
                                                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition"
                                                title="Buka Profil Lengkap & Riwayat Perkembangan Siswa"
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                </svg>
                                            </Link>

                                            {/* Edit Siswa */}
                                            <button
                                                type="button"
                                                onClick={() => onOpenEdit(student)}
                                                className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 transition"
                                                title="Edit Biodata Siswa"
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                </svg>
                                            </button>

                                            {/* Hapus Siswa */}
                                            <button
                                                type="button"
                                                onClick={() => onDelete(student)}
                                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 transition"
                                                title="Hapus Siswa"
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination Links */}
            {students.links && students.links.length > 3 && (
                <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 bg-gray-50/50 px-4 py-3 sm:px-6 gap-3">
                    <div className="text-xs text-gray-500">
                        Menampilkan {students.from || 0} - {students.to || 0} dari{' '}
                        <strong className="text-gray-800">{students.total}</strong> siswa
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                        {students.links.map((link, idx) => (
                            <Link
                                key={idx}
                                href={link.url || '#'}
                                preserveScroll
                                preserveState
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`rounded-lg px-2.5 py-1 text-xs transition ${
                                    link.active
                                        ? 'bg-brand-primary text-white font-bold'
                                        : link.url
                                        ? 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200 shadow-2xs'
                                        : 'text-gray-400 cursor-not-allowed'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

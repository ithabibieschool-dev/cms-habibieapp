import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import StudentCardItem from '@/Components/StudentCardItem';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { GradeLevel, PageProps, SchoolClass, StudentCardBatchData, StudentCardItem as StudentCardItemType } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    classes: Array<SchoolClass & { grade_level?: GradeLevel | null }>;
    selectedClassId: number;
    cardData: StudentCardBatchData | null;
}

export default function StudentCardsIndex({
    classes,
    selectedClassId,
    cardData,
}: Props) {
    const { systemSettings, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [search, setSearch] = useState('');

    const handleClassChange = (classId: string) => {
        router.get(
            route('student-cards.index'),
            { class_id: classId },
            { preserveState: true }
        );
    };

    // Filter students by search
    const filteredStudents = (cardData?.students || []).filter((s: StudentCardItemType) => {
        const q = search.toLowerCase();
        return (
            s.name.toLowerCase().includes(q) ||
            (s.nisn && s.nisn.includes(q)) ||
            (s.nis && s.nis.includes(q))
        );
    });

    const activeClass = classes.find((c) => c.id === selectedClassId);

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 leading-tight">
                            Kartu Pelajar Digital & Cetak PVC
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Generator identitas siswa otomatis berstandar ID Card CR80 dengan kode QR verifikasi publik dan cetak massal A4.
                        </p>
                    </div>

                    {cardData && cardData.students.length > 0 && (
                        <div className="flex items-center gap-2">
                            <a
                                href={route('student-cards.print-batch', { class_id: selectedClassId })}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition"
                            >
                                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Cetak Massal Kelas Ini (A4)
                            </a>
                        </div>
                    )}
                </div>
                )
            }
        >
            <Head title="Kartu Pelajar Digital" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🪪 KARTU PELAJAR DIGITAL &amp; CETAK PVC
                        </span>
                        {cardData && cardData.students.length > 0 && (
                            <a
                                href={route('student-cards.print-batch', { class_id: selectedClassId })}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 text-[11px] font-bold rounded-sm bg-blue-600 text-white hover:bg-blue-700"
                            >
                                🖨️ Cetak Massal (A4)
                            </a>
                        )}
                    </div>
                )}
                {/* Filter Rombel & Search Bar */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                        <label htmlFor="select-class" className="text-sm font-bold text-gray-700 shrink-0">
                            Pilih Rombel / Kelas:
                        </label>
                        <select
                            id="select-class"
                            value={selectedClassId}
                            onChange={(e) => handleClassChange(e.target.value)}
                            className="w-full sm:w-64 text-sm font-semibold border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-xl shadow-sm"
                        >
                            {classes.length === 0 ? (
                                <option value="0">Belum ada kelas terdaftar</option>
                            ) : (
                                classes.map((cls) => (
                                    <option key={cls.id} value={cls.id}>
                                        {cls.name} {cls.grade_level ? `(${cls.grade_level.name})` : ''}
                                    </option>
                                ))
                            )}
                        </select>
                    </div>

                    <div className="w-full md:w-72">
                        <TextInput
                            type="text"
                            placeholder="Cari nama siswa / NISN..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full text-sm rounded-xl"
                        />
                    </div>
                </div>

                {/* Class Info Banner */}
                {cardData && (
                    <div className="bg-gradient-to-r from-indigo-50 via-white to-purple-50 p-5 rounded-2xl border border-indigo-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="p-3 bg-indigo-600 text-white rounded-xl shadow-sm shrink-0">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-gray-900">
                                    {cardData.class.name} — {cardData.class.grade_level?.name || 'Semua Jenjang'}
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Tahun Ajaran: <span className="font-semibold text-gray-700">{cardData.academic_year?.name || 'Aktif'}</span> • Total Siswa: <span className="font-semibold text-indigo-600">{cardData.students.length} siswa</span>
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-500 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                            <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Klik kartu untuk membalik sisi depan & belakang</span>
                        </div>
                    </div>
                )}

                {/* Cards Grid Gallery */}
                {cardData && filteredStudents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredStudents.map((student) => {
                            const identifier = student.nisn || student.nis || student.id;

                            return (
                                <div
                                    key={student.id}
                                    className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition flex flex-col items-center justify-between"
                                >
                                    {/* 3D Interactive Card */}
                                    <StudentCardItem
                                        student={student}
                                        school={cardData.school || systemSettings}
                                        academicYear={cardData.academic_year}
                                        principalName={cardData.principal_name}
                                        principalNip={cardData.principal_nip}
                                        mode="interactive"
                                    />

                                    {/* Card Action Footer */}
                                    <div className="w-full mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                                        <div className="text-left min-w-0">
                                            <p className="text-xs font-bold text-gray-900 truncate">
                                                {student.name}
                                            </p>
                                            <p className="text-[11px] font-mono text-gray-400 truncate">
                                                NISN: {student.nisn || '-'}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <a
                                                href={route('students.verify-card', identifier)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title="Uji Verifikasi QR Publik"
                                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                                </svg>
                                            </a>

                                            <a
                                                href={route('student-cards.print-single', student.id)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
                                            >
                                                <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                                </svg>
                                                Cetak
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center">
                        <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                            </svg>
                        </div>
                        <h3 className="text-base font-bold text-gray-900">
                            {search ? 'Tidak ada siswa yang cocok dengan pencarian' : 'Belum Ada Siswa Aktif Terdaftar'}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                            {search
                                ? `Tidak ditemukan siswa dengan kata kunci "${search}" pada rombel ini.`
                                : `Kelas ${activeClass?.name || ''} belum memiliki data siswa dengan status aktif. Masukkan siswa melalui Buku Induk Siswa atau Konversi PPDB.`}
                        </p>
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                            >
                                Bersihkan Pencarian
                            </button>
                        )}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

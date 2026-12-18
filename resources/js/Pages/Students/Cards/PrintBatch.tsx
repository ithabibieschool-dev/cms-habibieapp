import StudentCardItem from '@/Components/StudentCardItem';
import { StudentCardBatchData } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    batchData: StudentCardBatchData;
}

export default function StudentCardPrintBatch({ batchData }: Props) {
    const [printMode, setPrintMode] = useState<'front-only' | 'back-only' | 'both'>('front-only');

    const { class: schoolClass, academic_year, students, school, principal_name, principal_nip } = batchData;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-slate-100 text-gray-900 print:bg-white print:min-h-0">
            <Head title={`Cetak Massal Kartu Pelajar - ${schoolClass.name}`} />

            {/* Print Header Bar (Hidden on print) */}
            <header className="bg-white border-b border-gray-200 shadow-xs px-6 py-4 sticky top-0 z-50 print:hidden">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('student-cards.index', { class_id: schoolClass.id })}
                            className="inline-flex items-center p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
                        >
                            <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            <span className="text-xs font-semibold">Kembali ke Galeri</span>
                        </Link>
                        <div className="border-l pl-3">
                            <h1 className="text-base font-bold text-gray-900">
                                Cetak Massal A4: {schoolClass.name}
                            </h1>
                            <p className="text-xs text-gray-500">
                                {schoolClass.grade_level?.name || 'Jenjang'} • {academic_year?.name || 'TA Aktif'} •{' '}
                                <span className="font-semibold text-indigo-600">{students.length} kartu siswa</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Selector Layout Cetak */}
                        <div className="inline-flex p-1 bg-gray-100 rounded-xl text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setPrintMode('front-only')}
                                className={`px-3 py-1.5 rounded-lg transition ${
                                    printMode === 'front-only'
                                        ? 'bg-white text-indigo-700 shadow-xs'
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Sisi Depan Saja
                            </button>
                            <button
                                type="button"
                                onClick={() => setPrintMode('back-only')}
                                className={`px-3 py-1.5 rounded-lg transition ${
                                    printMode === 'back-only'
                                        ? 'bg-white text-indigo-700 shadow-xs'
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Sisi Belakang Saja
                            </button>
                            <button
                                type="button"
                                onClick={() => setPrintMode('both')}
                                className={`px-3 py-1.5 rounded-lg transition ${
                                    printMode === 'both'
                                        ? 'bg-white text-indigo-700 shadow-xs'
                                        : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Depan & Belakang
                            </button>
                        </div>

                        {/* Print Button */}
                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex items-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md transition"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            Cetak Lembar A4 Sekarang
                        </button>
                    </div>
                </div>
            </header>

            {/* Instruction Banner (Hidden on print) */}
            <div className="max-w-6xl mx-auto px-6 pt-6 print:hidden">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <svg className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <span className="font-bold">Petunjuk Cetak Lembar Massal A4:</span>
                            <ul className="list-disc list-inside mt-1 space-y-0.5 text-blue-800">
                                <li>Setiap lembar A4 memuat hingga <strong>8–10 kartu pelajar</strong> dengan garis potong pembatas (*cut marks*).</li>
                                <li>Pada jendela Print browser, pastikan: <strong>Ukuran Kertas: A4</strong>, <strong>Orientasi: Portrait</strong>, <strong>Margin: None</strong>, dan centang <strong>Background graphics</strong>.</li>
                                <li>Untuk cetak bolak-balik: Cetak halaman dengan mode "Sisi Depan Saja", kemudian balik kertas ke tray printer dan cetak dengan mode "Sisi Belakang Saja".</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Printable A4 Sheets Container */}
            <main className="max-w-6xl mx-auto p-8 print:p-0 flex flex-col items-center">
                {students.length === 0 ? (
                    <div className="bg-white p-12 rounded-2xl text-center border border-gray-200">
                        <p className="text-gray-500 text-sm">Tidak ada siswa aktif di kelas ini untuk dicetak.</p>
                    </div>
                ) : (
                    <div className="print-a4-sheet bg-white p-[8mm] shadow-lg print:shadow-none print:p-0 print:m-0 flex flex-wrap justify-center content-start gap-[4mm] max-w-[210mm]">
                        {students.map((student) => (
                            <div
                                key={student.id}
                                className="student-card-cell p-[1.5mm] border border-dashed border-gray-300 rounded-[4mm] print:border-gray-400 no-break"
                            >
                                <StudentCardItem
                                    student={student}
                                    school={school}
                                    academicYear={academic_year}
                                    principalName={principal_name}
                                    principalNip={principal_nip}
                                    mode={printMode}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Print Stylesheet */}
            <style>{`
                @media print {
                    body {
                        background: white !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    @page {
                        size: A4 portrait;
                        margin: 6mm;
                    }
                    .no-break {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }
                    .print-a4-sheet {
                        width: 100% !important;
                        max-width: none !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                }
            `}</style>
        </div>
    );
}

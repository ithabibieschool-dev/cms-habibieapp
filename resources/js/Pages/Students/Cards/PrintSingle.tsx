import StudentCardItem from '@/Components/StudentCardItem';
import { AcademicYear, SchoolClass, StudentCardItem as StudentCardItemType, SystemSettings } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';

interface Props {
    cardData: {
        student: StudentCardItemType;
        class: SchoolClass | null;
        academic_year: AcademicYear | null;
        school: SystemSettings;
        principal_name?: string | null;
        principal_nip?: string | null;
    };
}

export default function StudentCardPrintSingle({ cardData }: Props) {
    const [printSide, setPrintSide] = useState<'both' | 'front-only' | 'back-only'>('both');

    const { student, school, academic_year, principal_name, principal_nip } = cardData;

    useEffect(() => {
        // Otomatis fokus agar user bisa langsung Ctrl+P jika diinginkan
    }, []);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-slate-100 text-gray-900 print:bg-white print:min-h-0">
            <Head title={`Cetak Kartu Pelajar - ${student.name}`} />

            {/* Print Header Bar (Hidden on print) */}
            <header className="bg-white border-b border-gray-200 shadow-xs px-6 py-4 sticky top-0 z-50 print:hidden">
                <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('student-cards.index')}
                            className="inline-flex items-center p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
                        >
                            <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            <span className="text-xs font-semibold">Kembali</span>
                        </Link>
                        <div className="border-l pl-3">
                            <h1 className="text-base font-bold text-gray-900">
                                Cetak Kartu Pelajar: {student.name}
                            </h1>
                            <p className="text-xs text-gray-400 font-mono">
                                NISN: {student.nisn || '-'} • {student.class_name || 'Rombel'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Selector Sisi Cetak */}
                        <div className="inline-flex p-1 bg-gray-100 rounded-xl text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setPrintSide('both')}
                                className={`px-3 py-1.5 rounded-lg transition ${
                                    printSide === 'both' ? 'bg-white text-indigo-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Dua Sisi
                            </button>
                            <button
                                type="button"
                                onClick={() => setPrintSide('front-only')}
                                className={`px-3 py-1.5 rounded-lg transition ${
                                    printSide === 'front-only' ? 'bg-white text-indigo-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Depan Saja
                            </button>
                            <button
                                type="button"
                                onClick={() => setPrintSide('back-only')}
                                className={`px-3 py-1.5 rounded-lg transition ${
                                    printSide === 'back-only' ? 'bg-white text-indigo-700 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                                }`}
                            >
                                Belakang Saja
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
                            Cetak Kartu Sekarang
                        </button>
                    </div>
                </div>
            </header>

            {/* Instruction Callout (Hidden on print) */}
            <div className="max-w-4xl mx-auto px-6 pt-6 print:hidden">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-3">
                    <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                        <span className="font-bold">Panduan Pencetakan Kartu PVC:</span>
                        <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-amber-800">
                            <li>Gunakan ukuran kertas sesuai media printer (kartu PVC standar CR80 atau kertas A4 photo glossy).</li>
                            <li>Pada jendela cetak browser, atur <strong>Margin: None</strong> dan centang opsi <strong>Background Graphics (Grafis Latar Belakang)</strong> agar ornamen warna kartu tercetak sempurna.</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Printable Preview Container */}
            <main className="max-w-4xl mx-auto p-8 print:p-0 flex flex-col items-center justify-center">
                <div className="print:m-0 flex flex-col items-center gap-6">
                    <StudentCardItem
                        student={student}
                        school={school}
                        academicYear={academic_year}
                        principalName={principal_name}
                        principalNip={principal_nip}
                        mode={printSide}
                    />
                </div>
            </main>

            {/* Custom Print Styles */}
            <style>{`
                @media print {
                    body {
                        background: white !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    @page {
                        size: auto;
                        margin: 0mm;
                    }
                }
            `}</style>
        </div>
    );
}

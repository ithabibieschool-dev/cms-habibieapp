import { SystemSettings, TrialClassItem } from '@/types';
import { TrialObservationAspectItem } from './Partials/CustomAspectModal';
import ObservationPhysicalSheet from './Partials/ObservationPhysicalSheet';
import { Head, Link } from '@inertiajs/react';
import React from 'react';

interface PrintObservationProps {
    trialClass: TrialClassItem;
    observationAspects: TrialObservationAspectItem[];
    school: SystemSettings;
}

export default function PrintObservation({
    trialClass,
    observationAspects = [],
}: PrintObservationProps) {
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-slate-100 text-black print:bg-white print:min-h-0 print:p-0">
            <Head title={`Lembar Observasi Trial Class - ${trialClass.student_name}`} />

            <div className="bg-white border-b border-slate-200 shadow-sm px-6 py-4 sticky top-0 z-50 print:hidden">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('trial-classes.show', trialClass.id)}
                            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            <span>Kembali ke Halaman Observasi</span>
                        </Link>
                        <span className="text-slate-300">|</span>
                        <div className="text-xs">
                            <span className="font-bold text-slate-900">Format Lembar Fisik:</span>{' '}
                            <span className="text-slate-600 font-medium">Trial Kemampuan Anak (Habibie School)</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                            </svg>
                            <span>🖨️ Cetak ke PDF / Printer (Ctrl+P)</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="my-6 print:my-0">
                <ObservationPhysicalSheet
                    trialClass={trialClass}
                    observationAspects={observationAspects}
                />
            </div>
        </div>
    );
}

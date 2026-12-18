import React from 'react';

export interface CandidateDocument {
    name: string;
    path: string;
    url: string | null;
}

interface Props {
    documents: CandidateDocument[];
}

export default function CandidateDocumentsTab({ documents }: Props) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                    <h3 className="text-base font-bold text-slate-900">
                        Berkas Dokumen Digital Pendaftaran
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Seluruh pindaian dokumen persyaratan yang diunggah oleh calon siswa atau orang tua
                    </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                    {documents.length} Dokumen
                </span>
            </div>

            {documents.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {documents.map((doc, idx) => (
                        <div
                            key={idx}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 transition flex flex-col justify-between gap-3 shadow-2xs"
                        >
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shrink-0">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-xs font-bold text-slate-800 break-words">
                                        {doc.name}
                                    </h4>
                                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                                        {doc.path}
                                    </p>
                                </div>
                            </div>

                            {doc.url ? (
                                <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full py-1.5 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs text-center transition inline-flex items-center justify-center gap-1.5"
                                >
                                    <span>Buka Berkas</span>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                </a>
                            ) : (
                                <span className="text-center text-xs text-slate-400 italic">
                                    Berkas belum tersedia
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-slate-400 text-xs">
                    Belum ada berkas dokumen digital yang diunggah untuk pendaftaran ini.
                </div>
            )}
        </div>
    );
}

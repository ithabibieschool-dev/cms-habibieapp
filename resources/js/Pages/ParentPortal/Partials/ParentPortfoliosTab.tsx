import { ParentPortalOverview } from '@/types';
import React from 'react';

interface Props {
    iep: ParentPortalOverview['iep'];
    portfolios: ParentPortalOverview['portfolios'];
}

export default function ParentPortfoliosTab({ iep, portfolios }: Props) {
    return (
        <div className="space-y-6">
            {/* Status IEP jika ada */}
            {iep.active_plan && (
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                                Rencana Belajar Individual (IEP Aktif)
                            </span>
                            <h4 className="font-bold text-slate-900 text-sm mt-0.5">
                                {iep.active_plan.curriculum_focus || 'Fokus Kurikulum & Capaian Belajar'}
                            </h4>
                        </div>
                        <div className="text-right">
                            <span className="text-xs text-slate-500">Capaian Target:</span>
                            <div className="text-lg font-bold text-indigo-700">{iep.progress_rate}% Tercapai</div>
                        </div>
                    </div>
                    <div className="mt-3 h-2 w-full rounded-full bg-indigo-100 overflow-hidden">
                        <div
                            className="h-full bg-indigo-600 rounded-full transition-all"
                            style={{ width: `${iep.progress_rate}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Galeri Portofolio Karya Mandiri */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">Showcase Portofolio Karya Mandiri</h3>
                        <p className="text-xs text-slate-500">
                            Karya seni, tulisan, dan proyek kreatif yang dihasilkan siswa.
                        </p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                        {portfolios.total_approved} Karya Valid
                    </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {portfolios.recent_items.length === 0 ? (
                        <div className="col-span-full py-8 text-center text-xs text-slate-400">
                            Belum ada portofolio karya yang diunggah oleh siswa.
                        </div>
                    ) : (
                        portfolios.recent_items.map((item) => (
                            <div
                                key={item.id}
                                className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition hover:bg-slate-50 flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-1">
                                        <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                                            {item.category}
                                        </span>
                                        <span
                                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                                item.status === 'tervalidasi'
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'bg-amber-50 text-amber-700'
                                            }`}
                                        >
                                            {item.status}
                                        </span>
                                    </div>
                                    <h5 className="font-bold text-slate-900 text-xs mt-2 line-clamp-1">{item.title}</h5>
                                    {item.description && (
                                        <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">{item.description}</p>
                                    )}
                                </div>

                                {item.teacher_feedback && (
                                    <div className="mt-3 pt-2 border-t border-slate-200 text-[10px] text-indigo-700 italic">
                                        Review: &quot;{item.teacher_feedback}&quot;
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

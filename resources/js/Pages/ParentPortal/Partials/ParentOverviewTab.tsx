import { ParentPortalOverview } from '@/types';
import React from 'react';

interface Props {
    mentoring: ParentPortalOverview['mentoring'];
    progressReports?: ParentPortalOverview['progress_reports'];
}

export default function ParentOverviewTab({ mentoring, progressReports }: Props) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Jadwal Konsultasi & Mentoring Mendatang */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                            <h3 className="text-sm font-bold text-slate-900">
                                Jadwal Konsultasi & Mentoring Mendatang
                            </h3>
                            <p className="text-xs text-slate-500">
                                Sesi pembimbingan 1-on-1 dengan guru mentor anak.
                            </p>
                        </div>
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                            {mentoring.upcoming.length} Sesi
                        </span>
                    </div>

                    <div className="mt-4 space-y-3">
                        {mentoring.upcoming.length === 0 ? (
                            <div className="py-8 text-center text-xs text-slate-400">
                                Belum ada jadwal sesi konsultasi mendatang untuk anak.
                            </div>
                        ) : (
                            mentoring.upcoming.map((session) => (
                                <div
                                    key={session.id}
                                    className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition hover:bg-slate-50"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <div className="font-semibold text-slate-900 text-xs">
                                                {session.title}
                                            </div>
                                            <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                                                <span>📅 {session.session_date}</span>
                                                <span>&bull;</span>
                                                <span>
                                                    ⏰ {session.start_time} - {session.end_time}
                                                </span>
                                            </div>
                                            <div className="mt-1 text-[11px] text-indigo-600 font-medium">
                                                Mentor: {session.mentor?.name}
                                            </div>
                                        </div>
                                        <span
                                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                session.session_type === 'daring'
                                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                            }`}
                                        >
                                            {session.session_type}
                                        </span>
                                    </div>

                                    {session.meeting_link && (
                                        <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                                            <span className="text-[11px] text-slate-500">
                                                Link Tatap Maya / Online:
                                            </span>
                                            <a
                                                href={session.meeting_link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition"
                                            >
                                                Masuk Sesi Google Meet &rarr;
                                            </a>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Panduan Pendampingan Belajar di Rumah */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-sm font-bold text-slate-900">
                            Panduan Pendampingan Belajar di Rumah
                        </h3>
                        <p className="text-xs text-slate-500">
                            Tips bagi orang tua mendampingi putra/putri belajar aktif dan mandiri.
                        </p>
                    </div>

                    <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                        <div className="rounded-xl bg-indigo-50/60 p-3.5 border border-indigo-100">
                            <div className="font-semibold text-indigo-900 flex items-center gap-1.5 mb-1">
                                <span>💡</span> Ruang Belajar Nyaman & Terjadwal
                            </div>
                            <p className="text-slate-600 text-[11px]">
                                Pastikan anak memiliki sudut belajar tenang dan jadwal rutin setiap hari untuk mengakses
                                materi di portal LMS mandiri.
                            </p>
                        </div>

                        <div className="rounded-xl bg-amber-50/60 p-3.5 border border-amber-100">
                            <div className="font-semibold text-amber-900 flex items-center gap-1.5 mb-1">
                                <span>🎨</span> Dokumentasikan Setiap Karya Anak
                            </div>
                            <p className="text-slate-600 text-[11px]">
                                Dukung anak mengunggah karya lukisan, kerajinan, proyek sains, atau ringkasan buku ke
                                modul Log Portofolio Mandiri untuk divalidasi oleh mentor.
                            </p>
                        </div>

                        <div className="rounded-xl bg-emerald-50/60 p-3.5 border border-emerald-100">
                            <div className="font-semibold text-emerald-900 flex items-center gap-1.5 mb-1">
                                <span>🤝</span> Komunikasi Terbuka dengan Wali Kelas
                            </div>
                            <p className="text-slate-600 text-[11px]">
                                Bila anak mengalami kendala pemahaman modul atau kesehatan, segera hubungi wali kelas
                                atau jadwalkan sesi mentoring 1-on-1.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* HIERARKI PELAPORAN PROGRES OTOMATIS (HARIAN, MINGGUAN, BULANAN) */}
            {progressReports && (
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs">
                    <div className="border-b border-slate-100 pb-3 mb-4">
                        <h3 className="text-sm font-bold text-slate-900">
                            Hierarki Laporan Progres Belajar Otomatis (Harian, Mingguan & Bulanan)
                        </h3>
                        <p className="text-xs text-slate-500">
                            Ringkasan evaluasi suara guru di kelas, kompilasi materi mingguan, dan rekap perkembangan
                            kompetensi bulanan.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                        {/* 1. Feed Laporan Harian */}
                        <div className="space-y-2.5">
                            <h4 className="font-bold text-indigo-900 uppercase text-[11px] tracking-wider">
                                1. Feed Evaluasi Harian Terkini
                            </h4>
                            {progressReports.daily_feed.length === 0 ? (
                                <p className="text-slate-400">Belum ada catatan jurnal harian.</p>
                            ) : (
                                progressReports.daily_feed.slice(0, 5).map((item) => (
                                    <div
                                        key={item.id}
                                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-900">{item.subject_name}</span>
                                            <span className="text-[11px] text-slate-400">{item.journal_date}</span>
                                        </div>
                                        <div className="text-indigo-700 font-semibold">{item.topic}</div>
                                        <p className="text-slate-600">{item.formal_narrative}</p>
                                        {(item as any).criteria_scores &&
                                            (item as any).criteria_scores.length > 0 && (
                                                <div className="space-y-1.5 mt-2 pt-2 border-t border-slate-200/60">
                                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                        Poin Evaluasi & Capaian Ananda:
                                                    </div>
                                                    <div className="space-y-1">
                                                        {(item as any).criteria_scores.map((cs: any, cIdx: number) => (
                                                            <div
                                                                key={cIdx}
                                                                className="p-2 rounded-lg bg-white border border-slate-200 text-xs space-y-0.5"
                                                            >
                                                                <div className="flex items-center justify-between">
                                                                    <span className="font-semibold text-slate-800">
                                                                        {cs.criterion_name}
                                                                    </span>
                                                                    <span className="px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px] border border-indigo-100">
                                                                        Skor: {cs.score}/100
                                                                    </span>
                                                                </div>
                                                                {cs.narrative && (
                                                                    <p className="text-[11px] text-slate-600 leading-snug italic">
                                                                        &quot;{cs.narrative}&quot;
                                                                    </p>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                    </div>
                                ))
                            )}
                        </div>

                        {/* 2. Kompilasi Mingguan */}
                        <div className="space-y-2.5">
                            <h4 className="font-bold text-emerald-900 uppercase text-[11px] tracking-wider">
                                2. Kompilasi Mingguan & Grafik Pemahaman
                            </h4>
                            {progressReports.weekly_compilation.length === 0 ? (
                                <p className="text-slate-400">Belum ada rekap mingguan.</p>
                            ) : (
                                progressReports.weekly_compilation.slice(0, 4).map((w) => (
                                    <div
                                        key={w.week_key}
                                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2"
                                    >
                                        <div className="flex justify-between font-bold text-slate-900">
                                            <span>{w.week_label}</span>
                                            <span className="text-emerald-700">{w.average_comprehension}%</span>
                                        </div>
                                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                            <div
                                                className="bg-emerald-600 h-full rounded-full transition-all"
                                                style={{ width: `${w.average_comprehension}%` }}
                                            />
                                        </div>
                                        <ul className="list-disc list-inside text-[11px] text-slate-600">
                                            {w.completed_modules.slice(0, 3).map((mod, idx) => (
                                                <li key={idx}>{mod}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* 3. Rekapitulasi Bulanan */}
                        <div className="space-y-2.5">
                            <h4 className="font-bold text-amber-900 uppercase text-[11px] tracking-wider">
                                3. Laporan Perkembangan Bulanan
                            </h4>
                            {progressReports.monthly_summary.length === 0 ? (
                                <p className="text-slate-400">Belum ada rekap bulanan.</p>
                            ) : (
                                progressReports.monthly_summary.slice(0, 3).map((m) => (
                                    <div
                                        key={m.month_key}
                                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5"
                                    >
                                        <div className="flex justify-between font-bold text-slate-900">
                                            <span>{m.month_label}</span>
                                            <span className="text-indigo-700">{m.total_sessions} Sesi</span>
                                        </div>
                                        <p className="text-slate-600 leading-relaxed">{m.executive_summary}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

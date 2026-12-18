import axios from 'axios';
import React, { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';

interface QuestionItem {
    id: number;
    question_type: 'multiple_choice' | 'multiple_answer' | 'matching' | 'essay';
    question_text: string;
    options: any[];
    points: number;
}

interface Props {
    exam: {
        id: number;
        title: string;
        subject_name: string;
        duration_minutes: number;
        max_tab_switches: number;
        require_fullscreen: boolean;
    };
    attempt: {
        id: number;
        started_at: string;
        expires_at: string;
        remaining_seconds: number;
        tab_switch_count: number;
        status: string;
    };
    questions: QuestionItem[];
    savedAnswers: Record<number, any>;
}

export default function TakeExam({ exam, attempt, questions, savedAnswers }: Props) {
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, any>>(savedAnswers || {});
    const [remainingSeconds, setRemainingSeconds] = useState(attempt.remaining_seconds);
    const [tabSwitches, setTabSwitches] = useState(attempt.tab_switch_count);
    const [isFullscreen, setIsFullscreen] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [autosavingStatus, setAutosavingStatus] = useState<string>('');
    const hasSubmittedRef = useRef(false);
    const answersRef = useRef<Record<number, any>>(savedAnswers || {});
    const saveTimeoutRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

    useEffect(() => {
        answersRef.current = answers;
    }, [answers]);

    useEffect(() => {
        return () => {
            Object.values(saveTimeoutRef.current).forEach((t) => clearTimeout(t));
        };
    }, []);

    const currentQ = questions[currentIdx];

    const triggerAutosave = (questionId: number, value: any) => {
        setAutosavingStatus('Menyimpan...');
        if (saveTimeoutRef.current[questionId]) {
            clearTimeout(saveTimeoutRef.current[questionId]);
        }
        saveTimeoutRef.current[questionId] = setTimeout(async () => {
            try {
                await axios.post(route('cbt.attempts.save-answer', attempt.id), {
                    cbt_question_id: questionId,
                    answer_value: value,
                });
                setAutosavingStatus('Tersimpan');
                setTimeout(() => setAutosavingStatus(''), 2000);
            } catch (err) {
                setAutosavingStatus('Gagal autosave');
            }
        }, 600);
    };

    const updateAnswer = (questionId: number, value: any) => {
        setAnswers((prev) => ({ ...prev, [questionId]: value }));
        triggerAutosave(questionId, value);
    };

    // 1. Hitung Mundur Waktu Ujian (Auto-Submit saat 0 detik)
    useEffect(() => {
        if (remainingSeconds <= 0) {
            handleFinalSubmit(true);
            return;
        }
        const timer = setInterval(() => {
            setRemainingSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [remainingSeconds <= 0]);

    // 2. Proteksi Anti-Curang: Deteksi Perpindahan Tab Browser & Keluar Fullscreen
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden && !hasSubmittedRef.current) {
                setTabSwitches((prev) => prev + 1);
                router.post(
                    route('cbt.attempts.violation', attempt.id),
                    {
                        violation_type: 'tab_switch',
                        details: 'Siswa berpindah tab atau meminimalkan jendela browser',
                    },
                    { preserveScroll: true, preserveState: true }
                );
            }
        };

        const handleFullscreenChange = () => {
            const activeFs = Boolean(document.fullscreenElement);
            setIsFullscreen(activeFs);
            if (!activeFs && exam.require_fullscreen && !hasSubmittedRef.current) {
                setTabSwitches((prev) => prev + 1);
                router.post(
                    route('cbt.attempts.violation', attempt.id),
                    {
                        violation_type: 'fullscreen_exit',
                        details: 'Siswa keluar dari mode layar penuh (Fullscreen)',
                    },
                    { preserveScroll: true, preserveState: true }
                );
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        document.addEventListener('fullscreenchange', handleFullscreenChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, [attempt.id, exam.require_fullscreen]);

    const enterFullscreen = () => {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
        }
        setIsFullscreen(true);
    };

    const formatTimer = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const handleFinalSubmit = (isAuto = false) => {
        if (hasSubmittedRef.current) return;
        if (!isAuto && !confirm('Apakah Anda yakin ingin mengumpulkan seluruh jawaban ujian sekarang?')) {
            return;
        }
        hasSubmittedRef.current = true;
        setSubmitting(true);
        router.post(route('cbt.attempts.submit', attempt.id), {
            answers: answersRef.current,
        });
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col select-none">
            <Head title={`Ujian CBT: ${exam.title}`} />

            {/* Top Bar Proteksi & Countdown Timer */}
            <header className="bg-slate-800 border-b border-slate-700 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                        {exam.subject_name} • MODE UJIAN TERKUNCI
                    </span>
                    <h1 className="text-base font-extrabold text-white">{exam.title}</h1>
                </div>

                <div className="flex items-center gap-4">
                    {autosavingStatus && (
                        <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/70 border border-emerald-700/80 px-2.5 py-1 rounded-lg">
                            💾 {autosavingStatus}
                        </span>
                    )}
                    <div className="px-3 py-1.5 rounded-xl bg-rose-950/80 border border-rose-700 text-xs">
                        <span className="text-rose-300">Peringatan Pindah Tab: </span>
                        <span className="font-extrabold text-rose-400">
                            {tabSwitches} / {exam.max_tab_switches}
                        </span>
                    </div>

                    <div
                        className={`px-4 py-1.5 rounded-xl font-mono text-lg font-extrabold border ${
                            remainingSeconds < 300
                                ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                                : 'bg-slate-900 text-emerald-400 border-slate-700'
                        }`}
                    >
                        ⏱ {formatTimer(remainingSeconds)}
                    </div>

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleFinalSubmit(false)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition"
                    >
                        {submitting ? 'Mengumpulkan...' : 'Selesai & Kumpulkan'}
                    </button>
                </div>
            </header>

            {/* Peringatan Fullscreen jika diperlukan */}
            {exam.require_fullscreen && !isFullscreen && (
                <div className="bg-amber-500 text-slate-950 px-6 py-2.5 text-xs font-bold flex items-center justify-between">
                    <span>
                        PERINGATAN KEAMANAN: Ujian ini mewajibkan mode Layar Penuh (Fullscreen). Jangan berpindah tab atau aplikasi!
                    </span>
                    <button
                        type="button"
                        onClick={enterFullscreen}
                        className="px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold"
                    >
                        Aktifkan Layar Penuh
                    </button>
                </div>
            )}

            {/* Area Utama Pengerjaan Soal */}
            <div className="flex-1 max-w-6xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Kolom Kiri: Lembar Soal Aktif */}
                <div className="lg:col-span-8 bg-slate-800 rounded-2xl border border-slate-700 p-6 flex flex-col justify-between">
                    {currentQ ? (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                                <span className="text-xs font-bold text-indigo-400 uppercase">
                                    Butir Soal Nomor {currentIdx + 1} dari {questions.length}
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-700 text-emerald-400">
                                    Bobot: {currentQ.points} Poin
                                </span>
                            </div>

                            <div className="text-base font-medium leading-relaxed text-white whitespace-pre-line">
                                {currentQ.question_text}
                            </div>

                            {/* 1. Pilihan Ganda */}
                            {currentQ.question_type === 'multiple_choice' && (
                                <div className="space-y-2.5">
                                    {(currentQ.options || []).map((opt: any) => {
                                        const selected = answers[currentQ.id] === opt.key;
                                        return (
                                            <button
                                                key={opt.key}
                                                type="button"
                                                onClick={() => updateAnswer(currentQ.id, opt.key)}
                                                className={`w-full text-left p-3.5 rounded-xl border text-sm font-medium transition flex items-center gap-3 ${
                                                    selected
                                                        ? 'bg-indigo-600/30 border-indigo-400 text-white'
                                                        : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
                                                }`}
                                            >
                                                <span
                                                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                                                        selected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                                                    }`}
                                                >
                                                    {opt.key}
                                                </span>
                                                <span>{opt.text}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* 2. Pilihan Jamak (Multiple Answer) */}
                            {currentQ.question_type === 'multiple_answer' && (
                                <div className="space-y-2.5">
                                    <p className="text-xs text-amber-400 font-semibold">
                                        * Pilih satu atau lebih jawaban yang tepat:
                                    </p>
                                    {(currentQ.options || []).map((opt: any) => {
                                        const currentArr: string[] = Array.isArray(answers[currentQ.id])
                                            ? answers[currentQ.id]
                                            : [];
                                        const checked = currentArr.includes(opt.key);
                                        return (
                                            <button
                                                key={opt.key}
                                                type="button"
                                                onClick={() => {
                                                    const next = checked
                                                        ? currentArr.filter((k) => k !== opt.key)
                                                        : [...currentArr, opt.key];
                                                    updateAnswer(currentQ.id, next);
                                                }}
                                                className={`w-full text-left p-3.5 rounded-xl border text-sm font-medium transition flex items-center gap-3 ${
                                                    checked
                                                        ? 'bg-indigo-600/30 border-indigo-400 text-white'
                                                        : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-500'
                                                }`}
                                            >
                                                <span
                                                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                                                        checked ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                                                    }`}
                                                >
                                                    {checked ? '✓' : opt.key}
                                                </span>
                                                <span>{opt.text}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* 3. Menjodohkan (Matching) */}
                            {currentQ.question_type === 'matching' && (
                                <div className="space-y-3">
                                    {(currentQ.options || []).map((pair: any) => {
                                        const currentMap = answers[currentQ.id] || {};
                                        return (
                                            <div
                                                key={pair.left_key}
                                                className="p-3 rounded-xl bg-slate-900/60 border border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center text-xs"
                                            >
                                                <div className="font-semibold text-white">
                                                    {pair.left_key}. {pair.left_text}
                                                </div>
                                                <select
                                                    value={currentMap[pair.left_key] || ''}
                                                    onChange={(e) =>
                                                        updateAnswer(currentQ.id, {
                                                            ...currentMap,
                                                            [pair.left_key]: e.target.value,
                                                        })
                                                    }
                                                    className="rounded-lg bg-slate-800 border-slate-600 text-white text-xs py-2 px-3"
                                                >
                                                    <option value="">-- Pilih Pasangan --</option>
                                                    {(currentQ.options || []).map((ro: any) => (
                                                        <option key={ro.right_key} value={ro.right_key}>
                                                            [{ro.right_key}] {ro.right_text}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* 4. Esai / Uraian */}
                            {currentQ.question_type === 'essay' && (
                                <div>
                                    <textarea
                                        rows={6}
                                        value={answers[currentQ.id] || ''}
                                        onChange={(e) => updateAnswer(currentQ.id, e.target.value)}
                                        placeholder="Ketik jawaban uraian Anda secara lengkap di sini..."
                                        className="w-full rounded-xl bg-slate-900 border-slate-700 text-white text-sm p-3.5 focus:ring-indigo-500"
                                    />
                                </div>
                            )}
                        </div>
                    ) : null}

                    {/* Navigasi Sebelumnya / Selanjutnya */}
                    <div className="mt-8 pt-4 border-t border-slate-700 flex items-center justify-between">
                        <button
                            type="button"
                            disabled={currentIdx === 0}
                            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                            className="px-4 py-2 rounded-xl bg-slate-700 text-slate-200 text-xs font-bold disabled:opacity-40"
                        >
                            ← Soal Sebelumnya
                        </button>

                        {currentIdx < questions.length - 1 ? (
                            <button
                                type="button"
                                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
                            >
                                Soal Selanjutnya →
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => handleFinalSubmit(false)}
                                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
                            >
                                Selesai & Kumpulkan Jawaban
                            </button>
                        )}
                    </div>
                </div>

                {/* Kolom Kanan: Peta Nomor Soal */}
                <div className="lg:col-span-4 bg-slate-800 rounded-2xl border border-slate-700 p-5 h-fit space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Navigasi Nomor Soal ({Object.keys(answers).length}/{questions.length} Terjawab)
                    </h3>
                    <div className="grid grid-cols-5 gap-2">
                        {questions.map((q, idx) => {
                            const isAnswered =
                                answers[q.id] !== undefined &&
                                answers[q.id] !== '' &&
                                (!Array.isArray(answers[q.id]) || answers[q.id].length > 0);
                            const isCurrent = idx === currentIdx;
                            return (
                                <button
                                    key={q.id}
                                    type="button"
                                    onClick={() => setCurrentIdx(idx)}
                                    className={`h-10 rounded-xl font-bold text-xs transition border ${
                                        isCurrent
                                            ? 'bg-indigo-600 text-white border-indigo-400 ring-2 ring-indigo-300'
                                            : isAnswered
                                            ? 'bg-emerald-600/30 text-emerald-300 border-emerald-600'
                                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500'
                                    }`}
                                >
                                    {idx + 1}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}


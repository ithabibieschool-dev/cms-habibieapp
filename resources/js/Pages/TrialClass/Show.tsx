import axios from 'axios';
import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { TrialObservationAspectItem } from './Partials/CustomAspectModal';
import ObservationPhysicalSheet from './Partials/ObservationPhysicalSheet';
import {
    Employee,
    GradeLevel,
    PageProps,
    Subject,
    SubjectTopic,
    TopicLevel,
    TrialClassItem,
    TrialClassStatus,
    TrialRecommendation,
} from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { can } from '@/Utils/authorization';
import React, { FormEventHandler, Suspense, lazy, useRef, useState } from 'react';

const TrialClassDiagnosticTab = lazy(() => import('./Partials/TrialClassDiagnosticTab'));
const TrialClassShowModals = lazy(() => import('./Partials/TrialClassShowModals'));

// 11 Aspek Standar Rubrik Observasi Sesuai Lembar Habibie School (Fallback jika database belum ada data)
const RUBRIC_ASPECT_LIST = [
    {
        key: 'atensi_fokus',
        title: '1. Atensi / Fokus / Perhatian',
        desc: 'Fokus anak terhadap instruksi dan konsentrasi pengerjaan tugas',
    },
    {
        key: 'kepedulian_lingkungan',
        title: '2. Kepedulian terhadap lingkungan / cenderung cuek',
        desc: 'Kepekaan terhadap kondisi sekitar dan instruksi guru',
    },
    {
        key: 'perilaku_terarah',
        title: '3. Berperilaku terarah / mondar-mandir lari, lompat, putar',
        desc: 'Regulasi motorik dan kestabilan gerak anak di kelas',
    },
    {
        key: 'sikap_baik_tantrum',
        title: '4. Bersikap baik / Tantrum',
        desc: 'Regulasi emosi dan penerimaan batasan di kelas',
    },
    {
        key: 'ketenangan',
        title: '5. Anak tetap tenang / mudah teralihkan saat ada aktivitas',
        desc: 'Ketahanan konsentrasi saat ada stimulasi luar',
    },
    {
        key: 'kontak_mata',
        title: '6. Kontak mata sudah bagus / belum',
        desc: 'Interaksi tatap mata saat berbicara dengan guru/teman',
    },
    {
        key: 'respon_dipanggil',
        title: '7. Respon saat dipanggil menoleh / tidak merespon',
        desc: 'Kecepatan respon auditori terhadap panggilan nama',
    },
    {
        key: 'interaksi_sosial',
        title: '8. Interaksi sosial dengan teman sebaya / main sendiri',
        desc: 'Kesiapan sosialisasi, empati, dan kolaborasi bermain',
    },
    {
        key: 'komunikasi_lancar',
        title: '9. Komunikasi lancar / belum lancar',
        desc: 'Kefasihan pengungkapan ide dan keinginan anak',
    },
    {
        key: 'kejelasan_bahasa',
        title: '10. Kejelasan bahasa komunikasi / bahasa tubuh',
        desc: 'Kosa kata verbal vs kebiasaan gestur tubuh',
    },
    {
        key: 'kemampuan_menjawab',
        title: '11. Mampu menjawab pertanyaan / mengulang / tidak respon',
        desc: 'Kecakapan pemahaman reseptif dan ekspresif pertanyaan',
    },
];

interface RubricScoreRow {
    umum: number;
    guru: number;
    teman: number;
    benda: number;
    semua_orang: number;
    benda_luar: number;
    selected_option?: string;
    text_notes?: string;
}

interface AcademicRow {
    level: 'pre' | 'level_1' | 'level_2' | 'level_3' | 'level_4' | '';
    keterangan: string;
}

interface ObservationSheetData {
    data_trial: {
        guru_akademis: string;
        guru_playground: string;
        status_sekolah: 'sekolah' | 'tidak_sekolah';
    };
    hasil_akademis: {
        baca: AcademicRow;
        matematika: AcademicRow;
        tulis: AcademicRow;
    };
    catatan_akademis: string;
    minat_bakat: string;
    catatan_sosial: string;
    aspek_observasi: Record<string, RubricScoreRow>;
    hasil_akhir: {
        kesimpulan: string;
        program_yang_diambil: string;
        shadow_teacher_needed: boolean;
        jadwal: string;
    };
}

interface DiagnosticRow {
    subject_id: number;
    current_grade_level_id: number | '';
    recommended_grade_level_id: number | '';
    subject_topic_id: number | '';
    current_topic_level_id: number | '';
    recommended_topic_level_id: number | '';
    diagnostic_score: number | '';
    observer_notes: string;
}

interface ObservationFormData {
    status: TrialClassStatus;
    observation_score: number;
    recommendation: TrialRecommendation;
    teacher_notes: string;
    observation_document_path: string;
    observation_sheet_data: ObservationSheetData;
    diagnostics: DiagnosticRow[];
    [key: string]: any;
}

interface TrialClassShowProps {
    trialClass: TrialClassItem;
    allGradeLevels: GradeLevel[];
    allSubjectsWithTopics: Subject[];
    teachers: Employee[];
    observationAspects?: TrialObservationAspectItem[];
}

const ACADEMIC_LEVEL_OPTIONS: { key: 'pre' | 'level_1' | 'level_2' | 'level_3' | 'level_4'; label: string; desc: string }[] = [
    { key: 'pre', label: 'Pre', desc: 'Belum Mengenal' },
    { key: 'level_1', label: 'Level 1', desc: 'Dasar / Terbimbing' },
    { key: 'level_2', label: 'Level 2', desc: 'Cukup Mandiri' },
    { key: 'level_3', label: 'Level 3', desc: 'Sesuai Usia' },
    { key: 'level_4', label: 'Level 4', desc: 'Mahir' },
];

/**
 * 1-Click Score Selector: Cukup 1 klik tanpa kelelahan klik tombol stepper +/- berulang kali.
 */
function QuickScoreSelector({
    value,
    onChange,
    isPrimary = false,
    size = 'normal',
}: {
    value: number;
    onChange: (val: number) => void;
    isPrimary?: boolean;
    size?: 'compact' | 'normal';
}) {
    const currentVal = Math.min(5, Math.max(1, value ?? 4));

    return (
        <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200">
            {[1, 2, 3, 4, 5].map((num) => {
                const isSelected = currentVal === num;
                return (
                    <button
                        key={num}
                        type="button"
                        onClick={() => onChange(num)}
                        title={`Pilih Skor ${num}`}
                        className={`${size === 'compact' ? 'h-6 w-6 text-[10px]' : 'h-7 w-7 text-xs'
                            } font-bold rounded-lg transition-all flex items-center justify-center select-none ${isSelected
                                ? isPrimary
                                    ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-400 font-black'
                                    : 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400 font-black'
                                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
                            }`}
                    >
                        {num}
                    </button>
                );
            })}
        </div>
    );
}

export default function TrialClassShow({
    trialClass,
    allGradeLevels,
    allSubjectsWithTopics,
    teachers,
    observationAspects = [],
}: TrialClassShowProps) {
    const { auth, flash, activeTemplate } = usePage<PageProps>().props;
    const canAccessAdmissions = can(auth.user, 'admissions.view') || can(auth.user, 'admissions.manage');
    const isObservationLocked = trialClass.status === 'selesai' || (trialClass.status as string) === 'completed';
    const backHref = canAccessAdmissions ? route('trial-classes.index') : route('dashboard');
    const backLabel = canAccessAdmissions ? 'Kembali ke Pipeline' : 'Kembali ke Dashboard';
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [dismissFlash, setDismissFlash] = useState(false);
    const [selectingTeacherId, setSelectingTeacherId] = useState<number | null>(null);
    const [showCustomAspectModal, setShowCustomAspectModal] = useState(false);

    // UX Tab Navigasi: 'observasi' (Utama & Praktis) | 'rekomendasi_diagnostik' (Lanjutan/Manajerial)
    const [activeTab, setActiveTab] = useState<'observasi' | 'rekomendasi_diagnostik'>('observasi');

    // UX Responsive Card: Mode 'compact' (Rincian per kartu tertutup kecuali dibuka) | 'full' (Semua kartu rincian terbuka)
    const [matrixViewMode, setMatrixViewMode] = useState<'compact' | 'full'>('compact');
    const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

    // Voice to Text State
    const [isRecording, setIsRecording] = useState(false);
    const [voiceTranscript, setVoiceTranscript] = useState('');
    const [isProcessingVoice, setIsProcessingVoice] = useState(false);
    const [voiceSuccessMessage, setVoiceSuccessMessage] = useState<string | null>(null);
    const recognitionRef = useRef<any>(null);

    // AI Scan Collapsible Panel
    const [showAiScanner, setShowAiScanner] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [scanMessage, setScanMessage] = useState<string | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // Dynamic Observation Aspects
    const dynamicAspects: TrialObservationAspectItem[] =
        observationAspects && observationAspects.length > 0
            ? observationAspects
            : RUBRIC_ASPECT_LIST.map((asp, idx) => ({
                id: idx + 1,
                section: 'perilaku_perkembangan',
                title: asp.title,
                code: asp.key,
                type: 'option_and_matrix' as const,
                options: ['Opsi A', 'Opsi B'],
                has_environment_matrix: true,
                default_score: 4,
                order_index: idx + 1,
                is_active: true,
            }));

    // Initial Observation Sheet Data
    const savedSheet: Partial<ObservationSheetData> =
        trialClass.observation_sheet_data || {};

    const defaultAspects: Record<string, RubricScoreRow> = {};
    dynamicAspects.forEach((asp) => {
        const key = asp.code || `aspect_${asp.id}`;
        const existing = savedSheet.aspek_observasi?.[key];
        defaultAspects[key] = {
            umum: existing?.umum ?? (asp.default_score ?? 4),
            guru: existing?.guru ?? (asp.default_score ?? 4),
            teman: existing?.teman ?? (asp.default_score ?? 4),
            benda: existing?.benda ?? (asp.default_score ?? 4),
            semua_orang: existing?.semua_orang ?? (asp.default_score ?? 4),
            benda_luar: existing?.benda_luar ?? (asp.default_score ?? 4),
            selected_option: existing?.selected_option || (asp.options && asp.options.length > 0 ? asp.options[0] : ''),
            text_notes: existing?.text_notes || '',
        };
    });

    // Initial Diagnostics (Default kosong, baru muncul jika user mengklik tambah diagnostik mapel)
    const initialDiagnostics: DiagnosticRow[] =
        trialClass.diagnostics && trialClass.diagnostics.length > 0
            ? trialClass.diagnostics.map((d) => ({
                subject_id: d.subject_id,
                current_grade_level_id:
                    d.current_grade_level_id || trialClass.target_grade_level_id,
                recommended_grade_level_id: d.recommended_grade_level_id,
                subject_topic_id: d.subject_topic_id,
                current_topic_level_id: d.current_topic_level_id,
                recommended_topic_level_id: d.recommended_topic_level_id,
                diagnostic_score: d.diagnostic_score ?? 80,
                observer_notes: d.observer_notes || '',
            }))
            : [];

    const initialStatus: TrialClassStatus =
        trialClass.status === 'terjadwal' || trialClass.status === 'scheduled'
            ? 'selesai'
            : ((trialClass.status || 'selesai') as TrialClassStatus);

    // Form Terpadu State
    const { data, setData, post, processing, errors } = useForm<ObservationFormData>({
        status: initialStatus,
        observation_score: trialClass.observation_score || 85,
        recommendation:
            (trialClass.recommendation as TrialRecommendation) || 'recommended',
        teacher_notes:
            trialClass.teacher_feedback_notes || trialClass.teacher_notes || '',
        observation_document_path: trialClass.observation_document_path || '',
        observation_sheet_data: {
            data_trial: {
                guru_akademis:
                    savedSheet.data_trial?.guru_akademis ||
                    trialClass.assigned_teacher?.name ||
                    trialClass.assignedTeacher?.name ||
                    (teachers.length > 0 ? teachers[0].name : 'Bunda Diana'),
                guru_playground:
                    savedSheet.data_trial?.guru_playground ||
                    trialClass.assigned_teacher_2?.name ||
                    trialClass.assignedTeacher2?.name ||
                    '-',
                status_sekolah: savedSheet.data_trial?.status_sekolah || 'sekolah',
            },
            hasil_akademis: {
                baca: {
                    level: savedSheet.hasil_akademis?.baca?.level || 'level_3',
                    keterangan:
                        savedSheet.hasil_akademis?.baca?.keterangan ||
                        'Sudah sesuai tingkatan kelas',
                },
                matematika: {
                    level: savedSheet.hasil_akademis?.matematika?.level || 'level_2',
                    keterangan:
                        savedSheet.hasil_akademis?.matematika?.keterangan ||
                        'Mampu menyelesaikan hitungan dasar mandiri',
                },
                tulis: {
                    level: savedSheet.hasil_akademis?.tulis?.level || 'level_2',
                    keterangan:
                        savedSheet.hasil_akademis?.tulis?.keterangan ||
                        'Tulisan cukup rapi dan terarah',
                },
            },
            catatan_akademis:
                savedSheet.catatan_akademis ||
                'Memahami teks sudah bagus. Bisa mengikuti pembelajaran dengan baik.\nSenang belajar sejarah, sosiologi, baca novel dll.',
            minat_bakat:
                savedSheet.minat_bakat ||
                'Les MTK, fotografi, B. Inggris, taekwondo, Ms. Office, desain grafis.',
            catatan_sosial:
                savedSheet.catatan_sosial ||
                'Sosialisasi dengan teman bagus, dan cepat akrab.',
            aspek_observasi: defaultAspects,
            hasil_akhir: {
                kesimpulan:
                    savedSheet.hasil_akhir?.kesimpulan ||
                    'Bagus, anak yang pintar dan mandiri. Bisa mengerjakan soal sesuai dengan materi yang diberikan walaupun belum pernah belajar tentang materi tersebut.',
                program_yang_diambil:
                    savedSheet.hasil_akhir?.program_yang_diambil || 'Mandiri SMP',
                shadow_teacher_needed:
                    savedSheet.hasil_akhir?.shadow_teacher_needed ?? false,
                jadwal: savedSheet.hasil_akhir?.jadwal || 'Sesi Pagi (08:00 - 10:00)',
            },
        } as ObservationSheetData,
        diagnostics: initialDiagnostics,
        selected_employee_id:
            trialClass.teacher_recommendations?.find((r) => r.is_selected)
                ?.employee_id || '',
    });

    // Helper update nested sheet
    const updateSheetData = (callback: (prev: ObservationSheetData) => ObservationSheetData) => {
        setData((prev: ObservationFormData) => ({
            ...prev,
            observation_sheet_data: callback(prev.observation_sheet_data),
        }));
    };

    // UX Helper: Terapkan Skor Standar (Bulk Preset) ke seluruh aspek dalam 1 klik
    const handleApplyDefaultScores = (defaultVal = 4) => {
        updateSheetData((s) => {
            const updated = { ...s.aspek_observasi };
            dynamicAspects.forEach((asp) => {
                const key = asp.code || `aspect_${asp.id}`;
                const existing = updated[key] || {};
                updated[key] = {
                    umum: defaultVal,
                    guru: defaultVal,
                    teman: defaultVal,
                    benda: defaultVal,
                    semua_orang: defaultVal,
                    benda_luar: defaultVal,
                    selected_option: existing.selected_option || (asp.options && asp.options.length > 0 ? asp.options[0] : ''),
                    text_notes: existing.text_notes || '',
                };
            });
            return { ...s, aspek_observasi: updated };
        });
    };

    // Toggle buka/tutup rincian lingkungan pada kartu tertentu
    const toggleCardDetails = (aspectKey: string) => {
        setExpandedCards((prev) => ({
            ...prev,
            [aspectKey]: !prev[aspectKey],
        }));
    };

    // =========================================================================
    // VOICE TO TEXT (SPEECH-TO-TEXT CALISTUNG & CATATAN OTOMATIS)
    // =========================================================================
    const startVoiceRecording = () => {
        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert('Browser Anda belum mendukung Speech Recognition. Silakan gunakan Google Chrome, Edge, atau Safari.');
            return;
        }

        try {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'id-ID';

            recognition.onstart = () => {
                setIsRecording(true);
                setVoiceTranscript('');
                setVoiceSuccessMessage(null);
            };

            recognition.onresult = (event: any) => {
                let current = '';
                for (let i = 0; i < event.results.length; i++) {
                    current += event.results[i][0].transcript + ' ';
                }
                setVoiceTranscript(current);
            };

            recognition.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error);
                setIsRecording(false);
            };

            recognition.onend = () => {
                setIsRecording(false);
            };

            recognition.start();
            recognitionRef.current = recognition;
        } catch (err: any) {
            console.error('Failed to start speech recognition:', err);
            setIsRecording(false);
        }
    };

    // Helper ekstraksi cepat transkrip suara lokal berbasis segmentasi token posisi (Zero Bleed Over antar field)
    const parseVoiceTranscriptLocal = (transcript: string) => {
        let text = transcript.trim();
        if (!text) return null;

        // Normalisasi kata angka Indonesia ke digit
        text = text.replace(/\b(?:level|tingkat)\s*satu\b/gi, 'level 1')
            .replace(/\b(?:level|tingkat)\s*dua\b/gi, 'level 2')
            .replace(/\b(?:level|tingkat)\s*tiga\b/gi, 'level 3')
            .replace(/\b(?:level|tingkat)\s*empat\b/gi, 'level 4')
            .replace(/\bsatu\b/gi, '1')
            .replace(/\bdua\b/gi, '2')
            .replace(/\btiga\b/gi, '3')
            .replace(/\bempat\b/gi, '4');

        // Daftar anchor kata kunci per bagian (Urutan spesifik ke umum)
        const patterns: { key: string; regex: RegExp }[] = [
            { key: 'catatan_sosial', regex: /\b(?:catatan\s*sosial|sosial|pertemanan)\b/i },
            { key: 'minat_bakat', regex: /\b(?:minat\s*bakat|minat|bakat|hobi|ekskul|ekstrakurikuler)\b/i },
            { key: 'catatan_akademis', regex: /\b(?:catatan\s*akademis?|catatan\s*guru|catatan\s*belajar|catatan\s*umum|akademis)\b|\bcatatan\b(?!\s*sosial)/i },
            { key: 'baca', regex: /\b(?:baca|membaca|literasi)\b/i },
            { key: 'matematika', regex: /\b(?:matematika|mtk|hitung|berhitung)\b/i },
            { key: 'tulis', regex: /\b(?:tulis|menulis|motorik)\b/i },
        ];

        const matches: { key: string; pos: number; len: number }[] = [];

        patterns.forEach(({ key, regex }) => {
            let match;
            const globalRegex = new RegExp(regex.source, 'gi');
            while ((match = globalRegex.exec(text)) !== null) {
                matches.push({
                    key,
                    pos: match.index,
                    len: match[0].length,
                });
            }
        });

        // Urutkan semua token berdasarkan posisi kemunculan dari kiri ke kanan
        matches.sort((a, b) => a.pos - b.pos);

        // Hapus token duplikat yang bertumpukan
        const uniqueMatches: { key: string; pos: number; len: number }[] = [];
        let lastEnd = -1;
        matches.forEach((m) => {
            if (m.pos >= lastEnd) {
                uniqueMatches.push(m);
                lastEnd = m.pos + m.len;
            }
        });

        // Segmentasi presisi antar-token
        const segments: Record<string, string> = {};
        for (let i = 0; i < uniqueMatches.length; i++) {
            const current = uniqueMatches[i];
            const startContent = current.pos + current.len;
            const endContent = i + 1 < uniqueMatches.length ? uniqueMatches[i + 1].pos : text.length;
            let content = text.substring(startContent, endContent).trim();
            content = content.replace(/^[ ,.:;—–-]+|[ ,.:;—–-]+$/g, '').trim();
            if (content) {
                segments[current.key] = content;
            }
        }

        const cleanDesc = (str: string, removeWords: string[]) => {
            let clean = str;
            removeWords.forEach((w) => {
                clean = clean.replace(new RegExp(`\\b${w}\\b`, 'gi'), '');
            });
            clean = clean.replace(/\b(?:level|tingkat)\s*[1-4]\b/gi, '')
                .replace(/\b[1-4]\b/g, '')
                .replace(/^[ ,.:;—–-]+|[ ,.:;—–-]+$/g, '')
                .trim();
            return clean;
        };

        const extractLevel = (str: string) => {
            if (/pre|nol|belum/i.test(str)) return 'pre';
            const m = str.match(/(?:level|tingkat|\b)[_\s]*([1-4])/i);
            if (m) return `level_${m[1]}`;
            const digit = str.match(/[1-4]/);
            if (digit) return `level_${digit[0]}`;
            return '';
        };

        const result: any = {
            baca: { level: '', keterangan: '' },
            matematika: { level: '', keterangan: '' },
            tulis: { level: '', keterangan: '' },
            catatan_akademis: segments.catatan_akademis || '',
            minat_bakat: segments.minat_bakat || '',
            catatan_sosial: segments.catatan_sosial || '',
        };

        // Olah Calistung dari segmennya masing-masing
        if (segments.baca) {
            const snippet = segments.baca;
            const lvl = extractLevel(snippet);
            result.baca.level = lvl || 'level_3';
            result.baca.keterangan = cleanDesc(snippet, ['baca', 'membaca', 'literasi']);
        }

        if (segments.matematika) {
            const snippet = segments.matematika;
            const lvl = extractLevel(snippet);
            result.matematika.level = lvl || 'level_2';
            result.matematika.keterangan = cleanDesc(snippet, ['matematika', 'mtk', 'hitung', 'berhitung', 'angka']);
        }

        if (segments.tulis) {
            const snippet = segments.tulis;
            const lvl = extractLevel(snippet);
            result.tulis.level = lvl || 'level_2';
            result.tulis.keterangan = cleanDesc(snippet, ['tulis', 'menulis', 'motorik']);
        }

        return result;
    };

    const stopVoiceRecordingAndProcess = async () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (e) {
                console.warn('Gagal menghentikan perekaman suara:', e);
            }
            setIsRecording(false);
        }

        const textToProcess = voiceTranscript.trim();
        if (!textToProcess) return;

        setIsProcessingVoice(true);

        // LANGKAH 1: Langsung isi form via parser lokal tanpa jeda (Zero Network Lag)
        const localParsed = parseVoiceTranscriptLocal(textToProcess);
        if (localParsed) {
            updateSheetData((prev) => ({
                ...prev,
                hasil_akademis: {
                    baca: {
                        level: (localParsed.baca?.level as any) || prev.hasil_akademis.baca.level,
                        keterangan: localParsed.baca?.keterangan || prev.hasil_akademis.baca.keterangan,
                    },
                    matematika: {
                        level: (localParsed.matematika?.level as any) || prev.hasil_akademis.matematika.level,
                        keterangan: localParsed.matematika?.keterangan || prev.hasil_akademis.matematika.keterangan,
                    },
                    tulis: {
                        level: (localParsed.tulis?.level as any) || prev.hasil_akademis.tulis.level,
                        keterangan: localParsed.tulis?.keterangan || prev.hasil_akademis.tulis.keterangan,
                    },
                },
                catatan_akademis: localParsed.catatan_akademis ? localParsed.catatan_akademis : prev.catatan_akademis,
                minat_bakat: localParsed.minat_bakat ? localParsed.minat_bakat : prev.minat_bakat,
                catatan_sosial: localParsed.catatan_sosial ? localParsed.catatan_sosial : prev.catatan_sosial,
            }));
            setVoiceSuccessMessage('✓ Suara berhasil dianalisis! Bagian yang disebutkan telah diisi ke formulir.');
        }

        // LANGKAH 2: Secara asinkron periksa backend/AI jika ingin memperkaya hasil
        try {
            const { data: res } = await axios.post(
                route('trial-classes.parse-voice-academic', trialClass.id),
                { transcript: textToProcess }
            );

            if (res.success && res.data) {
                    const parsed = res.data;
                    updateSheetData((prev) => ({
                        ...prev,
                        hasil_akademis: {
                            baca: {
                                level: (parsed.baca?.level as any) || prev.hasil_akademis.baca.level,
                                keterangan: parsed.baca?.keterangan || prev.hasil_akademis.baca.keterangan,
                            },
                            matematika: {
                                level: (parsed.matematika?.level as any) || prev.hasil_akademis.matematika.level,
                                keterangan: parsed.matematika?.keterangan || prev.hasil_akademis.matematika.keterangan,
                            },
                            tulis: {
                                level: (parsed.tulis?.level as any) || prev.hasil_akademis.tulis.level,
                                keterangan: parsed.tulis?.keterangan || prev.hasil_akademis.tulis.keterangan,
                            },
                        },
                        catatan_akademis: parsed.catatan_akademis ? parsed.catatan_akademis : prev.catatan_akademis,
                        minat_bakat: parsed.minat_bakat ? parsed.minat_bakat : prev.minat_bakat,
                        catatan_sosial: parsed.catatan_sosial ? parsed.catatan_sosial : prev.catatan_sosial,
                    }));
            }
        } catch (err: any) {
            console.log('Background voice enrichment note:', err?.message);
        } finally {
            setIsProcessingVoice(false);
        }
    };

    // Handler AI Scan / OCR Upload
    const handleFileScanChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsScanning(true);
        setShowAiScanner(true);
        setScanMessage('Sedang mengunggah foto lembar observasi dan memindai teks dengan AI OCR...');

        const formData = new FormData();
        formData.append('observation_image', file);

        try {
            const { data: result } = await axios.post(
                route('trial-classes.scan-observation', trialClass.id),
                formData
            );

            if (result.success && result.data) {
                const ext = result.data;

                // Update form digital dengan hasil ekstraksi
                setData((prev: ObservationFormData) => {
                    const sheet = prev.observation_sheet_data;
                    return {
                        ...prev,
                        observation_document_path: ext.document_path || prev.observation_document_path,
                        teacher_notes: ext.hasil_akhir?.kesimpulan || ext.catatan_akademis || prev.teacher_notes,
                        observation_sheet_data: {
                            ...sheet,
                            data_trial: {
                                guru_akademis: ext.data_trial?.guru_akademis || sheet.data_trial.guru_akademis,
                                guru_playground: ext.data_trial?.guru_playground || sheet.data_trial.guru_playground,
                                status_sekolah: ext.data_trial?.status_sekolah || sheet.data_trial.status_sekolah,
                            },
                            hasil_akademis: {
                                baca: ext.hasil_akademis?.baca || sheet.hasil_akademis.baca,
                                matematika: ext.hasil_akademis?.matematika || sheet.hasil_akademis.matematika,
                                tulis: ext.hasil_akademis?.tulis || sheet.hasil_akademis.tulis,
                            },
                            catatan_akademis: ext.catatan_akademis || sheet.catatan_akademis,
                            minat_bakat: ext.minat_bakat || sheet.minat_bakat,
                            catatan_sosial: ext.catatan_sosial || sheet.catatan_sosial,
                            aspek_observasi: ext.aspek_observasi || sheet.aspek_observasi,
                            hasil_akhir: {
                                kesimpulan: ext.hasil_akhir?.kesimpulan || sheet.hasil_akhir.kesimpulan,
                                program_yang_diambil: ext.hasil_akhir?.program_yang_diambil || sheet.hasil_akhir.program_yang_diambil,
                                shadow_teacher_needed: ext.hasil_akhir?.shadow_teacher_needed ?? sheet.hasil_akhir.shadow_teacher_needed,
                                jadwal: ext.hasil_akhir?.jadwal || sheet.hasil_akhir.jadwal,
                            },
                        },
                    };
                });

                setScanMessage('✓ Ekstraksi Berhasil! Seluruh data lembar observasi telah disalin otomatis ke formulir digital.');
            } else {
                setScanMessage('Ekstraksi selesai, silakan periksa data pada formulir.');
            }
        } catch (err: any) {
            setScanMessage('Gagal memproses pemindaian: ' + (err.message || 'Koneksi bermasalah'));
        } finally {
            setIsScanning(false);
        }
    };

    // Diagnostic Helpers
    const addDiagnosticRow = () => {
        const defaultSubject = allSubjectsWithTopics[0];
        const defaultGradeId = trialClass.target_grade_level_id;
        const defaultTopic =
            defaultSubject?.topics?.find((t) => t.grade_level_id === defaultGradeId) ||
            defaultSubject?.topics?.[0];
        const defaultLevels = defaultTopic?.levels || [];

        const newRow: DiagnosticRow = {
            subject_id: defaultSubject?.id || 0,
            current_grade_level_id: defaultGradeId,
            recommended_grade_level_id: defaultGradeId,
            subject_topic_id: defaultTopic?.id || '',
            current_topic_level_id: defaultLevels[0]?.id || '',
            recommended_topic_level_id:
                defaultLevels[1]?.id || defaultLevels[0]?.id || '',
            diagnostic_score: 80,
            observer_notes: '',
        };

        setData((prev: ObservationFormData) => ({
            ...prev,
            diagnostics: [...prev.diagnostics, newRow],
        }));
    };

    const removeDiagnosticRow = (index: number) => {
        setData((prev: ObservationFormData) => {
            const updated = [...prev.diagnostics];
            updated.splice(index, 1);
            return { ...prev, diagnostics: updated };
        });
    };

    const updateDiagnosticRow = (index: number, field: keyof DiagnosticRow, value: any) => {
        setData((prev: ObservationFormData) => {
            const updated = [...prev.diagnostics];
            updated[index] = { ...updated[index], [field]: value };

            if (field === 'subject_id') {
                const subject = allSubjectsWithTopics.find((s) => s.id === Number(value));
                const topic = subject?.topics?.[0];
                const levels = topic?.levels || [];
                updated[index].subject_topic_id = topic?.id || '';
                updated[index].current_topic_level_id = levels[0]?.id || '';
                updated[index].recommended_topic_level_id =
                    levels[1]?.id || levels[0]?.id || '';
            }

            if (field === 'subject_topic_id') {
                const subject = allSubjectsWithTopics.find(
                    (s) => s.id === Number(updated[index].subject_id)
                );
                const topic = subject?.topics?.find((t) => t.id === Number(value));
                const levels = topic?.levels || [];
                updated[index].current_topic_level_id = levels[0]?.id || '';
                updated[index].recommended_topic_level_id =
                    levels[1]?.id || levels[0]?.id || '';
            }

            return { ...prev, diagnostics: updated };
        });
    };

    const handleSelectTeacherDirect = (employeeId: number, subjectId?: number) => {
        setSelectingTeacherId(employeeId);
        router.post(
            route('trial-classes.select-teacher', trialClass.id),
            {
                employee_id: employeeId,
                subject_id: subjectId,
            },
            {
                preserveScroll: true,
                onFinish: () => setSelectingTeacherId(null),
            }
        );
    };

    const handleSubmitAll: FormEventHandler = (e) => {
        e.preventDefault();
        if (isObservationLocked) return;
        post(route('trial-classes.observation-and-diagnostics.store', trialClass.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowSuccessModal(true);
            },
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'terjadwal':
            case 'scheduled':
                return (
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
                        🗓️ Terjadwal
                    </span>
                );
            case 'hadir':
            case 'attended':
                return (
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200">
                        🏫 Siswa Hadir
                    </span>
                );
            case 'selesai':
            case 'completed':
                return (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                        ✓ Observasi Selesai
                    </span>
                );
            case 'tidak_hadir':
                return (
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
                        ✕ Tidak Hadir
                    </span>
                );
            case 'dibatalkan':
            case 'cancelled':
                return (
                    <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
                        ✕ Dibatalkan
                    </span>
                );
            default:
                return (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                        {status}
                    </span>
                );
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Digital Lembar Observasi Trial - ${trialClass.student_name}`} />

            <div className={isFm27 ? 'flex-1 min-h-0 overflow-y-auto pr-0.5' : 'py-6 sm:py-8 bg-slate-50 min-h-screen'}>
                <div className={isFm27 ? 'space-y-3' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6'}>
                    {/* Flash Message */}
                    {flash?.success && !dismissFlash && (
                        <div className={isFm27
                            ? 'fm-panel px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border-emerald-400 flex items-center justify-between'
                            : 'relative rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-sm flex items-center justify-between'
                        }>
                            <div className="flex items-center gap-3">
                                <span className={isFm27 ? 'text-emerald-700 font-bold' : 'flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white font-bold text-sm'}>
                                    ✓
                                </span>
                                <div>
                                    {!isFm27 && <p className="text-sm font-bold">Pembaruan Berhasil</p>}
                                    <p className="text-xs text-emerald-700">{flash.success}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDismissFlash(true)}
                                className="text-emerald-500 hover:text-emerald-800 text-sm font-bold"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {/* Navigation Top Header */}
                    <div className={isFm27
                        ? 'fm-panel p-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'
                        : 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
                    }>
                        <div className="flex items-center gap-2.5">
                            <Link
                                href={backHref}
                                className={isFm27
                                    ? 'inline-flex items-center gap-1 rounded-sm border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition'
                                    : 'inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-xs hover:bg-gray-100 transition'
                                }
                            >
                                <span>←</span> {backLabel}
                            </Link>
                            <span className="text-gray-300">|</span>
                            <span className="text-xs font-semibold text-gray-500 hidden sm:inline">
                                Lembar Observasi Digital Habibie School
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <a
                                href={route('trial-classes.print-observation', trialClass.id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-xs hover:bg-slate-100 transition"
                            >
                                <span>🖨️</span> Cetak / PDF
                            </a>

                            {!isObservationLocked && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setShowAiScanner(!showAiScanner)}
                                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition shadow-xs ${showAiScanner
                                            ? 'bg-indigo-600 text-white'
                                            : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                            }`}
                                    >
                                        <span>📸</span>
                                        <span>{showAiScanner ? 'Tutup AI Scan' : 'Scan Lembar Kertas'}</span>
                                    </button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*,.pdf"
                                        capture="environment"
                                        className="hidden"
                                        onChange={handleFileScanChange}
                                    />
                                </>
                            )}
                        </div>
                    </div>

                    {/* AI OCR SCAN DRAWER / BANNER (COLLAPSIBLE) */}
                    {showAiScanner && (
                        <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-sky-50 to-white p-5 shadow-sm transition-all animate-fadeIn">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white text-lg shadow-sm">
                                        📷
                                    </div>
                                    <div className="space-y-0.5">
                                        <h3 className="text-sm font-bold text-gray-900">
                                            Scan Otomatis dari Lembar Kertas (AI OCR Vision)
                                        </h3>
                                        <p className="text-xs text-gray-600">
                                            Foto lembar observasi tulisan tangan, sistem akan membaca tulisan tangan dan mengisi formulir secara otomatis.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2.5 shrink-0">
                                    {data.observation_document_path && (
                                        <a
                                            href={`/storage/${data.observation_document_path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                        >
                                            Lihat File Asli 📄
                                        </a>
                                    )}
                                    <button
                                        type="button"
                                        disabled={isScanning}
                                        onClick={() => fileInputRef.current?.click()}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition"
                                    >
                                        {isScanning ? 'Memindai Gambar...' : 'Unggah Foto Lembar'}
                                    </button>
                                </div>
                            </div>

                            {scanMessage && (
                                <div className="mt-3 rounded-xl border border-indigo-200 bg-white p-3 text-xs text-indigo-900 font-medium flex items-center justify-between">
                                    <span>{scanMessage}</span>
                                    <button
                                        type="button"
                                        onClick={() => setScanMessage(null)}
                                        className="text-gray-400 hover:text-gray-600 text-xs font-bold"
                                    >
                                        ✕
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* HERO STUDENT PROFILE CARD */}
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 p-5 sm:p-6 text-white">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/20 text-2xl font-black text-indigo-300 border border-indigo-400/30">
                                        {trialClass.student_name ? trialClass.student_name[0] : 'S'}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="text-xl sm:text-2xl font-black text-white">
                                                {trialClass.student_name}
                                            </h1>
                                            {getStatusBadge(data.status)}
                                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-indigo-200 border border-white/10">
                                                {trialClass.learning_type === 'homeschooling'
                                                    ? 'Homeschooling'
                                                    : 'Reguler'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-indigo-200 font-mono">
                                            No. Reg: {trialClass.registration_number} • Target:{' '}
                                            <strong className="text-white">
                                                {trialClass.target_grade_level?.name ||
                                                    trialClass.targetGradeLevel?.name ||
                                                    'Kelas Belum Ditentukan'}
                                            </strong>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="bg-white/10 rounded-xl px-3.5 py-2 border border-white/10 text-center">
                                        <span className="text-[10px] text-indigo-200 uppercase tracking-wider block font-bold">
                                            Skor Evaluasi
                                        </span>
                                        <span className="text-lg font-black text-white font-mono">
                                            {data.observation_score || 85}
                                            <span className="text-xs font-normal text-indigo-300">/100</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* TAB NAVIGATOR (2 Tab Utama Berurutan) */}
                        <div className="flex border-b border-gray-200 bg-gray-50/80 px-4 sm:px-6">
                            <button
                                type="button"
                                onClick={() => setActiveTab('observasi')}
                                className={`flex items-center gap-2 py-3.5 px-4 text-xs font-bold border-b-2 transition select-none ${activeTab === 'observasi'
                                    ? 'border-indigo-600 text-indigo-600 bg-white'
                                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                                    }`}
                            >
                                <span className="text-sm">📝</span>
                                <span>1. Lembar Observasi & Sikap Siswa</span>
                                <span className="rounded-full bg-indigo-100 text-indigo-800 px-2 py-0.5 text-[10px]">
                                    Utama
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('rekomendasi_diagnostik')}
                                className={`flex items-center gap-2 py-3.5 px-4 text-xs font-bold border-b-2 transition select-none ${activeTab === 'rekomendasi_diagnostik'
                                    ? 'border-indigo-600 text-indigo-600 bg-white'
                                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                                    }`}
                            >
                                <span className="text-sm">🎯</span>
                                <span>2. Rekomendasi Guru & Diagnostik Topik</span>
                                {trialClass.teacher_recommendations && trialClass.teacher_recommendations.length > 0 && (
                                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                                        {trialClass.teacher_recommendations.length} Guru Cocok
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* FORM TERPADU UTAMA */}
                    {isObservationLocked && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <span className="text-base">🔒</span>
                                <div>
                                    <strong className="block font-bold">Lembar Observasi Sudah Selesai &amp; Dikunci</strong>
                                    <span className="text-[11px] text-amber-800">
                                        Observasi telah diselesaikan sehingga data tidak dapat diubah lagi. Anda tetap dapat melihat dan mencetak dokumen.
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmitAll} className="space-y-6">
                        <fieldset disabled={isObservationLocked} className="space-y-6">

                        {/* ========================================================================= */}
                        {/* TAB 1: LEMBAR OBSERVASI SISWA */}
                        {/* ========================================================================= */}
                        {activeTab === 'observasi' && isObservationLocked && (
                            <div className="animate-fadeIn py-2">
                                <ObservationPhysicalSheet
                                    trialClass={trialClass}
                                    observationAspects={dynamicAspects}
                                />
                            </div>
                        )}

                        {activeTab === 'observasi' && !isObservationLocked && (
                            <div className="space-y-6 animate-fadeIn">
                                {/* CARD A: DATA GURU & STATUS SEKOLAH */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-3">
                                        <div>
                                            <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider block">
                                                Informasi Pelaksanaan Observasi
                                            </span>
                                            <h2 className="text-base font-black text-gray-900">
                                                Data Guru Penguji & Status Calon Siswa
                                            </h2>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium text-gray-500">Status Anak:</span>
                                            <div className="inline-flex rounded-xl border border-gray-200 p-1 bg-gray-50">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateSheetData((s) => ({
                                                            ...s,
                                                            data_trial: { ...s.data_trial, status_sekolah: 'sekolah' },
                                                        }))
                                                    }
                                                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${data.observation_sheet_data.data_trial.status_sekolah === 'sekolah'
                                                        ? 'bg-indigo-600 text-white shadow-xs'
                                                        : 'text-gray-600 hover:text-gray-900'
                                                        }`}
                                                >
                                                    Sudah Sekolah
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateSheetData((s) => ({
                                                            ...s,
                                                            data_trial: { ...s.data_trial, status_sekolah: 'tidak_sekolah' },
                                                        }))
                                                    }
                                                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${data.observation_sheet_data.data_trial.status_sekolah === 'tidak_sekolah'
                                                        ? 'bg-indigo-600 text-white shadow-xs'
                                                        : 'text-gray-600 hover:text-gray-900'
                                                        }`}
                                                >
                                                    Belum / Tidak Sekolah
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 bg-slate-50/70 p-4 rounded-xl border border-slate-200/80 text-xs">
                                        <div>
                                            <span className="text-gray-400 block font-medium">Nama Calon Siswa</span>
                                            <span className="text-gray-900 font-bold text-sm">
                                                {trialClass.student_name}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-400 block font-medium">Usia / Tanggal Lahir</span>
                                            <span className="text-gray-800 font-semibold">
                                                {trialClass.birth_date ? `${trialClass.birth_date.substring(0, 10)}` : '13 th'}
                                            </span>
                                        </div>
                                        <div>
                                            <InputLabel value="Guru Akademis *" className="font-bold text-gray-800 text-xs" />
                                            <select
                                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs font-semibold text-gray-900 shadow-xs focus:border-indigo-600 focus:ring-indigo-600 py-1.5 bg-white"
                                                value={data.observation_sheet_data.data_trial.guru_akademis}
                                                onChange={(e) =>
                                                    updateSheetData((s) => ({
                                                        ...s,
                                                        data_trial: {
                                                            ...s.data_trial,
                                                            guru_akademis: e.target.value,
                                                        },
                                                    }))
                                                }
                                            >
                                                {teachers.map((t) => (
                                                    <option key={t.id} value={t.name}>
                                                        {t.name}
                                                    </option>
                                                ))}
                                                {teachers.length === 0 && <option value="Bunda Diana">Bunda Diana</option>}
                                            </select>
                                        </div>
                                        <div>
                                            <InputLabel value="Guru Playground / Pendamping" className="font-bold text-gray-800 text-xs" />
                                            <TextInput
                                                type="text"
                                                className="mt-1 block w-full text-xs py-1.5"
                                                placeholder="Contoh: Kak Andi / -"
                                                value={data.observation_sheet_data.data_trial.guru_playground}
                                                onChange={(e) =>
                                                    updateSheetData((s) => ({
                                                        ...s,
                                                        data_trial: {
                                                            ...s.data_trial,
                                                            guru_playground: e.target.value,
                                                        },
                                                    }))
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* CARD B: HASIL AKADEMIS CALISTUNG & FITUR VOICE-TO-TEXT CERDAS */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-3">
                                        <div>
                                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                                <span>📖</span> Kemampuan Akademis Calistung (Membaca, Menulis, Berhitung)
                                            </h3>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                Pilih level kemampuan manual, atau gunakan tombol suara untuk mengisi otomatis.
                                            </p>
                                        </div>

                                        {/* VOICE-TO-TEXT SMART BUTTON */}
                                        <div className="flex items-center gap-2">
                                            {!isRecording ? (
                                                <button
                                                    type="button"
                                                    onClick={startVoiceRecording}
                                                    disabled={isProcessingVoice}
                                                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-xs"
                                                >
                                                    <span className="text-sm">🎙️</span>
                                                    <span>{isProcessingVoice ? 'Menganalisis Suara...' : 'Isi Lewat Suara (Voice to Text)'}</span>
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={stopVoiceRecordingAndProcess}
                                                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition shadow-xs animate-pulse"
                                                >
                                                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                                                    <span>Selesai Bicara & Ekstrak Form ⏹️</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* VOICE RECORDING LIVE FEEDBACK PANEL */}
                                    {isRecording && (
                                        <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/80 space-y-2 animate-fadeIn">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-xs font-bold text-rose-700">
                                                    <span className="h-2.5 w-2.5 rounded-full bg-rose-600 animate-ping" />
                                                    <span>Sedang mendengarkan ucapan guru... (Silakan bicara)</span>
                                                </div>
                                                <span className="text-[11px] text-rose-500 font-mono">Bahasa Indonesia</span>
                                            </div>
                                            <div className="p-2.5 bg-white rounded-lg border border-rose-200 text-xs text-gray-800 font-medium min-h-[44px]">
                                                {voiceTranscript ? (
                                                    <span>"{voiceTranscript}"</span>
                                                ) : (
                                                    <span className="text-gray-400 italic">
                                                        Mulai bicara... Cukup sebut judul + level + deskripsi singkat. Contoh: "Baca 3 sudah lancar. Matematika 2 mandiri. Tulis 3 rapi. Catatan anak antusias dan fokus. Minat renang dan robotik. Sosial sangat ramah."
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {voiceSuccessMessage && (
                                        <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800 flex items-center justify-between">
                                            <span>{voiceSuccessMessage}</span>
                                            <button
                                                type="button"
                                                onClick={() => setVoiceSuccessMessage(null)}
                                                className="text-emerald-500 hover:text-emerald-700 text-xs font-bold"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    )}

                                    {/* TIGA KARTU ASPEK CALISTUNG (RESPONSIF MOBILE) */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {[
                                            { key: 'baca', label: '1. Membaca (Literasi)', icon: '📚' },
                                            { key: 'matematika', label: '2. Berhitung / Matematika', icon: '🔢' },
                                            { key: 'tulis', label: '3. Menulis (Motorik Halus)', icon: '✍️' },
                                        ].map((subject) => {
                                            const currentItem =
                                                data.observation_sheet_data.hasil_akademis[
                                                subject.key as 'baca' | 'matematika' | 'tulis'
                                                ];

                                            return (
                                                <div
                                                    key={subject.key}
                                                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                                                >
                                                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                                                        <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                                                            <span>{subject.icon}</span> {subject.label}
                                                        </span>
                                                        <span className="text-[10px] font-mono font-bold text-indigo-700 uppercase bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                                                            {currentItem.level ? currentItem.level.replace('_', ' ') : 'Belum'}
                                                        </span>
                                                    </div>

                                                    {/* Level Selector Pills 1-Click */}
                                                    <div className="grid grid-cols-5 gap-1">
                                                        {ACADEMIC_LEVEL_OPTIONS.map((lvl) => {
                                                            const isSelected = currentItem.level === lvl.key;
                                                            return (
                                                                <button
                                                                    key={lvl.key}
                                                                    type="button"
                                                                    onClick={() =>
                                                                        updateSheetData((s) => ({
                                                                            ...s,
                                                                            hasil_akademis: {
                                                                                ...s.hasil_akademis,
                                                                                [subject.key]: {
                                                                                    ...currentItem,
                                                                                    level: lvl.key,
                                                                                },
                                                                            },
                                                                        }))
                                                                    }
                                                                    className={`py-1.5 text-[10px] font-bold rounded-lg border transition text-center select-none ${isSelected
                                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs ring-1 ring-indigo-400'
                                                                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                                                        }`}
                                                                    title={`${lvl.label}: ${lvl.desc}`}
                                                                >
                                                                    {lvl.label}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>

                                                    {/* Keterangan */}
                                                    <div>
                                                        <input
                                                            type="text"
                                                            className="w-full text-xs py-1.5 px-3 rounded-lg border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                                                            placeholder="Catatan kemampuan..."
                                                            value={currentItem.keterangan}
                                                            onChange={(e) =>
                                                                updateSheetData((s) => ({
                                                                    ...s,
                                                                    hasil_akademis: {
                                                                        ...s.hasil_akademis,
                                                                        [subject.key]: {
                                                                            ...currentItem,
                                                                            keterangan: e.target.value,
                                                                        },
                                                                    },
                                                                }))
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* CATATAN AKADEMIS, MINAT/BAKAT & SOSIAL (OTOMATIS TERISI SUARA ATAU KETIK MANUAL) */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
                                        <div>
                                            <InputLabel value="Catatan Akademis Guru *" className="text-xs font-bold" />
                                            <textarea
                                                rows={3}
                                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                                placeholder="Memahami teks sudah bagus, bisa mengikuti pembelajaran..."
                                                value={data.observation_sheet_data.catatan_akademis}
                                                onChange={(e) =>
                                                    updateSheetData((s) => ({
                                                        ...s,
                                                        catatan_akademis: e.target.value,
                                                    }))
                                                }
                                            />
                                        </div>

                                        <div>
                                            <InputLabel value="Minat, Bakat & Ekstrakurikuler *" className="text-xs font-bold" />
                                            <textarea
                                                rows={3}
                                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                                placeholder="Les MTK, fotografi, taekwondo, desain grafis..."
                                                value={data.observation_sheet_data.minat_bakat}
                                                onChange={(e) =>
                                                    updateSheetData((s) => ({
                                                        ...s,
                                                        minat_bakat: e.target.value,
                                                    }))
                                                }
                                            />
                                        </div>

                                        <div>
                                            <InputLabel value="Catatan Observasi Sosial *" className="text-xs font-bold" />
                                            <textarea
                                                rows={3}
                                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                                placeholder="Sosialisasi dengan teman bagus dan cepat akrab..."
                                                value={data.observation_sheet_data.catatan_sosial}
                                                onChange={(e) =>
                                                    updateSheetData((s) => ({
                                                        ...s,
                                                        catatan_sosial: e.target.value,
                                                    }))
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* CARD C: MATRIKS RUBRIK PERILAKU MODEL KARTU (100% BEBAS GESER KANAN-KIRI) */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-3">
                                        <div>
                                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                                <span>📊</span> Rubrik Observasi Perilaku ({dynamicAspects.length} Aspek Pengamatan)
                                            </h3>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                Format kartu vertikal: tidak ada geser kanan-kiri di HP. Sentuh skor utama, dan buka rincian lingkungan jika ada catatan khusus.
                                            </p>
                                        </div>

                                        {/* FAST ACTIONS TOOLBAR: PRESET CEPAT & TOGGLE BUKA SEMUA */}
                                        <div className="flex flex-wrap items-center gap-2">
                                            {/* Button 1-Click Preset */}
                                            <button
                                                type="button"
                                                onClick={() => handleApplyDefaultScores(4)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl hover:bg-emerald-100 transition shadow-xs"
                                                title="Isi seluruh aspek dengan Skor 4 (Baik) secara instan"
                                            >
                                                <span>⚡</span> Isi Cepat Skor 4 (Baik)
                                            </button>

                                            {/* Toggle Mode Buka/Tutup Semua Rincian */}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const nextMode = matrixViewMode === 'compact' ? 'full' : 'compact';
                                                    setMatrixViewMode(nextMode);
                                                }}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition"
                                            >
                                                <span>{matrixViewMode === 'full' ? '▲ Tutup Semua Rincian' : '▼ Buka Semua Rincian Lingkungan'}</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setShowCustomAspectModal(true)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-xl hover:bg-slate-200 transition"
                                            >
                                                ⚙️ Master
                                            </button>
                                        </div>
                                    </div>

                                    {/* DAFTAR KARTU ASPEK RESPONSIF (2 KOLOM COMPACT) */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
                                        {dynamicAspects.map((asp, idx) => {
                                            const aspectKey = asp.code || `aspect_${asp.id}`;
                                            const rowScore =
                                                data.observation_sheet_data.aspek_observasi[aspectKey] || {
                                                    umum: asp.default_score ?? 4,
                                                    guru: asp.default_score ?? 4,
                                                    teman: asp.default_score ?? 4,
                                                    benda: asp.default_score ?? 4,
                                                    semua_orang: asp.default_score ?? 4,
                                                    benda_luar: asp.default_score ?? 4,
                                                    selected_option:
                                                        asp.options && asp.options.length > 0
                                                            ? asp.options[0]
                                                            : '',
                                                    text_notes: '',
                                                };

                                            const handleScoreChange = (
                                                field: keyof RubricScoreRow,
                                                val: number
                                            ) => {
                                                updateSheetData((s) => ({
                                                    ...s,
                                                    aspek_observasi: {
                                                        ...s.aspek_observasi,
                                                        [aspectKey]: {
                                                            ...rowScore,
                                                            [field]: Math.min(5, Math.max(1, val)),
                                                        },
                                                    },
                                                }));
                                            };

                                            if (asp.type === 'heading') {
                                                return (
                                                    <div
                                                        key={aspectKey}
                                                        className="py-2.5 px-4 bg-slate-100 text-slate-800 rounded-xl border border-slate-300 font-bold text-xs uppercase tracking-wider flex items-center gap-2 mt-4"
                                                    >
                                                        <span>📌</span>
                                                        <span>{asp.title}</span>
                                                    </div>
                                                );
                                            }

                                            // Status apakah rincian lingkungan kartu ini terbuka
                                            const isCardExpanded =
                                                matrixViewMode === 'full' || !!expandedCards[aspectKey];

                                            return (
                                                <div
                                                    key={aspectKey}
                                                    className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs transition hover:border-indigo-300 space-y-2.5"
                                                >
                                                    {/* HEADER KARTU: JUDUL & SKOR UTAMA (BERDAMPINGAN SECARA RESPONSIF) */}
                                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                                        <div className="space-y-1">
                                                            <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                                                {asp.title}
                                                            </h4>
                                                            {(asp as any).desc && (
                                                                <p className="text-[11px] text-slate-500">
                                                                    {(asp as any).desc}
                                                                </p>
                                                            )}
                                                        </div>

                                                        {/* SKOR UTAMA (1-CLICK CHIPS BESAR) */}
                                                        <div className="flex items-center gap-2 self-start sm:self-center shrink-0 bg-indigo-50/60 p-1.5 rounded-2xl border border-indigo-100">
                                                            <span className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider pl-1">
                                                                Skor Utama:
                                                            </span>
                                                            <QuickScoreSelector
                                                                value={rowScore.umum}
                                                                onChange={(v) => handleScoreChange('umum', v)}
                                                                isPrimary
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* PILIHAN KONDISI PERILAKU ANAK (CHIP BUTTONS) */}
                                                    {(asp.type === 'option' || asp.type === 'option_and_matrix') &&
                                                        asp.options &&
                                                        asp.options.length > 0 && (
                                                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                                                {asp.options.map((opt, oIdx) => {
                                                                    const isSelected = rowScore.selected_option === opt;
                                                                    return (
                                                                        <button
                                                                            type="button"
                                                                            key={oIdx}
                                                                            onClick={() => {
                                                                                updateSheetData((s) => ({
                                                                                    ...s,
                                                                                    aspek_observasi: {
                                                                                        ...s.aspek_observasi,
                                                                                        [aspectKey]: {
                                                                                            ...rowScore,
                                                                                            selected_option: opt,
                                                                                        },
                                                                                    },
                                                                                }));
                                                                            }}
                                                                            className={`px-3 py-1.5 text-xs rounded-xl transition-all text-left flex items-center gap-2 select-none ${isSelected
                                                                                ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                                                                                : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                                                                                }`}
                                                                        >
                                                                            <span
                                                                                className={`w-2 h-2 rounded-full border ${isSelected ? 'bg-white border-white' : 'border-slate-400'
                                                                                    }`}
                                                                            />
                                                                            <span>{opt}</span>
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}

                                                    {/* PILIHAN DROPDOWN */}
                                                    {asp.type === 'dropdown' && asp.options && asp.options.length > 0 && (
                                                        <div>
                                                            <select
                                                                value={rowScore.selected_option || ''}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    updateSheetData((s) => ({
                                                                        ...s,
                                                                        aspek_observasi: {
                                                                            ...s.aspek_observasi,
                                                                            [aspectKey]: {
                                                                                ...rowScore,
                                                                                selected_option: val,
                                                                            },
                                                                        },
                                                                    }));
                                                                }}
                                                                className="text-xs rounded-xl border-gray-300 py-1.5 px-3 w-full bg-white text-gray-800 shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                                            >
                                                                <option value="">-- Pilih Opsi Perilaku --</option>
                                                                {asp.options.map((opt, oIdx) => (
                                                                    <option key={oIdx} value={opt}>
                                                                        {opt}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    )}

                                                    {/* CATATAN TEKS KHUSUS ASPEK INI */}
                                                    {asp.type === 'text' && (
                                                        <div>
                                                            <input
                                                                type="text"
                                                                value={rowScore.text_notes || ''}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    updateSheetData((s) => ({
                                                                        ...s,
                                                                        aspek_observasi: {
                                                                            ...s.aspek_observasi,
                                                                            [aspectKey]: {
                                                                                ...rowScore,
                                                                                text_notes: val,
                                                                            },
                                                                        },
                                                                    }));
                                                                }}
                                                                placeholder="Tulis catatan pengamatan..."
                                                                className="text-xs rounded-xl border-gray-300 py-1.5 px-3 w-full shadow-xs"
                                                            />
                                                        </div>
                                                    )}

                                                    {/* ACCORDION RINCIAN INTERAKSI LINGKUNGAN (BERSIH & TIDAK MEMBINGUNGKAN) */}
                                                    {asp.has_environment_matrix && (
                                                        <div className="pt-1 border-t border-slate-100">
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleCardDetails(aspectKey)}
                                                                className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 hover:text-indigo-600 transition select-none"
                                                            >
                                                                <span>{isCardExpanded ? '▲ Sembunyikan' : '▼ Rincian Respon Lingkungan (Dalam & Luar Kelas)'}</span>
                                                                <span className="text-[10px] font-normal text-slate-400">
                                                                    {isCardExpanded ? '' : '(Opsional jika perilaku berbeda terhadap guru/teman)'}
                                                                </span>
                                                            </button>

                                                            {isCardExpanded && (
                                                                <div className="mt-2.5 p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 space-y-3 animate-fadeIn">
                                                                    {/* GROUP 1: DALAM KELAS */}
                                                                    <div className="space-y-2">
                                                                        <span className="text-[11px] font-bold text-indigo-900 block flex items-center gap-1">
                                                                            <span>🏫</span> Interaksi Saat di Dalam Kelas:
                                                                        </span>
                                                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                                                            <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                                                                                <span className="text-xs text-slate-700 font-medium">Terhadap Guru</span>
                                                                                <QuickScoreSelector
                                                                                    value={rowScore.guru}
                                                                                    onChange={(v) => handleScoreChange('guru', v)}
                                                                                    size="compact"
                                                                                />
                                                                            </div>
                                                                            <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                                                                                <span className="text-xs text-slate-700 font-medium">Terhadap Teman</span>
                                                                                <QuickScoreSelector
                                                                                    value={rowScore.teman}
                                                                                    onChange={(v) => handleScoreChange('teman', v)}
                                                                                    size="compact"
                                                                                />
                                                                            </div>
                                                                            <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                                                                                <span className="text-xs text-slate-700 font-medium">Benda / Alat Main</span>
                                                                                <QuickScoreSelector
                                                                                    value={rowScore.benda}
                                                                                    onChange={(v) => handleScoreChange('benda', v)}
                                                                                    size="compact"
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* GROUP 2: LUAR KELAS / PLAYGROUND */}
                                                                    <div className="space-y-2 pt-1 border-t border-slate-200/60">
                                                                        <span className="text-[11px] font-bold text-emerald-900 block flex items-center gap-1">
                                                                            <span>🌳</span> Interaksi di Luar Kelas / Playground:
                                                                        </span>
                                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                                            <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                                                                                <span className="text-xs text-slate-700 font-medium">Ke Semua Orang</span>
                                                                                <QuickScoreSelector
                                                                                    value={rowScore.semua_orang}
                                                                                    onChange={(v) => handleScoreChange('semua_orang', v)}
                                                                                    size="compact"
                                                                                />
                                                                            </div>
                                                                            <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                                                                                <span className="text-xs text-slate-700 font-medium">Ke Fasilitas Luar</span>
                                                                                <QuickScoreSelector
                                                                                    value={rowScore.benda_luar}
                                                                                    onChange={(v) => handleScoreChange('benda_luar', v)}
                                                                                    size="compact"
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* CARD D: KESIMPULAN AKHIR, PROGRAM & TINDAK LANJUT PIPELINE */}
                                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                                    <div className="border-b border-gray-100 pb-3">
                                        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                            <span>📋</span> Hasil Akhir, Kesimpulan & Rekomendasi Program
                                        </h3>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <InputLabel value="Kesimpulan Observasi Guru *" className="text-xs font-bold" />
                                            <textarea
                                                rows={3}
                                                className="mt-1 block w-full rounded-xl border-gray-300 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                                                placeholder="Bagus, anak yang pintar dan mandiri. Bisa mengerjakan soal sesuai materi yang diberikan..."
                                                value={data.observation_sheet_data.hasil_akhir.kesimpulan}
                                                onChange={(e) =>
                                                    updateSheetData((s) => ({
                                                        ...s,
                                                        hasil_akhir: { ...s.hasil_akhir, kesimpulan: e.target.value },
                                                    }))
                                                }
                                                required
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <div>
                                                <InputLabel value="Program Yang Diambil *" className="text-xs font-bold" />
                                                <TextInput
                                                    type="text"
                                                    className="mt-1 block w-full text-xs"
                                                    placeholder="Contoh: Mandiri SMP / Reguler"
                                                    value={data.observation_sheet_data.hasil_akhir.program_yang_diambil}
                                                    onChange={(e) =>
                                                        updateSheetData((s) => ({
                                                            ...s,
                                                            hasil_akhir: {
                                                                ...s.hasil_akhir,
                                                                program_yang_diambil: e.target.value,
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>

                                            <div>
                                                <InputLabel value="Jadwal / Waktu Belajar" className="text-xs font-bold" />
                                                <TextInput
                                                    type="text"
                                                    className="mt-1 block w-full text-xs"
                                                    placeholder="Sesi Pagi (08:00 - 10:00)"
                                                    value={data.observation_sheet_data.hasil_akhir.jadwal}
                                                    onChange={(e) =>
                                                        updateSheetData((s) => ({
                                                            ...s,
                                                            hasil_akhir: {
                                                                ...s.hasil_akhir,
                                                                jadwal: e.target.value,
                                                            },
                                                        }))
                                                    }
                                                />
                                            </div>

                                            <div>
                                                <InputLabel value="Kebutuhan Shadow Teacher *" className="text-xs font-bold" />
                                                <div className="mt-2 flex items-center gap-4">
                                                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 cursor-pointer">
                                                        <input
                                                            type="radio"
                                                            name="shadow_teacher"
                                                            checked={
                                                                data.observation_sheet_data.hasil_akhir
                                                                    .shadow_teacher_needed === false
                                                            }
                                                            onChange={() =>
                                                                updateSheetData((s) => ({
                                                                    ...s,
                                                                    hasil_akhir: {
                                                                        ...s.hasil_akhir,
                                                                        shadow_teacher_needed: false,
                                                                    },
                                                                }))
                                                            }
                                                            className="h-4 w-4 text-emerald-600 focus:ring-emerald-500"
                                                        />
                                                        <span>Tidak Perlu</span>
                                                    </label>
                                                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 cursor-pointer">
                                                        <input
                                                            type="radio"
                                                            name="shadow_teacher"
                                                            checked={
                                                                data.observation_sheet_data.hasil_akhir
                                                                    .shadow_teacher_needed === true
                                                            }
                                                            onChange={() =>
                                                                updateSheetData((s) => ({
                                                                    ...s,
                                                                    hasil_akhir: {
                                                                        ...s.hasil_akhir,
                                                                        shadow_teacher_needed: true,
                                                                    },
                                                                }))
                                                            }
                                                            className="h-4 w-4 text-amber-600 focus:ring-amber-500"
                                                        />
                                                        <span>Dibutuhkan</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        {/* KEPUTUSAN KELANJUTAN TAHAP TRIAL CLASS (3 PILIHAN JELAS) */}
                                        <div className="pt-4 border-t border-gray-100 space-y-3">
                                            <div>
                                                <InputLabel value="Keputusan Tindak Lanjut Calon Siswa *" className="text-xs font-bold" />
                                                <p className="text-[11px] text-gray-500 mt-0.5">
                                                    Tentukan aksi setelah form observasi ini disimpan.
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                {/* Opsi 1: Lanjut ke Observasi Selesai */}
                                                <label
                                                    className={`relative flex flex-col p-3.5 rounded-xl border cursor-pointer transition ${data.status === 'selesai'
                                                        ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20 shadow-xs'
                                                        : 'border-gray-200 bg-white hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="radio"
                                                            name="pipeline_status_decision"
                                                            value="selesai"
                                                            checked={data.status === 'selesai'}
                                                            onChange={() => setData('status', 'selesai')}
                                                            className="h-4 w-4 text-emerald-600 focus:ring-emerald-500"
                                                        />
                                                        <span className="text-xs font-bold text-gray-900">
                                                            ✓ Selesai & Lanjut Penawaran
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                                                        Pindahkan calon siswa ke <strong>3. Observasi Selesai</strong> untuk menerbitkan surat penawaran biaya.
                                                    </p>
                                                </label>

                                                {/* Opsi 2: Simpan Draf (Tetap Terjadwal) */}
                                                <label
                                                    className={`relative flex flex-col p-3.5 rounded-xl border cursor-pointer transition ${data.status === 'terjadwal'
                                                        ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/20 shadow-xs'
                                                        : 'border-gray-200 bg-white hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="radio"
                                                            name="pipeline_status_decision"
                                                            value="terjadwal"
                                                            checked={data.status === 'terjadwal'}
                                                            onChange={() => setData('status', 'terjadwal')}
                                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                                                        />
                                                        <span className="text-xs font-bold text-gray-900">
                                                            ⏱️ Draf Sementara
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                                                        Simpan hasil tanpa memindahkan tahap (calon siswa tetap berstatus dijadwalkan).
                                                    </p>
                                                </label>

                                                {/* Opsi 3: Tidak Lanjut */}
                                                <label
                                                    className={`relative flex flex-col p-3.5 rounded-xl border cursor-pointer transition ${data.status === 'dibatalkan' || data.status === 'tidak_hadir'
                                                        ? 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-500/20 shadow-xs'
                                                        : 'border-gray-200 bg-white hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="radio"
                                                            name="pipeline_status_decision"
                                                            value="dibatalkan"
                                                            checked={data.status === 'dibatalkan' || data.status === 'tidak_hadir'}
                                                            onChange={() => setData('status', 'dibatalkan')}
                                                            className="h-4 w-4 text-rose-600 focus:ring-rose-500"
                                                        />
                                                        <span className="text-xs font-bold text-gray-900">
                                                            ✕ Tidak Melanjutkan
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                                                        Calon siswa batal, tidak hadir, atau tidak cocok bergabung.
                                                    </p>
                                                </label>
                                            </div>

                                            {/* Sub-alasan jika Tidak Lanjut */}
                                            {(data.status === 'dibatalkan' || data.status === 'tidak_hadir') && (
                                                <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-200/80 space-y-2 mt-2">
                                                    <div className="flex flex-wrap items-center gap-4">
                                                        <span className="text-xs font-bold text-rose-900">Alasan:</span>
                                                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 cursor-pointer">
                                                            <input
                                                                type="radio"
                                                                name="sub_drop_status"
                                                                value="dibatalkan"
                                                                checked={data.status === 'dibatalkan'}
                                                                onChange={() => setData('status', 'dibatalkan')}
                                                                className="h-3.5 w-3.5 text-rose-600 focus:ring-rose-500"
                                                            />
                                                            <span>Batal / Tidak Berminat</span>
                                                        </label>
                                                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 cursor-pointer">
                                                            <input
                                                                type="radio"
                                                                name="sub_drop_status"
                                                                value="tidak_hadir"
                                                                checked={data.status === 'tidak_hadir'}
                                                                onChange={() => setData('status', 'tidak_hadir')}
                                                                className="h-3.5 w-3.5 text-rose-600 focus:ring-rose-500"
                                                            />
                                                            <span>Siswa Tidak Hadir</span>
                                                        </label>
                                                    </div>
                                                    <TextInput
                                                        type="text"
                                                        value={data.teacher_notes}
                                                        onChange={(e) => setData('teacher_notes', e.target.value)}
                                                        placeholder="Tuliskan alasan kendala atau pembatalan..."
                                                        className="mt-1 block w-full text-xs"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ========================================================================= */}
                        {/* TAB 2: REKOMENDASI GURU & DIAGNOSTIK TOPIK (TAHAP LANJUTAN) */}
                        {/* ========================================================================= */}
                        {activeTab === 'rekomendasi_diagnostik' && (
                            <Suspense fallback={null}>
                                <TrialClassDiagnosticTab
                                    trialClass={trialClass}
                                    diagnostics={data.diagnostics}
                                    allSubjectsWithTopics={allSubjectsWithTopics}
                                    allGradeLevels={allGradeLevels}
                                    selectingTeacherId={selectingTeacherId}
                                    handleSelectTeacherDirect={handleSelectTeacherDirect}
                                    addDiagnosticRow={addDiagnosticRow}
                                    removeDiagnosticRow={removeDiagnosticRow}
                                    updateDiagnosticRow={updateDiagnosticRow}
                                />
                            </Suspense>
                        )}

                        </fieldset>

                        {/* STICKY ACTION BAR DI BAWAH (ALWAYS ACCESSIBLE) */}
                        <div className="sticky bottom-4 z-30 rounded-2xl border border-gray-200/90 bg-white/95 p-3.5 sm:p-4 shadow-xl backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                <span className={`inline-block h-2 w-2 rounded-full ${isObservationLocked ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`} />
                                <span>
                                    Calon Siswa: <strong className="text-gray-900">{trialClass.student_name}</strong>
                                    {' • '}
                                    Status: <strong className="text-indigo-700 capitalize">{data.status}</strong>
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href={backHref}
                                    className="rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                                >
                                    {isObservationLocked ? 'Kembali' : 'Batal / Kembali'}
                                </Link>

                                {isObservationLocked ? (
                                    <span className="rounded-xl bg-amber-100 text-amber-800 border border-amber-200 px-3.5 py-2 text-xs font-bold">
                                        🔒 Observasi Terkunci
                                    </span>
                                ) : (
                                    <PrimaryButton
                                        type="submit"
                                        disabled={processing}
                                        className="py-2.5 px-6 text-xs font-bold shadow-md bg-indigo-600 hover:bg-indigo-700 transition"
                                    >
                                        {processing
                                            ? 'Menyimpan...'
                                            : data.status === 'selesai'
                                                ? '💾 Simpan & Selesaikan Observasi'
                                                : data.status === 'terjadwal'
                                                    ? '💾 Simpan Draf Terjadwal'
                                                    : '💾 Simpan & Tandai Tidak Lanjut'}
                                    </PrimaryButton>
                                )}

                                {canAccessAdmissions &&
                                    (trialClass.status === 'completed' ||
                                        (trialClass.status as string) === 'selesai') && (
                                        <Link
                                            href={route('trial-classes.index', {
                                                search: trialClass.student_name,
                                                open_offer: trialClass.id,
                                            })}
                                            className="rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-purple-700 transition"
                                        >
                                            Buat Penawaran Biaya →
                                        </Link>
                                    )}
                            </div>
                        </div>
                    </form>

                    {(showSuccessModal || showCustomAspectModal) && (
                        <Suspense fallback={null}>
                            <TrialClassShowModals
                                trialClass={trialClass}
                                status={data.status}
                                showSuccessModal={showSuccessModal}
                                setShowSuccessModal={setShowSuccessModal}
                                showCustomAspectModal={showCustomAspectModal}
                                setShowCustomAspectModal={setShowCustomAspectModal}
                                dynamicAspects={dynamicAspects}
                            />
                        </Suspense>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

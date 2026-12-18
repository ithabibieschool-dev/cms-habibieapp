import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import { GradeLevel, Subject, TrialClassItem } from '@/types';
import { router, useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useState } from 'react';

interface TrialClassDiagnosticModalProps {
    show: boolean;
    onClose: () => void;
    trialClass: TrialClassItem | null;
    allSubjects: Subject[];
    allGradeLevels: GradeLevel[];
}

interface DiagnosticFormItem {
    subject_id: number;
    current_grade_level_id: number | '';
    recommended_grade_level_id: number | '';
    subject_topic_id: number | '';
    current_topic_level_id: number | '';
    recommended_topic_level_id: number | '';
    diagnostic_score: number | '';
    observer_notes: string;
}

export default function TrialClassDiagnosticModal({
    show,
    onClose,
    trialClass,
    allSubjects,
    allGradeLevels,
}: TrialClassDiagnosticModalProps) {
    if (!trialClass) return null;

    const [activeTab, setActiveTab] = useState<'diagnostic' | 'recommendations'>('diagnostic');
    const [selectingTeacherId, setSelectingTeacherId] = useState<number | null>(null);

    const { data, setData, post, processing, errors } = useForm<{
        diagnostics: DiagnosticFormItem[];
    }>({
        diagnostics: [],
    });

    useEffect(() => {
        if (trialClass) {
            if (trialClass.diagnostics && trialClass.diagnostics.length > 0) {
                setData({
                    diagnostics: trialClass.diagnostics.map((d) => ({
                        subject_id: d.subject_id,
                        current_grade_level_id: d.current_grade_level_id || trialClass.target_grade_level_id,
                        recommended_grade_level_id: d.recommended_grade_level_id,
                        subject_topic_id: d.subject_topic_id,
                        current_topic_level_id: d.current_topic_level_id,
                        recommended_topic_level_id: d.recommended_topic_level_id,
                        diagnostic_score: d.diagnostic_score ?? '',
                        observer_notes: d.observer_notes || '',
                    })),
                });
                if (trialClass.teacher_recommendations && trialClass.teacher_recommendations.length > 0) {
                    setActiveTab('recommendations');
                }
            } else {
                // Inisialisasi baris pertama default
                const defaultSubject = allSubjects[0];
                const defaultGradeId = trialClass.target_grade_level_id;
                const defaultTopic = defaultSubject?.topics?.find((t) => t.grade_level_id === defaultGradeId) || defaultSubject?.topics?.[0];
                const defaultLevels = defaultTopic?.levels || [];

                setData({
                    diagnostics: [
                        {
                            subject_id: defaultSubject?.id || 0,
                            current_grade_level_id: defaultGradeId,
                            recommended_grade_level_id: defaultGradeId,
                            subject_topic_id: defaultTopic?.id || '',
                            current_topic_level_id: defaultLevels[0]?.id || '',
                            recommended_topic_level_id: defaultLevels[1]?.id || defaultLevels[0]?.id || '',
                            diagnostic_score: 80,
                            observer_notes: '',
                        },
                    ],
                });
                setActiveTab('diagnostic');
            }
        }
    }, [trialClass, show]);

    const addDiagnosticRow = () => {
        const defaultSubject = allSubjects[0];
        const defaultGradeId = trialClass.target_grade_level_id;
        const defaultTopic = defaultSubject?.topics?.find((t) => t.grade_level_id === defaultGradeId) || defaultSubject?.topics?.[0];
        const defaultLevels = defaultTopic?.levels || [];

        setData('diagnostics', [
            ...data.diagnostics,
            {
                subject_id: defaultSubject?.id || 0,
                current_grade_level_id: defaultGradeId,
                recommended_grade_level_id: defaultGradeId,
                subject_topic_id: defaultTopic?.id || '',
                current_topic_level_id: defaultLevels[0]?.id || '',
                recommended_topic_level_id: defaultLevels[1]?.id || defaultLevels[0]?.id || '',
                diagnostic_score: 80,
                observer_notes: '',
            },
        ]);
    };

    const removeDiagnosticRow = (index: number) => {
        setData('diagnostics', data.diagnostics.filter((_, i) => i !== index));
    };

    const updateDiagnosticRow = (index: number, field: keyof DiagnosticFormItem, value: any) => {
        const updated = [...data.diagnostics];
        updated[index] = { ...updated[index], [field]: value };

        // Reset topik & level jika mapel atau tingkatan berubah
        if (field === 'subject_id' || field === 'recommended_grade_level_id') {
            const currentSubj = allSubjects.find((s) => s.id === updated[index].subject_id);
            const filteredTopic = currentSubj?.topics?.find(
                (t) => t.grade_level_id === updated[index].recommended_grade_level_id
            ) || currentSubj?.topics?.[0];

            updated[index].subject_topic_id = filteredTopic?.id || '';
            updated[index].current_topic_level_id = filteredTopic?.levels?.[0]?.id || '';
            updated[index].recommended_topic_level_id = filteredTopic?.levels?.[1]?.id || filteredTopic?.levels?.[0]?.id || '';
        }

        if (field === 'subject_topic_id') {
            const currentSubj = allSubjects.find((s) => s.id === updated[index].subject_id);
            const topic = currentSubj?.topics?.find((t) => t.id === value);
            updated[index].current_topic_level_id = topic?.levels?.[0]?.id || '';
            updated[index].recommended_topic_level_id = topic?.levels?.[1]?.id || topic?.levels?.[0]?.id || '';
        }

        setData('diagnostics', updated);
    };

    const handleSubmitDiagnostics: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('trial-classes.diagnostics.store', trialClass.id), {
            preserveScroll: true,
            onSuccess: () => {
                setActiveTab('recommendations');
            },
        });
    };

    const handleSelectTeacher = (employeeId: number, subjectId?: number | null) => {
        setSelectingTeacherId(employeeId);
        router.post(
            route('trial-classes.select-teacher', trialClass.id),
            {
                employee_id: employeeId,
                subject_id: subjectId,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setSelectingTeacherId(null);
                },
            }
        );
    };

    const recommendations = trialClass.teacher_recommendations || [];

    return (
        <Modal show={show} onClose={onClose} maxWidth="4xl">
            <div className="flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 pb-4 border-b border-gray-100 flex items-start justify-between bg-gradient-to-r from-emerald-50/50 via-teal-50/30 to-white">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl">📋</span>
                            <h3 className="text-lg font-bold text-gray-900">
                                Asesmen Diagnostik & Rekomendasi Guru
                            </h3>
                        </div>
                        <p className="mt-1 text-xs text-gray-600">
                            Pemetaan level penguasaan saat ini & tingkatan rekomendasi untuk{' '}
                            <strong className="text-emerald-800">{trialClass.student_name}</strong> ({trialClass.registration_number}) • Usia/Jenjang:{' '}
                            <span className="font-semibold">{trialClass.target_grade_level?.name || 'Tingkat -'}</span>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
                    >
                        ✕
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="px-6 border-b border-gray-200 flex gap-4 text-xs font-semibold bg-white">
                    <button
                        type="button"
                        onClick={() => setActiveTab('diagnostic')}
                        className={`py-3 border-b-2 transition ${
                            activeTab === 'diagnostic'
                                ? 'border-emerald-600 text-emerald-700'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        1. Hasil Asesmen & Observasi ({data.diagnostics.length} Mapel)
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('recommendations')}
                        className={`py-3 border-b-2 transition flex items-center gap-1.5 ${
                            activeTab === 'recommendations'
                                ? 'border-emerald-600 text-emerald-700'
                                : 'border-transparent text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        <span>2. Rekomendasi Multi-Guru Cerdas</span>
                        {recommendations.length > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                                {recommendations.length} Guru
                            </span>
                        )}
                    </button>
                </div>

                {/* Body Content */}
                <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm bg-gray-50/40">
                    {activeTab === 'diagnostic' && (
                        <form onSubmit={handleSubmitDiagnostics} className="space-y-5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-700">
                                    Daftar Mata Pelajaran & Level Penguasaan yang Diobservasi
                                </span>
                                <SecondaryButton type="button" onClick={addDiagnosticRow}>
                                    + Tambah Mapel
                                </SecondaryButton>
                            </div>

                            {data.diagnostics.map((row, index) => {
                                const currentSubj = allSubjects.find((s) => s.id === row.subject_id);
                                const availableTopics = currentSubj?.topics?.filter(
                                    (t) => !row.recommended_grade_level_id || t.grade_level_id === row.recommended_grade_level_id
                                ) || currentSubj?.topics || [];
                                const selectedTopic = currentSubj?.topics?.find((t) => t.id === row.subject_topic_id);
                                const availableLevels = selectedTopic?.levels || [];

                                return (
                                    <div
                                        key={index}
                                        className="p-4 bg-white rounded-xl border border-gray-200 shadow-2xs space-y-3 relative"
                                    >
                                        <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                                            <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                                                <span className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-[10px]">
                                                    {index + 1}
                                                </span>
                                                Observasi #{index + 1}
                                            </span>
                                            {data.diagnostics.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeDiagnosticRow(index)}
                                                    className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
                                                >
                                                    ✕ Hapus Baris
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {/* Mata Pelajaran */}
                                            <div>
                                                <InputLabel value="Mata Pelajaran" />
                                                <select
                                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                                    value={row.subject_id}
                                                    onChange={(e) => updateDiagnosticRow(index, 'subject_id', parseInt(e.target.value, 10))}
                                                    required
                                                >
                                                    {allSubjects.map((s) => (
                                                        <option key={s.id} value={s.id}>
                                                            {s.name} ({s.code})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Tingkatan Rekomendasi */}
                                            <div>
                                                <InputLabel value="Tingkatan Cocok Belajar" />
                                                <select
                                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                                    value={row.recommended_grade_level_id}
                                                    onChange={(e) => updateDiagnosticRow(index, 'recommended_grade_level_id', parseInt(e.target.value, 10))}
                                                    required
                                                >
                                                    {allGradeLevels.map((g) => (
                                                        <option key={g.id} value={g.id}>
                                                            {g.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Topik / Pembagian Materi */}
                                            <div>
                                                <InputLabel value="Pembagian Materi (Topik)" />
                                                <select
                                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                                    value={row.subject_topic_id}
                                                    onChange={(e) => updateDiagnosticRow(index, 'subject_topic_id', parseInt(e.target.value, 10))}
                                                    required
                                                >
                                                    <option value="">-- Pilih Materi Pokok --</option>
                                                    {availableTopics.map((top) => (
                                                        <option key={top.id} value={top.id}>
                                                            {top.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Level Penguasaan Saat Ini */}
                                            <div>
                                                <InputLabel value="Level Saat Ini (Kondisi Riil)" />
                                                <select
                                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-emerald-500 focus:ring-emerald-500"
                                                    value={row.current_topic_level_id}
                                                    onChange={(e) => updateDiagnosticRow(index, 'current_topic_level_id', parseInt(e.target.value, 10))}
                                                    required
                                                >
                                                    <option value="">-- Level Penguasaan Anak --</option>
                                                    {availableLevels.map((lvl) => (
                                                        <option key={lvl.id} value={lvl.id}>
                                                            {lvl.name} ({lvl.code})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Level Rekomendasi Diajarkan */}
                                            <div>
                                                <InputLabel value="Level Cocok Diajarkan (Target)" />
                                                <select
                                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-emerald-500 focus:ring-emerald-500 font-semibold text-emerald-900 bg-emerald-50/30"
                                                    value={row.recommended_topic_level_id}
                                                    onChange={(e) => updateDiagnosticRow(index, 'recommended_topic_level_id', parseInt(e.target.value, 10))}
                                                    required
                                                >
                                                    <option value="">-- Level Target Belajar --</option>
                                                    {availableLevels.map((lvl) => (
                                                        <option key={lvl.id} value={lvl.id}>
                                                            {lvl.name} ({lvl.code})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Skor Diagnostik */}
                                            <div>
                                                <InputLabel value="Skor Evaluasi (0 - 100)" />
                                                <TextInput
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    step="0.5"
                                                    className="mt-1 block w-full text-xs"
                                                    placeholder="Contoh: 82.5"
                                                    value={row.diagnostic_score}
                                                    onChange={(e) => updateDiagnosticRow(index, 'diagnostic_score', parseFloat(e.target.value) || '')}
                                                />
                                            </div>

                                            {/* Catatan Kualitatif Observer */}
                                            <div className="sm:col-span-2 lg:col-span-3">
                                                <InputLabel value="Catatan Kualitatif Guru Pengobservasi" />
                                                <TextInput
                                                    type="text"
                                                    className="mt-1 block w-full text-xs"
                                                    placeholder="Deskripsikan karakteristik belajar anak, hambatan, dan potensi khusus..."
                                                    value={row.observer_notes}
                                                    onChange={(e) => updateDiagnosticRow(index, 'observer_notes', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            <div className="flex justify-end pt-3">
                                <PrimaryButton disabled={processing}>
                                    {processing ? 'Menyimpan & Menghitung...' : '💾 Simpan Diagnostik & Hitung Rekomendasi Guru'}
                                </PrimaryButton>
                            </div>
                        </form>
                    )}

                    {activeTab === 'recommendations' && (
                        <div className="space-y-4">
                            <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200 text-xs text-emerald-950 flex items-center justify-between">
                                <div>
                                    <span className="font-bold">🎯 Algoritma Pencocokan Guru Berbasis Layer 2:</span>
                                    <p className="mt-0.5 text-emerald-800 text-[11px]">
                                        Dihitung berdasarkan penguasaan Mata Pelajaran, Tingkatan Kelas, Level Pembagian Materi, dan Gaya Pengajaran yang sesuai.
                                    </p>
                                </div>
                                <SecondaryButton type="button" onClick={() => setActiveTab('diagnostic')} className="shrink-0 text-xs">
                                    ✏️ Edit Diagnostik
                                </SecondaryButton>
                            </div>

                            {recommendations.length === 0 ? (
                                <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-dashed border-gray-300">
                                    <p className="text-sm font-semibold">Belum ada rekomendasi guru.</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Simpan formulir observasi diagnostik pada Tab 1 terlebih dahulu untuk menghasilkan rekomendasi guru.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                    {recommendations.map((rec) => {
                                        const teacher = rec.teacher;
                                        const isSelected = rec.is_selected || trialClass.assigned_teacher_id === rec.employee_id;

                                        return (
                                            <div
                                                key={rec.id}
                                                className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                                                    isSelected
                                                        ? 'border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20 shadow-xs'
                                                        : 'border-gray-200 bg-white hover:border-gray-300 shadow-2xs'
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <h4 className="font-bold text-gray-900 text-sm">
                                                                    {teacher?.name || `Guru #${rec.employee_id}`}
                                                                </h4>
                                                                {isSelected && (
                                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                                                                        ✓ Terpilih
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <span className="text-[11px] text-gray-500 font-mono">
                                                                NIP: {teacher?.nip || '-'}
                                                            </span>
                                                        </div>

                                                        {/* Match Score Badge */}
                                                        <div className="text-right">
                                                            <span
                                                                className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${
                                                                    rec.match_score >= 90
                                                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                                                        : rec.match_score >= 60
                                                                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                                                                        : 'bg-amber-100 text-amber-800 border-amber-300'
                                                                }`}
                                                            >
                                                                {rec.match_score}% Match
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Gaya Ajar & Spesialisasi Guru */}
                                                    {teacher?.teaching_styles && teacher.teaching_styles.length > 0 && (
                                                        <div className="mt-2.5 flex flex-wrap gap-1">
                                                            {teacher.teaching_styles.map((style, sIdx) => (
                                                                <span
                                                                    key={sIdx}
                                                                    className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-50 text-indigo-700 font-medium"
                                                                >
                                                                    {style}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Alasan Kecocokan */}
                                                    {rec.match_reasons && rec.match_reasons.length > 0 && (
                                                        <div className="mt-2.5 space-y-1">
                                                            {rec.match_reasons.map((r, rIdx) => (
                                                                <p key={rIdx} className="text-[11px] text-gray-600 flex items-center gap-1.5">
                                                                    <span className="text-emerald-500">✓</span> {r}
                                                                </p>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Action Button */}
                                                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                                                    <span className="text-[11px] text-gray-400">
                                                        Kapasitas Max: {teacher?.max_student_capacity || 15} murid
                                                    </span>

                                                    {isSelected ? (
                                                        <span className="text-xs font-bold text-emerald-700">
                                                            Guru Utama Siswa
                                                        </span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            disabled={selectingTeacherId === rec.employee_id}
                                                            onClick={() => handleSelectTeacher(rec.employee_id, rec.subject_id)}
                                                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50"
                                                        >
                                                            {selectingTeacherId === rec.employee_id ? 'Menetapkan...' : '🎯 Tetapkan Guru Ini'}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="p-4 px-6 border-t border-gray-100 flex items-center justify-between bg-white">
                    <span className="text-xs text-gray-500">
                        Status Trial: <span className="font-semibold uppercase text-gray-800">{trialClass.status}</span>
                    </span>
                    <SecondaryButton type="button" onClick={onClose}>
                        Tutup
                    </SecondaryButton>
                </div>
            </div>
        </Modal>
    );
}


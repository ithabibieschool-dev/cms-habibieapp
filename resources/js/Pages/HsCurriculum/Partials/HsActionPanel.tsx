import PrimaryButton from '@/Components/PrimaryButton';
import { router } from '@inertiajs/react';
import React, { useEffect, useMemo, useState } from 'react';
import { AssignmentItem } from './CurriculumAssignmentBuilder';

export interface TopicModuleItem {
    id: number;
    subject_topic_id: number;
    name: string;
    code?: string | null;
    description?: string | null;
    order: number;
}

export interface StudentAssignedTopic {
    id: number;
    name: string;
    code?: string | null;
    grade_level_name?: string | null;
    modules?: TopicModuleItem[];
}

export interface StudentActionModuleItem {
    id?: number;
    subject_topic_id: number;
    subject_topic_module_id: number;
    status?: string;
    notes?: string | null;
}

export interface StudentAssignmentWithAction extends AssignmentItem {
    id: number;
    topics?: StudentAssignedTopic[];
    action_modules?: StudentActionModuleItem[];
}

interface Props {
    studentId: number;
    studentName: string;
    academicYearId: number;
    assignments: StudentAssignmentWithAction[];
    onGoToCurriculum: () => void;
    onBeforeSave?: () => void;
}

type SelectionMap = Record<number, Record<number, number[]>>;

export default function HsActionPanel({
    studentId,
    studentName,
    academicYearId,
    assignments,
    onGoToCurriculum,
    onBeforeSave,
}: Props) {
    const [selectedMap, setSelectedMap] = useState<SelectionMap>({});
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const nextMap: SelectionMap = {};
        assignments.forEach((assignment) => {
            if (!assignment.id) return;
            const topicMap: Record<number, number[]> = {};
            (assignment.topics || []).forEach((t) => {
                topicMap[t.id] = [];
            });
            (assignment.action_modules || []).forEach((am) => {
                if (!topicMap[am.subject_topic_id]) {
                    topicMap[am.subject_topic_id] = [];
                }
                if (!topicMap[am.subject_topic_id].includes(am.subject_topic_module_id)) {
                    topicMap[am.subject_topic_id].push(am.subject_topic_module_id);
                }
            });
            nextMap[assignment.id] = topicMap;
        });
        setSelectedMap(nextMap);
    }, [studentId, assignments]);

    const totalSelectedModules = useMemo(() => {
        let count = 0;
        Object.values(selectedMap).forEach((topicMap) => {
            Object.values(topicMap).forEach((ids) => {
                count += ids.length;
            });
        });
        return count;
    }, [selectedMap]);

    const toggleModule = (assignmentId: number, topicId: number, moduleId: number) => {
        setSelectedMap((prev) => {
            const assignTopics = prev[assignmentId] || {};
            const currentIds = assignTopics[topicId] || [];
            const exists = currentIds.includes(moduleId);
            return {
                ...prev,
                [assignmentId]: {
                    ...assignTopics,
                    [topicId]: exists
                        ? currentIds.filter((id) => id !== moduleId)
                        : [...currentIds, moduleId],
                },
            };
        });
    };

    const setTopicModules = (assignmentId: number, topicId: number, moduleIds: number[]) => {
        setSelectedMap((prev) => ({
            ...prev,
            [assignmentId]: {
                ...(prev[assignmentId] || {}),
                [topicId]: moduleIds,
            },
        }));
    };

    const handleSaveAction = () => {
        if (!academicYearId) return;
        setIsSaving(true);
        onBeforeSave?.();

        const actionsPayload = assignments
            .filter((a) => Boolean(a.id))
            .map((a) => {
                const topicMap = selectedMap[a.id] || {};
                const modules: Array<{ subject_topic_id: number; subject_topic_module_id: number }> = [];

                Object.entries(topicMap).forEach(([topicIdStr, modIds]) => {
                    const topicId = Number(topicIdStr);
                    modIds.forEach((modId) => {
                        modules.push({
                            subject_topic_id: topicId,
                            subject_topic_module_id: modId,
                        });
                    });
                });

                return {
                    hs_curriculum_assignment_id: a.id,
                    modules,
                };
            });

        router.put(
            route('hs-curriculum.students.action.sync', studentId),
            {
                academic_year_id: academicYearId,
                actions: actionsPayload,
            },
            {
                preserveScroll: true,
                onFinish: () => setIsSaving(false),
            }
        );
    };

    if (assignments.length === 0) {
        return (
            <div className="p-6 sm:p-8 text-center space-y-3">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-light text-brand-primary flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                </div>
                <h4 className="text-sm font-bold text-ink-main">
                    HS Curriculum Belum Diatur
                </h4>
                <p className="text-xs text-ink-muted max-w-md mx-auto">
                    Untuk mengatur modul di <strong>HS Action</strong>, tentukan terlebih dahulu mata pelajaran dan topik materi untuk <strong>{studentName}</strong> pada tab <strong>HS Curriculum</strong>.
                </p>
                <div>
                    <button
                        type="button"
                        onClick={onGoToCurriculum}
                        className="w-full sm:w-auto justify-center inline-flex items-center px-4 py-2.5 min-h-[44px] sm:min-h-[38px] rounded-xl bg-brand-primary text-white text-xs font-semibold hover:bg-brand-dark transition"
                    >
                        Atur HS Curriculum Sekarang
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-5 space-y-5">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-amber-950">
                        Pemilihan Modul Belajar Spesifik ({studentName})
                    </h4>
                    <p className="text-[11px] text-amber-900/80">
                        Pilih modul yang akan dikerjakan siswa ini di setiap topik HS Curriculum-nya (modul dapat berbeda antar siswa meskipun di kelas &amp; mapel yang sama).
                    </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white border border-amber-200 text-[11px] font-bold text-amber-900">
                    {totalSelectedModules} Modul Dipilih
                </span>
            </div>

            <div className="space-y-4">
                {assignments.map((assignment) => {
                    const topics = assignment.topics || [];
                    const assignTopicMap = selectedMap[assignment.id] || {};

                    return (
                        <div
                            key={assignment.id}
                            className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                        >
                            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                                        <span>{assignment.curriculum_name || 'Kurikulum'}</span>
                                        {assignment.curriculum_category_name && (
                                            <>
                                                <span>›</span>
                                                <span>{assignment.curriculum_category_name}</span>
                                            </>
                                        )}
                                        {assignment.subject_category_name && (
                                            <>
                                                <span>›</span>
                                                <span>{assignment.subject_category_name}</span>
                                            </>
                                        )}
                                    </div>
                                    <h5 className="text-sm font-bold text-ink-main">
                                        {assignment.subject_name}{' '}
                                        {assignment.subject_code ? (
                                            <span className="text-xs font-normal text-ink-muted">
                                                ({assignment.subject_code})
                                            </span>
                                        ) : null}
                                    </h5>
                                </div>
                                <span className="text-[11px] font-semibold text-slate-500">
                                    {topics.length} Topik
                                </span>
                            </div>

                            {topics.length === 0 ? (
                                <div className="p-4 text-xs text-slate-500 italic">
                                    Belum ada topik materi yang dipilih pada HS Curriculum untuk mata pelajaran ini.
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {topics.map((topic) => {
                                        const modules = topic.modules || [];
                                        const selectedIds = assignTopicMap[topic.id] || [];

                                        return (
                                            <div key={topic.id} className="p-4 space-y-2.5">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <span className="text-xs font-bold text-slate-800">
                                                            {topic.name}
                                                        </span>
                                                        {topic.grade_level_name && (
                                                            <span className="ml-2 text-[10px] text-slate-500">
                                                                ({topic.grade_level_name})
                                                            </span>
                                                        )}
                                                    </div>

                                                    {modules.length > 0 && (
                                                        <div className="flex items-center gap-2 text-[11px]">
                                                            <span className="font-semibold text-slate-500">
                                                                {selectedIds.length}/{modules.length} modul
                                                            </span>
                                                            <span className="text-slate-300">|</span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setTopicModules(
                                                                        assignment.id,
                                                                        topic.id,
                                                                        modules.map((m) => m.id)
                                                                    )
                                                                }
                                                                className="text-brand-primary hover:underline font-semibold"
                                                            >
                                                                Pilih Semua
                                                            </button>
                                                            <span className="text-slate-300">|</span>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setTopicModules(assignment.id, topic.id, [])
                                                                }
                                                                className="text-slate-500 hover:underline"
                                                            >
                                                                Kosongkan
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>

                                                {modules.length === 0 ? (
                                                    <p className="text-[11px] text-slate-400 italic">
                                                        Belum ada modul terdaftar pada topik ini (tambahkan modul di menu Kurikulum → Struktur Akademik).
                                                    </p>
                                                ) : (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {modules.map((mod) => {
                                                            const checked = selectedIds.includes(mod.id);
                                                            return (
                                                                <label
                                                                    key={mod.id}
                                                                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                                                                        checked
                                                                            ? 'border-brand-primary bg-sky-50/70 text-slate-900'
                                                                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                                                                    }`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        onChange={() =>
                                                                            toggleModule(
                                                                                assignment.id,
                                                                                topic.id,
                                                                                mod.id
                                                                            )
                                                                        }
                                                                        className="mt-0.5 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                                                                    />
                                                                    <div className="min-w-0">
                                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                                            <span className="font-semibold">
                                                                                Modul #{mod.order} • {mod.name}
                                                                            </span>
                                                                            {mod.code && (
                                                                                <span className="text-[10px] font-mono text-slate-400">
                                                                                    {mod.code}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        {mod.description && (
                                                                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                                                                                {mod.description}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="pt-3 border-t border-line-subtle flex items-center justify-end">
                <PrimaryButton
                    type="button"
                    onClick={handleSaveAction}
                    disabled={isSaving}
                    className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-[38px]"
                >
                    {isSaving ? 'Menyimpan...' : 'Simpan HS Action'}
                </PrimaryButton>
            </div>
        </div>
    );
}

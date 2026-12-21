import React, { useMemo } from 'react';
import { CurriculumCatalog } from './CurriculumAssignmentBuilder';
import { StudentAssignmentWithAction } from './HsActionPanel';

interface Props {
    studentName: string;
    className?: string | null;
    assignments: StudentAssignmentWithAction[];
    catalog: CurriculumCatalog;
    hasUnsavedChanges?: boolean;
    onGoToCurriculum: () => void;
    onGoToAction: () => void;
}

export default function HsCurriculumPreviewPanel({
    studentName,
    className,
    assignments,
    catalog,
    hasUnsavedChanges = false,
    onGoToCurriculum,
    onGoToAction,
}: Props) {
    const grouped = useMemo(() => {
        const map = new Map<
            string,
            {
                key: string;
                curriculumName: string;
                categoryName: string;
                categoryOrder: number;
                items: StudentAssignmentWithAction[];
            }
        >();

        assignments.forEach((item) => {
            const catId = item.curriculum_category_id ?? null;
            const key = `${item.curriculum_id}::${catId ?? 'none'}`;
            const catObj = catId
                ? catalog.curriculumCategories.find((cc) => cc.id === catId)
                : undefined;
            const currObj = catalog.curriculums.find((c) => c.id === item.curriculum_id);

            if (!map.has(key)) {
                map.set(key, {
                    key,
                    curriculumName: item.curriculum_name || currObj?.name || 'Kurikulum',
                    categoryName:
                        item.curriculum_category_name ||
                        catObj?.name ||
                        'Umum / Tanpa Kategori Kurikulum',
                    categoryOrder: catObj?.order ?? 9999,
                    items: [],
                });
            }
            map.get(key)!.items.push(item);
        });

        return Array.from(map.values()).sort((a, b) => {
            if (a.categoryOrder !== b.categoryOrder) {
                return a.categoryOrder - b.categoryOrder;
            }
            return a.categoryName.localeCompare(b.categoryName);
        });
    }, [assignments, catalog.curriculumCategories, catalog.curriculums]);

    const summary = useMemo(() => {
        const totalSubjects = assignments.length;
        let totalTopics = 0;
        let totalModules = 0;

        assignments.forEach((a) => {
            totalTopics += (a.topics?.length ?? a.topic_ids.length);
            totalModules += (a.action_modules?.length ?? 0);
        });

        return {
            totalCategories: grouped.length,
            totalSubjects,
            totalTopics,
            totalModules,
        };
    }, [assignments, grouped.length]);

    if (assignments.length === 0) {
        return (
            <div className="p-6 sm:p-8 text-center space-y-3">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-brand-light text-brand-primary flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                </div>
                <h4 className="text-sm font-bold text-ink-main">
                    Belum Ada Data Preview untuk {studentName}
                </h4>
                <p className="text-xs text-ink-muted max-w-md mx-auto">
                    Atur terlebih dahulu pemetaan mata pelajaran dan topik pada tab <strong>HS Curriculum</strong>, lalu pilih modul belajar pada tab <strong>HS Action</strong>.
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
            {hasUnsavedChanges && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 flex flex-wrap items-center justify-between gap-2">
                    <span>
                        Preview menampilkan data yang sudah tersimpan. Terdapat perubahan di tab <strong>HS Curriculum</strong> yang belum disimpan.
                    </span>
                    <button
                        type="button"
                        onClick={onGoToCurriculum}
                        className="font-bold text-amber-900 underline"
                    >
                        Kembali &amp; Simpan
                    </button>
                </div>
            )}

            {/* Ringkasan Eksekutif */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                <div className="rounded-xl border border-line-subtle bg-slate-50/70 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        Kategori Kurikulum
                    </div>
                    <div className="text-lg font-extrabold text-ink-main mt-0.5">
                        {summary.totalCategories}
                    </div>
                </div>
                <div className="rounded-xl border border-line-subtle bg-slate-50/70 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        Mata Pelajaran
                    </div>
                    <div className="text-lg font-extrabold text-brand-primary mt-0.5">
                        {summary.totalSubjects}
                    </div>
                </div>
                <div className="rounded-xl border border-line-subtle bg-slate-50/70 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        Topik Materi
                    </div>
                    <div className="text-lg font-extrabold text-ink-main mt-0.5">
                        {summary.totalTopics}
                    </div>
                </div>
                <div className="rounded-xl border border-line-subtle bg-emerald-50/60 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        Modul HS Action
                    </div>
                    <div className="text-lg font-extrabold text-emerald-800 mt-0.5">
                        {summary.totalModules}
                    </div>
                </div>
            </div>

            {/* Detail Preview Dikelompokkan per Kategori Kurikulum */}
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h4 className="text-sm font-bold text-ink-main">
                            Preview Rencana Belajar &amp; Aksi &mdash; {studentName}
                        </h4>
                        {className && (
                            <p className="text-[11px] text-ink-muted">
                                Kelas {className} &bull; Gabungan HS Curriculum &amp; HS Action
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onGoToCurriculum}
                            className="px-2.5 py-1.5 rounded-lg border border-line-subtle bg-white text-[11px] font-semibold text-ink-main hover:bg-slate-50 transition"
                        >
                            Edit Curriculum
                        </button>
                        <button
                            type="button"
                            onClick={onGoToAction}
                            className="px-2.5 py-1.5 rounded-lg border border-brand-sky bg-brand-light text-[11px] font-semibold text-brand-primary hover:bg-brand-sky/50 transition"
                        >
                            Edit Action
                        </button>
                    </div>
                </div>

                {grouped.map((group) => {
                    const groupTopics = group.items.reduce(
                        (sum, it) => sum + (it.topics?.length ?? it.topic_ids.length),
                        0
                    );
                    const groupModules = group.items.reduce(
                        (sum, it) => sum + (it.action_modules?.length ?? 0),
                        0
                    );

                    return (
                        <div
                            key={group.key}
                            className="rounded-2xl border border-line-subtle bg-white overflow-hidden shadow-2xs"
                        >
                            <div className="px-4 py-3 bg-brand-light/60 border-b border-brand-sky/70 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-md bg-white border border-brand-sky text-[10px] font-bold text-brand-primary">
                                        {group.curriculumName}
                                    </span>
                                    <h5 className="text-xs sm:text-sm font-bold text-ink-main">
                                        {group.categoryName}
                                    </h5>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full bg-white border border-line-subtle text-[10px] font-bold text-ink-muted">
                                    {group.items.length} Mapel &bull; {groupTopics} Topik &bull; {groupModules} Modul
                                </span>
                            </div>

                            <div className="divide-y divide-line-subtle">
                                {group.items.map((item) => {
                                    const topics = item.topics || [];
                                    const actionModules = item.action_modules || [];

                                    return (
                                        <div key={item.subject_id} className="p-3.5 sm:p-4 space-y-3">
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <div className="space-y-0.5">
                                                    {item.subject_category_name && (
                                                        <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-ink-muted">
                                                            {item.subject_category_name}
                                                        </span>
                                                    )}
                                                    <h6 className="text-sm font-bold text-ink-main">
                                                        {item.subject_name}{' '}
                                                        {item.subject_code ? (
                                                            <span className="text-xs font-normal text-ink-muted">
                                                                ({item.subject_code})
                                                            </span>
                                                        ) : null}
                                                    </h6>
                                                    {item.notes && (
                                                        <p className="text-[11px] text-ink-muted italic">
                                                            Catatan: {item.notes}
                                                        </p>
                                                    )}
                                                </div>
                                                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-ink-muted">
                                                    {topics.length} Topik &bull; {actionModules.length} Modul
                                                </span>
                                            </div>

                                            {topics.length === 0 ? (
                                                <p className="text-xs text-ink-muted italic">
                                                    Belum ada topik materi yang dipilih untuk mata pelajaran ini.
                                                </p>
                                            ) : (
                                                <div className="space-y-2">
                                                    {topics.map((topic, idx) => {
                                                        const selectedModIds = new Set(
                                                            actionModules
                                                                .filter((am) => am.subject_topic_id === topic.id)
                                                                .map((am) => am.subject_topic_module_id)
                                                        );
                                                        const selectedModules = (topic.modules || []).filter((m) =>
                                                            selectedModIds.has(m.id)
                                                        );

                                                        return (
                                                            <div
                                                                key={topic.id}
                                                                className="rounded-xl border border-line-subtle bg-slate-50/70 p-3 space-y-2"
                                                            >
                                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                                    <div className="text-xs font-bold text-ink-main">
                                                                        {idx + 1}. {topic.name}
                                                                        {topic.grade_level_name && (
                                                                            <span className="ml-1.5 text-[10px] font-normal text-ink-muted">
                                                                                ({topic.grade_level_name})
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <span
                                                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                                            selectedModules.length > 0
                                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                                : 'bg-amber-100 text-amber-800'
                                                                        }`}
                                                                    >
                                                                        {selectedModules.length > 0
                                                                            ? `${selectedModules.length} Modul Action`
                                                                            : 'Belum ada modul dipilih'}
                                                                    </span>
                                                                </div>

                                                                {selectedModules.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1.5">
                                                                        {selectedModules.map((mod) => (
                                                                            <span
                                                                                key={mod.id}
                                                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-[11px] font-medium text-emerald-900"
                                                                            >
                                                                                <span className="font-bold text-emerald-700">
                                                                                    #{mod.order}
                                                                                </span>
                                                                                <span>{mod.name}</span>
                                                                            </span>
                                                                        ))}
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
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

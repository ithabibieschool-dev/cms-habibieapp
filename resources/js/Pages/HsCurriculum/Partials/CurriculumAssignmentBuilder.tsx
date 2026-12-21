import SecondaryButton from '@/Components/SecondaryButton';
import React, { useMemo, useState } from 'react';

export interface TopicOption {
    id: number;
    subject_id: number;
    grade_level_id: number | null;
    grade_level_name?: string | null;
    name: string;
    code?: string | null;
    order: number;
}

export interface SubjectOption {
    id: number;
    curriculum_id: number | null;
    subject_category_id: number | null;
    school_branch_id: number | null;
    name: string;
    code?: string | null;
    topics: TopicOption[];
}

export interface SubjectCategoryOption {
    id: number;
    curriculum_category_id: number | null;
    school_branch_id: number | null;
    grade_level_id: number | null;
    name: string;
    code?: string | null;
    order: number;
}

export interface CurriculumCategoryOption {
    id: number;
    curriculum_id: number;
    name: string;
    code?: string | null;
    order: number;
}

export interface CurriculumOption {
    id: number;
    name: string;
    code?: string | null;
}

export interface AssignmentItem {
    id?: number;
    curriculum_id: number;
    curriculum_name?: string | null;
    curriculum_category_id: number | null;
    curriculum_category_name?: string | null;
    subject_category_id: number | null;
    subject_category_name?: string | null;
    subject_id: number;
    subject_name?: string | null;
    subject_code?: string | null;
    notes?: string | null;
    topic_ids: number[];
}

export interface CurriculumCatalog {
    curriculums: CurriculumOption[];
    curriculumCategories: CurriculumCategoryOption[];
    subjectCategories: SubjectCategoryOption[];
    subjects: SubjectOption[];
}

interface Props {
    catalog: CurriculumCatalog;
    assignments: AssignmentItem[];
    onChange: React.Dispatch<React.SetStateAction<AssignmentItem[]>>;
    emptyText: string;
    listTitle: string;
}

export default function CurriculumAssignmentBuilder({
    catalog,
    assignments,
    onChange,
    emptyText,
    listTitle,
}: Props) {
    const [expandedSubjectId, setExpandedSubjectId] = useState<number | null>(null);

    const [pickCurriculumId, setPickCurriculumId] = useState<number | ''>('');
    const [pickCurrCatId, setPickCurrCatId] = useState<number | ''>('');
    const [pickSubCatId, setPickSubCatId] = useState<number | ''>('');
    const [pickSubjectId, setPickSubjectId] = useState<number | ''>('');
    const [pickTopicIds, setPickTopicIds] = useState<number[]>([]);
    const [pickNotes, setPickNotes] = useState('');

    const filteredCurrCategories = useMemo(() => {
        if (!pickCurriculumId) return [];
        return catalog.curriculumCategories.filter(
            (cc) => cc.curriculum_id === Number(pickCurriculumId)
        );
    }, [catalog.curriculumCategories, pickCurriculumId]);

    const filteredSubjectCategories = useMemo(() => {
        if (!pickCurrCatId) return [];
        return catalog.subjectCategories.filter(
            (sc) => sc.curriculum_category_id === Number(pickCurrCatId)
        );
    }, [catalog.subjectCategories, pickCurrCatId]);

    const filteredSubjects = useMemo(() => {
        if (pickSubCatId) {
            return catalog.subjects.filter(
                (s) => s.subject_category_id === Number(pickSubCatId)
            );
        }
        if (pickCurriculumId && filteredCurrCategories.length === 0) {
            return catalog.subjects.filter(
                (s) => s.curriculum_id === Number(pickCurriculumId)
            );
        }
        return [];
    }, [catalog.subjects, pickSubCatId, pickCurriculumId, filteredCurrCategories.length]);

    const selectedSubjectObj = useMemo(
        () => catalog.subjects.find((s) => s.id === Number(pickSubjectId)) ?? null,
        [catalog.subjects, pickSubjectId]
    );

    const assignedSubjectIds = useMemo(
        () => new Set(assignments.map((a) => a.subject_id)),
        [assignments]
    );

    const handleCurriculumChange = (val: string) => {
        setPickCurriculumId(val ? Number(val) : '');
        setPickCurrCatId('');
        setPickSubCatId('');
        setPickSubjectId('');
        setPickTopicIds([]);
    };

    const handleCurrCatChange = (val: string) => {
        setPickCurrCatId(val ? Number(val) : '');
        setPickSubCatId('');
        setPickSubjectId('');
        setPickTopicIds([]);
    };

    const handleSubCatChange = (val: string) => {
        setPickSubCatId(val ? Number(val) : '');
        setPickSubjectId('');
        setPickTopicIds([]);
    };

    const handleSubjectChange = (val: string) => {
        setPickSubjectId(val ? Number(val) : '');
        setPickTopicIds([]);
    };

    const togglePickTopic = (topicId: number) => {
        setPickTopicIds((prev) =>
            prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
        );
    };

    const handleAddAssignment = () => {
        if (!pickCurriculumId || !pickSubjectId) return;
        const subjectId = Number(pickSubjectId);
        if (assignedSubjectIds.has(subjectId)) return;

        const curr = catalog.curriculums.find((c) => c.id === Number(pickCurriculumId));
        const currCat = catalog.curriculumCategories.find((cc) => cc.id === Number(pickCurrCatId));
        const subCat = catalog.subjectCategories.find((sc) => sc.id === Number(pickSubCatId));
        const subj = catalog.subjects.find((s) => s.id === subjectId);

        onChange((prev) => [
            ...prev,
            {
                curriculum_id: Number(pickCurriculumId),
                curriculum_name: curr?.name ?? null,
                curriculum_category_id: pickCurrCatId ? Number(pickCurrCatId) : null,
                curriculum_category_name: currCat?.name ?? null,
                subject_category_id: pickSubCatId ? Number(pickSubCatId) : null,
                subject_category_name: subCat?.name ?? null,
                subject_id: subjectId,
                subject_name: subj?.name ?? null,
                subject_code: subj?.code ?? null,
                notes: pickNotes.trim() || null,
                topic_ids: [...pickTopicIds],
            },
        ]);

        setPickSubjectId('');
        setPickTopicIds([]);
        setPickNotes('');
        setExpandedSubjectId(subjectId);
    };

    const handleToggleDraftTopic = (subjectId: number, topicId: number) => {
        onChange((prev) =>
            prev.map((item) => {
                if (item.subject_id !== subjectId) return item;
                const exists = item.topic_ids.includes(topicId);
                return {
                    ...item,
                    topic_ids: exists
                        ? item.topic_ids.filter((id) => id !== topicId)
                        : [...item.topic_ids, topicId],
                };
            })
        );
    };

    const handleRemoveAssignment = (subjectId: number) => {
        onChange((prev) => prev.filter((item) => item.subject_id !== subjectId));
    };

    const groupedAssignments = useMemo(() => {
        const groupsMap = new Map<
            string,
            {
                key: string;
                curriculumName: string;
                categoryName: string;
                categoryOrder: number;
                items: AssignmentItem[];
            }
        >();

        assignments.forEach((item) => {
            const catId = item.curriculum_category_id ?? null;
            const key = `${item.curriculum_id}::${catId ?? 'none'}`;
            const catObj = catId
                ? catalog.curriculumCategories.find((cc) => cc.id === catId)
                : undefined;
            const currObj = catalog.curriculums.find((c) => c.id === item.curriculum_id);

            if (!groupsMap.has(key)) {
                groupsMap.set(key, {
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
            groupsMap.get(key)!.items.push(item);
        });

        return Array.from(groupsMap.values()).sort((a, b) => {
            if (a.categoryOrder !== b.categoryOrder) {
                return a.categoryOrder - b.categoryOrder;
            }
            return a.categoryName.localeCompare(b.categoryName);
        });
    }, [assignments, catalog.curriculumCategories, catalog.curriculums]);

    return (
        <div className="space-y-5">
            {/* Form Cascade Pemilihan Kurikulum -> Topik */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    + Tambah Pemetaan Mata Pelajaran &amp; Topik Materi
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            1. Kurikulum
                        </label>
                        <select
                            value={pickCurriculumId}
                            onChange={(e) => handleCurriculumChange(e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] focus:border-brand-primary focus:ring-brand-primary"
                        >
                            <option value="">-- Pilih Kurikulum --</option>
                            {catalog.curriculums.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            2. Kategori Kurikulum
                        </label>
                        <select
                            value={pickCurrCatId}
                            onChange={(e) => handleCurrCatChange(e.target.value)}
                            disabled={!pickCurriculumId || filteredCurrCategories.length === 0}
                            className="w-full rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] focus:border-brand-primary focus:ring-brand-primary disabled:bg-slate-100"
                        >
                            <option value="">
                                {!pickCurriculumId
                                    ? '-- Pilih Kurikulum dulu --'
                                    : filteredCurrCategories.length === 0
                                    ? '(Tidak ada kategori kurikulum)'
                                    : '-- Pilih Kategori Kurikulum --'}
                            </option>
                            {filteredCurrCategories.map((cc) => (
                                <option key={cc.id} value={cc.id}>
                                    {cc.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            3. Kategori Mata Pelajaran
                        </label>
                        <select
                            value={pickSubCatId}
                            onChange={(e) => handleSubCatChange(e.target.value)}
                            disabled={!pickCurrCatId}
                            className="w-full rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] focus:border-brand-primary focus:ring-brand-primary disabled:bg-slate-100"
                        >
                            <option value="">
                                {!pickCurrCatId
                                    ? '-- Pilih Kategori Kurikulum dulu --'
                                    : '-- Pilih Kategori Mapel --'}
                            </option>
                            {filteredSubjectCategories.map((sc) => (
                                <option key={sc.id} value={sc.id}>
                                    {sc.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            4. Mata Pelajaran
                        </label>
                        <select
                            value={pickSubjectId}
                            onChange={(e) => handleSubjectChange(e.target.value)}
                            disabled={filteredSubjects.length === 0}
                            className="w-full rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] focus:border-brand-primary focus:ring-brand-primary disabled:bg-slate-100"
                        >
                            <option value="">-- Pilih Mata Pelajaran --</option>
                            {filteredSubjects.map((s) => {
                                const alreadyAdded = assignedSubjectIds.has(s.id);
                                return (
                                    <option key={s.id} value={s.id} disabled={alreadyAdded}>
                                        {s.name} {s.code ? `(${s.code})` : ''}{' '}
                                        {alreadyAdded ? '✓ Sudah dipilih' : ''}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                </div>

                {selectedSubjectObj && (
                    <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-700">
                                5. Pilih Topik Materi ({selectedSubjectObj.name}) — {pickTopicIds.length} dipilih
                            </span>
                            {selectedSubjectObj.topics.length > 0 && (
                                <div className="flex items-center gap-2 text-[11px]">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setPickTopicIds(selectedSubjectObj.topics.map((t) => t.id))
                                        }
                                        className="text-brand-primary hover:underline font-semibold"
                                    >
                                        Pilih Semua
                                    </button>
                                    <span className="text-slate-300">|</span>
                                    <button
                                        type="button"
                                        onClick={() => setPickTopicIds([])}
                                        className="text-slate-500 hover:underline"
                                    >
                                        Kosongkan
                                    </button>
                                </div>
                            )}
                        </div>

                        {selectedSubjectObj.topics.length === 0 ? (
                            <p className="text-xs text-slate-500 italic">
                                Belum ada topik materi terdaftar untuk mata pelajaran ini. Anda tetap bisa menambahkan mata pelajaran ini terlebih dahulu.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                                {selectedSubjectObj.topics.map((topic) => {
                                    const checked = pickTopicIds.includes(topic.id);
                                    return (
                                        <label
                                            key={topic.id}
                                            className={`flex items-start gap-2 p-2 rounded-lg border text-xs cursor-pointer transition ${
                                                checked
                                                    ? 'border-brand-primary bg-sky-50/60 text-slate-900'
                                                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => togglePickTopic(topic.id)}
                                                className="mt-0.5 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                                            />
                                            <div className="min-w-0">
                                                <span className="font-medium block">{topic.name}</span>
                                                {topic.grade_level_name && (
                                                    <span className="text-[10px] text-slate-500">
                                                        {topic.grade_level_name}
                                                    </span>
                                                )}
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        )}

                        <div>
                            <input
                                type="text"
                                value={pickNotes}
                                onChange={(e) => setPickNotes(e.target.value)}
                                placeholder="Catatan khusus mapel ini (opsional)..."
                                className="w-full rounded-xl border-slate-300 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] focus:border-brand-primary focus:ring-brand-primary"
                            />
                        </div>
                    </div>
                )}

                <div className="flex justify-end">
                    <SecondaryButton
                        type="button"
                        onClick={handleAddAssignment}
                        disabled={!pickCurriculumId || !pickSubjectId}
                        className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-[38px]"
                    >
                        + Tambahkan ke Daftar Pemetaan
                    </SecondaryButton>
                </div>
            </div>

            {/* Daftar Pemetaan Dikelompokkan per Kategori Kurikulum */}
            <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-ink-main">
                        {listTitle} ({assignments.length} Mapel)
                    </h4>
                    {groupedAssignments.length > 0 && (
                        <span className="text-[11px] font-medium text-ink-muted">
                            {groupedAssignments.length} Kategori Kurikulum
                        </span>
                    )}
                </div>

                {assignments.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-ink-muted">
                        {emptyText}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {groupedAssignments.map((group) => {
                            const groupTopicCount = group.items.reduce(
                                (sum, it) => sum + it.topic_ids.length,
                                0
                            );

                            return (
                                <div
                                    key={group.key}
                                    className="rounded-2xl border border-line-subtle bg-white overflow-hidden shadow-2xs"
                                >
                                    {/* Header Kelompok Kategori Kurikulum */}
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
                                            {group.items.length} Mapel &bull; {groupTopicCount} Topik
                                        </span>
                                    </div>

                                    {/* Daftar Mata Pelajaran dalam Kategori Kurikulum ini */}
                                    <div className="divide-y divide-line-subtle">
                                        {group.items.map((item) => {
                                            const subjectObj = catalog.subjects.find(
                                                (s) => s.id === item.subject_id
                                            );
                                            const availableTopics = subjectObj?.topics ?? [];
                                            const isExpanded = expandedSubjectId === item.subject_id;

                                            return (
                                                <div key={item.subject_id} className="p-3.5 sm:p-4 space-y-2.5">
                                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                                                        <div className="space-y-1 min-w-0">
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

                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setExpandedSubjectId(
                                                                        isExpanded ? null : item.subject_id
                                                                    )
                                                                }
                                                                className="flex-1 sm:flex-initial justify-center px-3 py-1.5 min-h-[38px] sm:min-h-0 rounded-lg border border-line-subtle text-xs sm:text-[11px] font-semibold text-ink-main hover:bg-slate-50 transition"
                                                            >
                                                                {isExpanded
                                                                    ? 'Tutup Edit Topik'
                                                                    : `Atur Topik (${item.topic_ids.length})`}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveAssignment(item.subject_id)}
                                                                className="px-3 py-1.5 min-h-[38px] sm:min-h-0 rounded-lg border border-rose-200 text-xs sm:text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition"
                                                            >
                                                                Hapus
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {!isExpanded && item.topic_ids.length > 0 && (
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {availableTopics
                                                                .filter((t) => item.topic_ids.includes(t.id))
                                                                .map((t) => (
                                                                    <span
                                                                        key={t.id}
                                                                        className="px-2 py-0.5 rounded-md bg-brand-light border border-brand-sky text-[11px] font-medium text-brand-dark"
                                                                    >
                                                                        {t.name}
                                                                    </span>
                                                                ))}
                                                        </div>
                                                    )}

                                                    {isExpanded && (
                                                        <div className="pt-2 border-t border-line-subtle grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                            {availableTopics.length === 0 ? (
                                                                <p className="text-xs text-ink-muted col-span-2">
                                                                    Tidak ada topik tersedia untuk mata pelajaran ini.
                                                                </p>
                                                            ) : (
                                                                availableTopics.map((topic) => {
                                                                    const checked = item.topic_ids.includes(topic.id);
                                                                    return (
                                                                        <label
                                                                            key={topic.id}
                                                                            className="flex items-start gap-2.5 p-2.5 rounded-lg border border-line-subtle hover:bg-slate-50 text-xs cursor-pointer"
                                                                        >
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={checked}
                                                                                onChange={() =>
                                                                                    handleToggleDraftTopic(
                                                                                        item.subject_id,
                                                                                        topic.id
                                                                                    )
                                                                                }
                                                                                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                                                                            />
                                                                            <span>
                                                                                {topic.name}
                                                                                {topic.grade_level_name
                                                                                    ? ` (${topic.grade_level_name})`
                                                                                    : ''}
                                                                            </span>
                                                                        </label>
                                                                    );
                                                                })
                                                            )}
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
                )}
            </div>
        </div>
    );
}

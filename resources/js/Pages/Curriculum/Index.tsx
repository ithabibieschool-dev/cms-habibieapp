import Checkbox from '@/Components/Checkbox';
import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    Curriculum,
    CurriculumCategory,
    Employee,
    GradeLevel,
    MaterialDifficultyLevel,
    PageProps,
    SchoolBranch,
    Subject,
    SubjectCategory,
    SubjectTopic,
    SubjectTopicModule,
    SubjectTypeItem,
    TopicLevel,
} from '@/types';
import { can, hasRole } from '@/Utils/authorization';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import React, { FormEventHandler, Suspense, lazy, useState } from 'react';

const CurriculumModals = lazy(() => import('./Partials/CurriculumModals'));

interface CurriculumIndexProps {
    branches?: SchoolBranch[];
    selectedBranchId?: number | null;
    curriculums: Curriculum[];
    selectedCurriculumId: number | null;
    curriculumCategories?: CurriculumCategory[];
    subjects: Subject[];
    subjectTypes?: SubjectTypeItem[];
    gradeLevels: GradeLevel[];
    schoolClasses?: Array<{
        id: number;
        name: string;
        code?: string | null;
        grade_level_id?: number | null;
        grade_level?: { id: number; name: string } | null;
    }>;
    selectedGradeLevelId?: number | null;
    categories?: SubjectCategory[];
    difficultyLevels?: MaterialDifficultyLevel[];
    teachers?: Employee[];
    allSubjectsWithTopics?: Subject[];
}

export default function CurriculumIndex({
    branches = [],
    selectedBranchId,
    curriculums = [],
    selectedCurriculumId,
    curriculumCategories = [],
    subjects = [],
    subjectTypes = [],
    gradeLevels = [],
    schoolClasses = [],
    selectedGradeLevelId,
    categories = [],
    difficultyLevels = [],
    teachers = [],
    allSubjectsWithTopics = [],
}: CurriculumIndexProps) {
    const { flash, auth, activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const user = auth?.user;
    const canManage = can(user, 'academic.manage') || hasRole(user, 'Superadmin') || hasRole(user, 'Admin');

    const initialTabParam = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('tab') : null;
    const validTabs = ['curriculums', 'curriculum_categories', 'categories', 'subjects', 'academic_tree', 'teacher_competencies', 'difficulty_levels'] as const;
    const [dismissFlash, setDismissFlash] = useState(false);
    const [activeTab, setActiveTab] = useState<'curriculums' | 'curriculum_categories' | 'categories' | 'subjects' | 'academic_tree' | 'teacher_competencies' | 'difficulty_levels'>(
        (validTabs.includes(initialTabParam as any) ? initialTabParam : 'curriculums') as any
    );
    const [teacherSearch, setTeacherSearch] = useState('');
    const [competencyTeacher, setCompetencyTeacher] = useState<Employee | null>(null);

    // Selected Grade for the Academic Tree
    const [selectedGradeTreeId, setSelectedGradeTreeId] = useState<number>(
        selectedGradeLevelId || gradeLevels[0]?.id || 0
    );

    // Modals
    const [showCurriculumModal, setShowCurriculumModal] = useState(false);
    const [showSubjectModal, setShowSubjectModal] = useState(false);
    const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<SubjectCategory | null>(null);

    const [showDifficultyModal, setShowDifficultyModal] = useState(false);
    const [editingDifficulty, setEditingDifficulty] = useState<MaterialDifficultyLevel | null>(null);

    // Topic & Topic Level Modals
    const [showTopicModal, setShowTopicModal] = useState(false);
    const [editingTopic, setEditingTopic] = useState<SubjectTopic | null>(null);

    const [showLevelModal, setShowLevelModal] = useState(false);
    const [editingLevel, setEditingLevel] = useState<TopicLevel | null>(null);
    const [targetTopicForLevel, setTargetTopicForLevel] = useState<SubjectTopic | null>(null);

    const [showModuleModal, setShowModuleModal] = useState(false);
    const [editingModule, setEditingModule] = useState<SubjectTopicModule | null>(null);
    const [targetTopicForModule, setTargetTopicForModule] = useState<SubjectTopic | null>(null);

    // Filter Category in Subject tab
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<number | 'all'>('all');

    // Forms
    const curriculumForm = useForm({
        name: '',
        code: '',
        description: '',
        is_active: true,
    });

    const currentBranchId = selectedBranchId || branches[0]?.id || 1;

    const [customSubjectTypeMode, setCustomSubjectTypeMode] = useState(false);
    const [bulkGenerateMode, setBulkGenerateMode] = useState(false);
    const [selectedBulkClassIds, setSelectedBulkClassIds] = useState<number[]>([]);
    const [bulkItems, setBulkItems] = useState<
        Array<{ school_class_id: number; class_name: string; code: string; name: string }>
    >([]);
    const [bulkSubmitting, setBulkSubmitting] = useState(false);
    const [bulkErrors, setBulkErrors] = useState<Record<string, string>>({});
    const [subjectSearch, setSubjectSearch] = useState('');
    const [subjectPerPage, setSubjectPerPage] = useState<number>(10);
    const [subjectPage, setSubjectPage] = useState<number>(1);
    const [expandedTreeCategories, setExpandedTreeCategories] = useState<Record<number, boolean>>({});
    const [expandedTreeSubjects, setExpandedTreeSubjects] = useState<Record<number, boolean>>({});
    const [categorySearch, setCategorySearch] = useState('');
    const [categoryPerPage, setCategoryPerPage] = useState<number>(10);
    const [categoryPage, setCategoryPage] = useState<number>(1);

    const subjectForm = useForm<{
        school_branch_id: number;
        subject_category_id: number | null;
        curriculum_id: number | null;
        code: string;
        name: string;
        type: string;
        order: number;
        hours_per_week: number;
        is_active: boolean;
        grade_level_ids: number[];
    }>({
        school_branch_id: currentBranchId,
        subject_category_id: null,
        curriculum_id: selectedCurriculumId || curriculums[0]?.id || null,
        code: '',
        name: '',
        type: subjectTypes[0]?.code ?? 'wajib',
        order: subjects.length + 1,
        hours_per_week: 2,
        is_active: true,
        grade_level_ids: [],
    });

    const [showCurriculumCategoryModal, setShowCurriculumCategoryModal] = useState(false);
    const [editingCurriculumCategory, setEditingCurriculumCategory] = useState<CurriculumCategory | null>(null);
    const [selectedSubjectCurrCatId, setSelectedSubjectCurrCatId] = useState<number | null>(null);

    const curriculumCategoryForm = useForm({
        curriculum_id: (selectedCurriculumId || '') as string | number,
        code: '',
        name: '',
        description: '',
        order: 1,
        is_active: true,
    });

    const categoryForm = useForm({
        school_branch_id: currentBranchId,
        grade_level_id: '' as string | number,
        curriculum_category_id: '' as string | number,
        code: '',
        name: '',
        description: '',
        order: 1,
        is_active: true,
    });

    const difficultyForm = useForm({
        school_branch_id: currentBranchId,
        name: '',
        code: '',
        rank_order: 1,
        color_badge: 'blue',
        description: '',
        is_active: true,
    });

    const topicForm = useForm({
        subject_id: 0,
        grade_level_id: null as number | null,
        code: '',
        name: '',
        description: '',
        order: 1,
        is_active: true,
    });

    const levelForm = useForm({
        subject_topic_id: 0,
        name: '',
        code: '',
        rank_order: 1,
        teaching_scope: '',
        mastery_indicators: '',
        is_active: true,
    });

    const moduleForm = useForm({
        name: '',
        code: '',
        description: '',
        order: 1,
        is_active: true,
    });

    const handleSelectBranch = (branchId: number) => {
        router.get(
            route('curriculum.index'),
            {
                branch_id: branchId,
                curriculum_id: selectedCurriculumId || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSelectCurriculum = (curriculumId: number | null) => {
        router.get(
            route('curriculum.index'),
            {
                branch_id: selectedBranchId || undefined,
                curriculum_id: curriculumId || undefined,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    // Cascading filter lists for Subject Modal (Kurikulum -> Kategori Kurikulum -> Kategori Mapel)
    const filteredCurrCatsForSubject = curriculumCategories.filter((cc) => {
        if (!subjectForm.data.curriculum_id) return true;
        return !cc.curriculum_id || cc.curriculum_id === Number(subjectForm.data.curriculum_id);
    });

    const filteredCategoriesForSubject = categories.filter((c) => {
        if (selectedSubjectCurrCatId) {
            return c.curriculum_category_id === selectedSubjectCurrCatId;
        }
        if (subjectForm.data.curriculum_id) {
            return !c.curriculum_category_id || filteredCurrCatsForSubject.some((cc) => cc.id === c.curriculum_category_id);
        }
        return true;
    });

    // Subject Form Actions
    const buildSubjectRowForClass = (
        cls: { id: number; name: string; code?: string | null },
        baseCode: string,
        baseName: string
    ): { school_class_id: number; class_name: string; code: string; name: string } => {
        const suffix = (cls.code || cls.name)
            .toUpperCase()
            .replace(/^KELAS\s+/i, '')
            .replace(/[^A-Z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
        const cleanPrefix = (baseCode || 'MAPEL').toUpperCase().replace(/[^A-Z0-9-]+/g, '');
        const cleanName = baseName || 'Mata Pelajaran';
        return {
            school_class_id: cls.id,
            class_name: cls.name,
            code: `${cleanPrefix}-${suffix || cls.id}`.slice(0, 30),
            name: `${cleanName} - ${cls.name}`.slice(0, 100),
        };
    };

    const regenerateBulkItems = (classIds: number[], preserveExisting = true) => {
        const selectedCat = categories.find((c) => c.id === subjectForm.data.subject_category_id);
        const baseCode = subjectForm.data.code.trim() || selectedCat?.code || 'MAPEL';
        const baseName = subjectForm.data.name.trim() || selectedCat?.name || 'Mata Pelajaran';

        setBulkItems((prev) =>
            schoolClasses
                .filter((cls) => classIds.includes(cls.id))
                .map((cls) => {
                    if (preserveExisting) {
                        const existing = prev.find((item) => item.school_class_id === cls.id);
                        if (existing) return existing;
                    }
                    return buildSubjectRowForClass(cls, baseCode, baseName);
                })
        );
    };

    const toggleBulkClassSelection = (classId: number) => {
        const current = [...selectedBulkClassIds];
        const idx = current.indexOf(classId);
        if (idx > -1) {
            current.splice(idx, 1);
        } else {
            current.push(classId);
        }
        setSelectedBulkClassIds(current);
        regenerateBulkItems(current, true);
    };

    const openCreateSubjectModal = () => {
        setEditingSubject(null);
        setBulkGenerateMode(false);
        setSelectedBulkClassIds([]);
        setBulkItems([]);
        setBulkErrors({});
        setCustomSubjectTypeMode(false);
        const defaultCurrId = selectedCurriculumId || curriculums[0]?.id || null;
        const matchingCurrCats = curriculumCategories.filter(
            (cc) => !defaultCurrId || !cc.curriculum_id || cc.curriculum_id === Number(defaultCurrId)
        );
        const defaultCurrCatId = matchingCurrCats[0]?.id || null;
        const matchingSubjCats = categories.filter((c) =>
            defaultCurrCatId ? c.curriculum_category_id === defaultCurrCatId : true
        );
        setSelectedSubjectCurrCatId(defaultCurrCatId);
        subjectForm.setData({
            school_branch_id: currentBranchId,
            subject_category_id: matchingSubjCats[0]?.id || null,
            curriculum_id: defaultCurrId,
            code: '',
            name: '',
            type: 'wajib',
            order: subjects.length + 1,
            hours_per_week: 2,
            is_active: true,
            grade_level_ids: gradeLevels.slice(0, 3).map((g) => g.id),
        });
        subjectForm.clearErrors();
        setShowSubjectModal(true);
    };

    const openEditSubjectModal = (subj: Subject) => {
        setEditingSubject(subj);
        const matchedCat = categories.find((c) => c.id === subj.subject_category_id);
        setSelectedSubjectCurrCatId(matchedCat?.curriculum_category_id || null);
        subjectForm.setData({
            school_branch_id: subj.school_branch_id || currentBranchId,
            subject_category_id: subj.subject_category_id || null,
            curriculum_id: subj.curriculum_id || null,
            code: subj.code,
            name: subj.name,
            type: subj.type,
            order: subj.order,
            hours_per_week: subj.grade_levels?.[0]?.pivot?.hours_per_week ?? subj.hours_per_week ?? 2,
            is_active: subj.is_active,
            grade_level_ids: subj.grade_levels?.map((g) => g.id) || [],
        });
        subjectForm.clearErrors();
        setShowSubjectModal(true);
    };

    const toggleGradeSelection = (gradeId: number) => {
        const current = [...subjectForm.data.grade_level_ids];
        const idx = current.indexOf(gradeId);
        if (idx > -1) {
            current.splice(idx, 1);
        } else {
            current.push(gradeId);
        }
        subjectForm.setData('grade_level_ids', current);
        if (bulkGenerateMode) {
            regenerateBulkItems(current, true);
        }
    };

    const submitSubject: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);

        if (!editingSubject && bulkGenerateMode) {
            setBulkSubmitting(true);
            setBulkErrors({});
            router.post(
                route('subjects.bulk-store'),
                {
                    school_branch_id: subjectForm.data.school_branch_id,
                    subject_category_id: subjectForm.data.subject_category_id,
                    curriculum_id: subjectForm.data.curriculum_id,
                    type: subjectForm.data.type,
                    hours_per_week: subjectForm.data.hours_per_week,
                    is_active: subjectForm.data.is_active,
                    items: bulkItems.map((item, idx) => ({
                        school_class_id: item.school_class_id,
                        code: item.code,
                        name: item.name,
                        order: subjects.length + idx + 1,
                    })),
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setShowSubjectModal(false);
                        setBulkGenerateMode(false);
                        setBulkItems([]);
                        subjectForm.reset();
                    },
                    onError: (errors) => {
                        setBulkErrors(errors as Record<string, string>);
                    },
                    onFinish: () => {
                        setBulkSubmitting(false);
                    },
                }
            );
            return;
        }

        if (editingSubject) {
            subjectForm.put(route('subjects.update', editingSubject.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowSubjectModal(false);
                    setEditingSubject(null);
                },
            });
        } else {
            subjectForm.post(route('subjects.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowSubjectModal(false);
                    subjectForm.reset();
                },
            });
        }
    };

    const handleDeleteSubject = (subj: Subject) => {
        if (confirm(`Yakin ingin menghapus mata pelajaran "${subj.name}"?`)) {
            router.delete(route('subjects.destroy', subj.id), {
                preserveScroll: true,
            });
        }
    };

    // Curriculum Category Form Actions
    const openCreateCurriculumCategoryModal = () => {
        setEditingCurriculumCategory(null);
        curriculumCategoryForm.setData({
            curriculum_id: selectedCurriculumId || '',
            code: '',
            name: '',
            description: '',
            order: curriculumCategories.length + 1,
            is_active: true,
        });
        curriculumCategoryForm.clearErrors();
        setShowCurriculumCategoryModal(true);
    };

    const openEditCurriculumCategoryModal = (cat: CurriculumCategory) => {
        setEditingCurriculumCategory(cat);
        curriculumCategoryForm.setData({
            curriculum_id: cat.curriculum_id || '',
            code: cat.code,
            name: cat.name,
            description: cat.description || '',
            order: cat.order,
            is_active: cat.is_active,
        });
        curriculumCategoryForm.clearErrors();
        setShowCurriculumCategoryModal(true);
    };

    const submitCurriculumCategory: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);

        if (editingCurriculumCategory) {
            curriculumCategoryForm.put(route('curriculum-categories.update', editingCurriculumCategory.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowCurriculumCategoryModal(false);
                    setEditingCurriculumCategory(null);
                },
            });
        } else {
            curriculumCategoryForm.post(route('curriculum-categories.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowCurriculumCategoryModal(false);
                    curriculumCategoryForm.reset();
                },
            });
        }
    };

    const handleDeleteCurriculumCategory = (cat: CurriculumCategory) => {
        if (confirm(`Hapus kategori kurikulum "${cat.name}"?`)) {
            router.delete(route('curriculum-categories.destroy', cat.id), {
                preserveScroll: true,
            });
        }
    };

    // Category Form Actions
    const openCreateCategoryModal = () => {
        setEditingCategory(null);
        categoryForm.setData({
            school_branch_id: currentBranchId,
            grade_level_id: '',
            curriculum_category_id: curriculumCategories[0]?.id || '',
            code: '',
            name: '',
            description: '',
            order: categories.length + 1,
            is_active: true,
        });
        categoryForm.clearErrors();
        setShowCategoryModal(true);
    };

    const openEditCategoryModal = (cat: SubjectCategory) => {
        setEditingCategory(cat);
        categoryForm.setData({
            school_branch_id: cat.school_branch_id,
            grade_level_id: cat.grade_level_id || '',
            curriculum_category_id: cat.curriculum_category_id || '',
            code: cat.code,
            name: cat.name,
            description: cat.description || '',
            order: cat.order,
            is_active: cat.is_active,
        });
        categoryForm.clearErrors();
        setShowCategoryModal(true);
    };

    const submitCategory: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);

        if (editingCategory) {
            categoryForm.put(route('subject-categories.update', editingCategory.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowCategoryModal(false);
                    setEditingCategory(null);
                },
            });
        } else {
            categoryForm.post(route('subject-categories.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowCategoryModal(false);
                    categoryForm.reset();
                },
            });
        }
    };

    const handleDeleteCategory = (cat: SubjectCategory) => {
        if (confirm(`Hapus kategori "${cat.name}"? Mata pelajaran di kategori ini harus dipindahkan terlebih dahulu.`)) {
            router.delete(route('subject-categories.destroy', cat.id), {
                preserveScroll: true,
            });
        }
    };

    // Difficulty Form Actions
    const openCreateDifficultyModal = () => {
        setEditingDifficulty(null);
        difficultyForm.setData({
            school_branch_id: currentBranchId,
            name: '',
            code: '',
            rank_order: difficultyLevels.length + 1,
            color_badge: 'blue',
            description: '',
            is_active: true,
        });
        difficultyForm.clearErrors();
        setShowDifficultyModal(true);
    };

    const openEditDifficultyModal = (lvl: MaterialDifficultyLevel) => {
        setEditingDifficulty(lvl);
        difficultyForm.setData({
            school_branch_id: lvl.school_branch_id,
            name: lvl.name,
            code: lvl.code,
            rank_order: lvl.rank_order,
            color_badge: lvl.color_badge || 'blue',
            description: lvl.description || '',
            is_active: lvl.is_active,
        });
        difficultyForm.clearErrors();
        setShowDifficultyModal(true);
    };

    const submitDifficulty: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);

        if (editingDifficulty) {
            difficultyForm.put(route('material-difficulty-levels.update', editingDifficulty.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowDifficultyModal(false);
                    setEditingDifficulty(null);
                },
            });
        } else {
            difficultyForm.post(route('material-difficulty-levels.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowDifficultyModal(false);
                    difficultyForm.reset();
                },
            });
        }
    };

    // Topic Form Actions
    const effectiveGradeTreeId = gradeLevels.some((g) => g.id === selectedGradeTreeId)
        ? selectedGradeTreeId
        : (gradeLevels[0]?.id || 0);

    const openCreateTopicModal = (subjectId: number) => {
        setEditingTopic(null);
        topicForm.setData({
            subject_id: subjectId,
            grade_level_id: null,
            code: '',
            name: '',
            description: '',
            order: 1,
            is_active: true,
        });
        topicForm.clearErrors();
        setShowTopicModal(true);
    };

    const openEditTopicModal = (topic: SubjectTopic) => {
        setEditingTopic(topic);
        topicForm.setData({
            subject_id: topic.subject_id,
            grade_level_id: topic.grade_level_id ?? null,
            code: topic.code,
            name: topic.name,
            description: topic.description || '',
            order: topic.order,
            is_active: topic.is_active,
        });
        topicForm.clearErrors();
        setShowTopicModal(true);
    };

    const submitTopic: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);

        if (editingTopic) {
            topicForm.put(route('academic.subject-topics.update', editingTopic.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowTopicModal(false);
                    setEditingTopic(null);
                },
            });
        } else {
            topicForm.post(route('academic.subject-topics.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowTopicModal(false);
                    topicForm.reset();
                },
            });
        }
    };

    const handleDeleteTopic = (topic: SubjectTopic) => {
        if (confirm(`Hapus pembagian materi "${topic.name}"? Level yang diajarkan di dalamnya harus dihapus terlebih dahulu.`)) {
            router.delete(route('academic.subject-topics.destroy', topic.id), {
                preserveScroll: true,
            });
        }
    };

    const handleSeedTopicLevels = (topic: SubjectTopic) => {
        if (confirm(`Buat preset otomatis Level Mudah & Level Sedang untuk materi "${topic.name}"?`)) {
            router.post(route('academic.subject-topics.seed-levels', topic.id), {}, { preserveScroll: true });
        }
    };

    // Topic Level Form Actions
    const openCreateLevelModal = (topic: SubjectTopic) => {
        setEditingLevel(null);
        setTargetTopicForLevel(topic);
        levelForm.setData({
            subject_topic_id: topic.id,
            name: '',
            code: '',
            rank_order: (topic.levels?.length || 0) + 1,
            teaching_scope: '',
            mastery_indicators: '',
            is_active: true,
        });
        levelForm.clearErrors();
        setShowLevelModal(true);
    };

    const openEditLevelModal = (level: TopicLevel, topic: SubjectTopic) => {
        setEditingLevel(level);
        setTargetTopicForLevel(topic);
        levelForm.setData({
            subject_topic_id: level.subject_topic_id,
            name: level.name,
            code: level.code,
            rank_order: level.rank_order,
            teaching_scope: level.teaching_scope,
            mastery_indicators: level.mastery_indicators || '',
            is_active: level.is_active,
        });
        levelForm.clearErrors();
        setShowLevelModal(true);
    };

    const submitLevel: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);

        if (editingLevel) {
            levelForm.put(route('academic.topic-levels.update', editingLevel.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowLevelModal(false);
                    setEditingLevel(null);
                },
            });
        } else if (targetTopicForLevel) {
            levelForm.post(route('academic.subject-topics.levels.store', targetTopicForLevel.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowLevelModal(false);
                    levelForm.reset();
                },
            });
        }
    };

    const handleDeleteLevel = (level: TopicLevel) => {
        if (confirm(`Hapus level "${level.name}"?`)) {
            router.delete(route('academic.topic-levels.destroy', level.id), {
                preserveScroll: true,
            });
        }
    };

    // Topic Module Form Actions
    const openCreateModuleModal = (topic: SubjectTopic) => {
        setEditingModule(null);
        setTargetTopicForModule(topic);
        moduleForm.setData({
            name: '',
            code: '',
            description: '',
            order: (topic.modules?.length || 0) + 1,
            is_active: true,
        });
        moduleForm.clearErrors();
        setShowModuleModal(true);
    };

    const openEditModuleModal = (mod: SubjectTopicModule, topic: SubjectTopic) => {
        setEditingModule(mod);
        setTargetTopicForModule(topic);
        moduleForm.setData({
            name: mod.name,
            code: mod.code || '',
            description: mod.description || '',
            order: mod.order,
            is_active: mod.is_active,
        });
        moduleForm.clearErrors();
        setShowModuleModal(true);
    };

    const submitModule: FormEventHandler = (e) => {
        e.preventDefault();
        setDismissFlash(false);

        if (editingModule) {
            moduleForm.put(route('academic.topic-modules.update', editingModule.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowModuleModal(false);
                    setEditingModule(null);
                },
            });
        } else if (targetTopicForModule) {
            moduleForm.post(route('academic.subject-topics.modules.store', targetTopicForModule.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowModuleModal(false);
                    moduleForm.reset();
                },
            });
        }
    };

    const handleDeleteModule = (mod: SubjectTopicModule) => {
        if (confirm(`Hapus modul "${mod.name}"?`)) {
            router.delete(route('academic.topic-modules.destroy', mod.id), {
                preserveScroll: true,
            });
        }
    };

    // Filtered subjects
    const filteredSubjects = subjects.filter((s) => {
        if (selectedCategoryFilter !== 'all' && s.subject_category_id !== selectedCategoryFilter) {
            return false;
        }
        const q = subjectSearch.trim().toLowerCase();
        if (!q) return true;
        return (
            s.name.toLowerCase().includes(q) ||
            s.code.toLowerCase().includes(q) ||
            (s.category?.name || '').toLowerCase().includes(q) ||
            s.type.toLowerCase().includes(q)
        );
    });

    const subjectTotalItems = filteredSubjects.length;
    const subjectEffectivePerPage = subjectPerPage === 0 ? Math.max(subjectTotalItems, 1) : subjectPerPage;
    const subjectTotalPages = Math.max(1, Math.ceil(subjectTotalItems / subjectEffectivePerPage));
    const subjectSafePage = Math.min(subjectPage, subjectTotalPages);
    const subjectStartIndex = (subjectSafePage - 1) * subjectEffectivePerPage;
    const paginatedSubjects =
        subjectPerPage === 0
            ? filteredSubjects
            : filteredSubjects.slice(subjectStartIndex, subjectStartIndex + subjectEffectivePerPage);
    const subjectShowingFrom = subjectTotalItems === 0 ? 0 : subjectStartIndex + 1;
    const subjectShowingTo = Math.min(subjectStartIndex + paginatedSubjects.length, subjectTotalItems);

    const filteredCategories = categories.filter((c) => {
        const q = categorySearch.trim().toLowerCase();
        if (!q) return true;
        return (
            c.name.toLowerCase().includes(q) ||
            c.code.toLowerCase().includes(q) ||
            (c.curriculum_category?.name || '').toLowerCase().includes(q) ||
            (c.description || '').toLowerCase().includes(q)
        );
    });
    const categoryTotalItems = filteredCategories.length;
    const categoryEffectivePerPage = categoryPerPage === 0 ? Math.max(categoryTotalItems, 1) : categoryPerPage;
    const categoryTotalPages = Math.max(1, Math.ceil(categoryTotalItems / categoryEffectivePerPage));
    const categorySafePage = Math.min(categoryPage, categoryTotalPages);
    const categoryStartIndex = (categorySafePage - 1) * categoryEffectivePerPage;
    const paginatedCategories =
        categoryPerPage === 0
            ? filteredCategories
            : filteredCategories.slice(categoryStartIndex, categoryStartIndex + categoryEffectivePerPage);
    const categoryShowingFrom = categoryTotalItems === 0 ? 0 : categoryStartIndex + 1;
    const categoryShowingTo = Math.min(categoryStartIndex + paginatedCategories.length, categoryTotalItems);

    const getColorBadgeClass = (color: string) => {
        switch (color) {
            case 'emerald':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'rose':
                return 'bg-rose-50 text-rose-700 border-rose-200';
            case 'purple':
                return 'bg-purple-50 text-purple-700 border-purple-200';
            case 'amber':
                return 'bg-amber-50 text-amber-700 border-amber-200';
            default:
                return 'bg-blue-50 text-blue-700 border-blue-200';
        }
    };

    // Subjects in tree view (all subjects without grade filter)
    const treeSubjects = subjects;

    // Group tree subjects by category
    const categorizedTree = categories.map((cat) => ({
        category: cat,
        subjects: treeSubjects.filter((s) => s.subject_category_id === cat.id),
    }));

    const uncategorizedTreeSubjects = treeSubjects.filter((s) => !s.subject_category_id);

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h2 className="text-xl font-bold leading-tight text-gray-900">
                                Struktur Akademik, Kurikulum & Materi Ajar
                            </h2>
                            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-200">
                                Alur Berjenjang
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                            1. Kurikulum ➔ 2. Kategori Kurikulum ➔ 3. Kategori Mapel ➔ 4. Mata Pelajaran ➔ 5. Topik &amp; Materi.
                        </p>
                    </div>

                    {/* Branch Switcher & Actions */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        {branches.length > 1 && (
                            <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-1.5 shadow-sm">
                                <span className="text-[11px] font-medium text-gray-500">Cabang:</span>
                                <select
                                    value={currentBranchId}
                                    onChange={(e) => handleSelectBranch(Number(e.target.value))}
                                    className="border-0 bg-transparent py-0 pl-1 pr-7 text-xs font-bold text-gray-800 focus:ring-0"
                                >
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name} ({b.type === 'pusat' ? 'Pusat' : b.type === 'tempat_les' ? 'Tempat Les' : 'Cabang'})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {canManage && (
                            <>
                                <SecondaryButton
                                    type="button"
                                    onClick={() => {
                                        curriculumForm.reset();
                                        curriculumForm.clearErrors();
                                        setShowCurriculumModal(true);
                                    }}
                                >
                                    + Kurikulum Baru
                                </SecondaryButton>
                                <PrimaryButton type="button" onClick={openCreateSubjectModal}>
                                    + Tambah Mapel
                                </PrimaryButton>
                            </>
                        )}
                    </div>
                </div>
                )
            }
        >
            <Head title="Struktur Akademik & Mata Pelajaran" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            📚 KURIKULUM, MATA PELAJARAN &amp; MATERI AJAR
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                            {branches.length > 1 && (
                                <select
                                    value={currentBranchId}
                                    onChange={(e) => handleSelectBranch(Number(e.target.value))}
                                    className="rounded-sm border-slate-300 text-[11px] font-bold py-1 px-2 bg-white"
                                >
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>{b.name}</option>
                                    ))}
                                </select>
                            )}
                            {canManage && (
                                <>
                                    <button type="button" onClick={() => { curriculumForm.reset(); curriculumForm.clearErrors(); setShowCurriculumModal(true); }} className="px-2 py-1 text-[11px] font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-sm">
                                        + Kurikulum
                                    </button>
                                    <button type="button" onClick={openCreateSubjectModal} className="px-2.5 py-1 text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-sm">
                                        + Tambah Mapel
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )}
                {/* Flash Success Notification */}
                {flash?.success && !dismissFlash && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-emerald-900">Berhasil</h4>
                                <p className="text-xs text-emerald-700">{flash.success}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-100"
                        >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Alur Urutan Pengaturan Kurikulum */}
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-indigo-900 mr-1">Alur Pengaturan:</span>
                    {[
                        { key: 'curriculums', step: '1. Kurikulum' },
                        { key: 'curriculum_categories', step: '2. Kategori Kurikulum' },
                        { key: 'categories', step: '3. Kategori Mapel' },
                        { key: 'subjects', step: '4. Mata Pelajaran' },
                        { key: 'academic_tree', step: '5. Topik & Materi' },
                    ].map((item, idx) => (
                        <React.Fragment key={item.key}>
                            {idx > 0 && <span className="text-indigo-300 font-bold">➔</span>}
                            <button
                                type="button"
                                onClick={() => setActiveTab(item.key as any)}
                                className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                                    activeTab === item.key
                                        ? 'bg-indigo-600 text-white shadow-xs'
                                        : 'bg-white text-indigo-700 hover:bg-indigo-100 border border-indigo-200/70'
                                }`}
                            >
                                {item.step}
                            </button>
                        </React.Fragment>
                    ))}
                </div>

                {/* Sequential Tabs Navigation */}
                <div className="flex border-b border-gray-200 bg-white px-6 pt-3 rounded-t-xl shadow-sm overflow-x-auto">
                    <nav className="-mb-px flex space-x-6">
                        <button
                            type="button"
                            onClick={() => setActiveTab('curriculums')}
                            className={`whitespace-nowrap pb-3 px-1 border-b-2 font-bold text-xs transition flex items-center gap-2 ${
                                activeTab === 'curriculums'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <span>📘 1. Kurikulum</span>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                                {curriculums.length}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('curriculum_categories')}
                            className={`whitespace-nowrap pb-3 px-1 border-b-2 font-bold text-xs transition flex items-center gap-2 ${
                                activeTab === 'curriculum_categories'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <span>🗂️ 2. Kategori Kurikulum</span>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                                {curriculumCategories.length}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('categories')}
                            className={`whitespace-nowrap pb-3 px-1 border-b-2 font-bold text-xs transition flex items-center gap-2 ${
                                activeTab === 'categories'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <span>🏷️ 3. Kategori Mapel</span>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                                {categories.length}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('subjects')}
                            className={`whitespace-nowrap pb-3 px-1 border-b-2 font-bold text-xs transition flex items-center gap-2 ${
                                activeTab === 'subjects'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <span>📚 4. Mata Pelajaran</span>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                                {subjects.length}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('academic_tree')}
                            className={`whitespace-nowrap pb-3 px-1 border-b-2 font-bold text-xs transition flex items-center gap-2 ${
                                activeTab === 'academic_tree'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <span>🌳 5. Topik &amp; Materi</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('teacher_competencies')}
                            className={`whitespace-nowrap pb-3 px-1 border-b-2 font-bold text-xs transition flex items-center gap-2 ${
                                activeTab === 'teacher_competencies'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <span>👩‍🏫 6. Kompetensi Guru</span>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                                {teachers.length}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('difficulty_levels')}
                            className={`whitespace-nowrap pb-3 px-1 border-b-2 font-bold text-xs transition flex items-center gap-2 ${
                                activeTab === 'difficulty_levels'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <span>⚡ Level Kesulitan</span>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-600">
                                {difficultyLevels.length}
                            </span>
                        </button>
                    </nav>
                </div>

                {/* TAB 1: KURIKULUM */}
                {activeTab === 'curriculums' && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">1. Daftar Kurikulum</h3>
                                <p className="text-xs text-gray-500">
                                    Langkah pertama: siapkan kerangka kurikulum sekolah (mis. Kurikulum Merdeka, Kurikulum Khusus), lalu lanjut ke Kategori Kurikulum.
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {canManage && (
                                    <PrimaryButton type="button" onClick={() => setShowCurriculumModal(true)}>
                                        + Tambah Kurikulum
                                    </PrimaryButton>
                                )}
                                <SecondaryButton type="button" onClick={() => setActiveTab('curriculum_categories')}>
                                    Lanjut ke 2. Kategori Kurikulum &rarr;
                                </SecondaryButton>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs text-gray-700">
                                <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3">Kode</th>
                                        <th className="px-4 py-3">Nama Kurikulum</th>
                                        <th className="px-4 py-3">Deskripsi</th>
                                        <th className="px-4 py-3">Jumlah Mapel</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {curriculums.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-12 text-gray-400">
                                                Belum ada kurikulum. Klik "+ Tambah Kurikulum" untuk memulai.
                                            </td>
                                        </tr>
                                    ) : (
                                        curriculums.map((curr) => (
                                            <tr key={curr.id} className="hover:bg-gray-50/70 transition">
                                                <td className="px-4 py-3 font-mono font-bold text-indigo-700">{curr.code}</td>
                                                <td className="px-4 py-3 font-semibold text-gray-900">{curr.name}</td>
                                                <td className="px-4 py-3 text-gray-500">{curr.description || '-'}</td>
                                                <td className="px-4 py-3">
                                                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                                                        {curr.subjects_count ?? 0} Mapel
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${curr.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                                        {curr.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 5: POHON STRUKTUR AKADEMIK & PEMBAGIAN MATERI */}
                {activeTab === 'academic_tree' && (
                    <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-2xs">
                            <span className="text-xs font-semibold text-gray-600">
                                Pohon Struktur Kurikulum, Mata Pelajaran &amp; Pembagian Materi
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const nextCats: Record<number, boolean> = {};
                                        const nextSubjs: Record<number, boolean> = {};
                                        categorizedTree.forEach(({ category, subjects }) => {
                                            nextCats[category.id] = true;
                                            subjects.forEach((subj) => {
                                                nextSubjs[subj.id] = true;
                                            });
                                        });
                                        setExpandedTreeCategories(nextCats);
                                        setExpandedTreeSubjects(nextSubjs);
                                    }}
                                    className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Expand Semua
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setExpandedTreeCategories({});
                                        setExpandedTreeSubjects({});
                                    }}
                                    className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Collapse Semua
                                </button>
                            </div>
                        </div>

                        {/* Hierarchical Tree per Category -> Subject -> Topic -> Levels */}
                        <div className="space-y-6">
                            {categorizedTree.map(({ category, subjects }) => {
                                if (subjects.length === 0) return null;
                                const isCatCollapsed = !expandedTreeCategories[category.id];
                                return (
                                    <div key={category.id} className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                        {/* Category Header */}
                                        <div className="bg-gradient-to-r from-slate-50 to-indigo-50/30 px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white text-sm font-bold shadow-xs">
                                                    📁
                                                </span>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="text-sm font-bold text-gray-900">{category.name}</h4>
                                                        <span className="rounded font-mono px-2 py-0.5 text-[10px] font-bold bg-white text-gray-600 border border-gray-200">
                                                            {category.code}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-0.5">{category.description || 'Kelompok mata pelajaran kurikulum'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2.5 shrink-0">
                                                <span className="text-xs font-semibold text-gray-500">
                                                    {subjects.length} Mata Pelajaran
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setExpandedTreeCategories((prev) => ({
                                                            ...prev,
                                                            [category.id]: !prev[category.id],
                                                        }))
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-gray-700 shadow-2xs transition hover:bg-gray-50"
                                                >
                                                    <span>{isCatCollapsed ? 'Expand' : 'Collapse'}</span>
                                                    <svg
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                        className={`h-3.5 w-3.5 transition-transform ${
                                                            isCatCollapsed ? '' : 'rotate-180'
                                                        }`}
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Subjects in this category */}
                                        {!isCatCollapsed && (
                                        <div className="p-6 space-y-6 divide-y divide-gray-100">
                                            {subjects.map((subj) => {
                                                const topics = subj.topics || [];
                                                const isSubjCollapsed = !expandedTreeSubjects[subj.id];
                                                return (
                                                    <div key={subj.id} className="pt-6 first:pt-0 space-y-4">
                                                        {/* Subject Row */}
                                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-gray-50/70 p-4 rounded-xl border border-gray-200/70">
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-xl">📘</span>
                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <h5 className="text-sm font-bold text-gray-900">{subj.name}</h5>
                                                                        <span className="font-mono text-xs font-bold text-indigo-600">({subj.code})</span>
                                                                        <span className="rounded bg-gray-200/80 px-2 py-0.5 text-[10px] font-semibold text-gray-700 capitalize">
                                                                            {subj.type.replace('_', ' ')}
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                                        Beban: {subj.grade_levels?.[0]?.pivot?.hours_per_week ?? subj.hours_per_week ?? 2} Jam/Minggu • {topics.length} Pembagian Materi
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setExpandedTreeSubjects((prev) => ({
                                                                            ...prev,
                                                                            [subj.id]: !prev[subj.id],
                                                                        }))
                                                                    }
                                                                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
                                                                >
                                                                    <span>{isSubjCollapsed ? 'Buka Materi' : 'Tutup Materi'}</span>
                                                                </button>
                                                                {canManage && (
                                                                    <PrimaryButton
                                                                        type="button"
                                                                        onClick={() => openCreateTopicModal(subj.id)}
                                                                        className="text-xs"
                                                                    >
                                                                        + Tambah Pembagian Materi
                                                                    </PrimaryButton>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Topics Container */}
                                                        {!isSubjCollapsed && (
                                                        <div className="pl-4 sm:pl-8 space-y-3">
                                                            {topics.length === 0 ? (
                                                                <div className="p-4 rounded-xl border border-dashed border-gray-200 text-center text-xs text-gray-400 bg-gray-50/30">
                                                                    Belum ada pembagian materi untuk {subj.name}. Klik "+ Tambah Pembagian Materi" di atas.
                                                                </div>
                                                            ) : (
                                                                topics.map((top) => (
                                                                    <div
                                                                        key={top.id}
                                                                        className="rounded-xl border border-gray-200 bg-white p-4 shadow-2xs hover:border-indigo-200 transition"
                                                                    >
                                                                        {/* Topic Title Bar */}
                                                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-3">
                                                                            <div className="flex items-center gap-2.5">
                                                                                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-amber-800 text-xs font-bold">
                                                                                    📂
                                                                                </span>
                                                                                <div>
                                                                                    <div className="flex items-center gap-2">
                                                                                        <h6 className="text-xs font-bold text-gray-900">{top.name}</h6>
                                                                                        <span className="text-[10px] font-mono font-bold text-gray-500">[{top.code}]</span>
                                                                                    </div>
                                                                                    {top.description && (
                                                                                        <p className="text-[11px] text-gray-500">{top.description}</p>
                                                                                    )}
                                                                                </div>
                                                                            </div>

                                                                            <div className="flex items-center gap-2">
                                                                                {canManage && (
                                                                                    <>
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => openCreateModuleModal(top)}
                                                                                            className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded bg-indigo-50"
                                                                                        >
                                                                                            + Tambah Modul
                                                                                        </button>
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => openEditTopicModal(top)}
                                                                                            className="text-xs text-gray-400 hover:text-gray-600"
                                                                                        >
                                                                                            ✏️
                                                                                        </button>
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => handleDeleteTopic(top)}
                                                                                            className="text-xs text-red-400 hover:text-red-600"
                                                                                        >
                                                                                            🗑️
                                                                                        </button>
                                                                                    </>
                                                                                )}
                                                                            </div>
                                                                        </div>

                                                                        {/* Modules inside Topic */}
                                                                        <div className="mt-3 space-y-2">
                                                                            <div className="text-[11px] font-bold text-gray-600 flex items-center gap-1.5">
                                                                                <span>📦 Daftar Modul Materi:</span>
                                                                                <span className="text-gray-400 font-normal">({top.modules?.length || 0} Modul)</span>
                                                                            </div>

                                                                            {(top.modules?.length || 0) === 0 ? (
                                                                                <p className="text-[11px] text-gray-400 italic pl-3">
                                                                                    Belum ada modul pada topik ini. Klik "+ Tambah Modul" untuk menambahkan modul pembelajaran.
                                                                                </p>
                                                                            ) : (
                                                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                                                                                    {top.modules?.map((mod) => (
                                                                                        <div
                                                                                            key={mod.id}
                                                                                            className="rounded-lg border border-gray-100 bg-slate-50/70 p-3 flex flex-col justify-between space-y-2"
                                                                                        >
                                                                                            <div>
                                                                                                <div className="flex items-center justify-between gap-2">
                                                                                                    <span className="font-bold text-xs text-gray-900">
                                                                                                        Modul #{mod.order} • {mod.name}
                                                                                                    </span>
                                                                                                    {mod.code && (
                                                                                                        <span className="text-[10px] font-mono text-gray-400 shrink-0">
                                                                                                            {mod.code}
                                                                                                        </span>
                                                                                                    )}
                                                                                                </div>
                                                                                                {mod.description && (
                                                                                                    <p className="text-[11px] text-gray-600 mt-1 line-clamp-2">
                                                                                                        {mod.description}
                                                                                                    </p>
                                                                                                )}
                                                                                            </div>

                                                                                            {canManage && (
                                                                                                <div className="flex items-center justify-end gap-2 pt-1 border-t border-gray-200/50 text-[10px]">
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        onClick={() => openEditModuleModal(mod, top)}
                                                                                                        className="text-indigo-600 font-semibold hover:underline"
                                                                                                    >
                                                                                                        Edit
                                                                                                    </button>
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        onClick={() => handleDeleteModule(mod)}
                                                                                                        className="text-red-500 font-semibold hover:underline"
                                                                                                    >
                                                                                                        Hapus
                                                                                                    </button>
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                ))
                                                            )}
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

                            {uncategorizedTreeSubjects.length > 0 && (
                                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                                    <h4 className="text-sm font-bold text-gray-900 mb-4">Mata Pelajaran Umum (Tanpa Kategori Khusus)</h4>
                                    <div className="space-y-4">
                                        {uncategorizedTreeSubjects.map((subj) => (
                                            <div key={subj.id} className="p-4 bg-gray-50 rounded-xl flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <span>📘</span>
                                                    <div>
                                                        <h5 className="text-xs font-bold text-gray-900">{subj.name} ({subj.code})</h5>
                                                        <p className="text-[11px] text-gray-500">Edit mapel untuk menetapkan kategori (Umum, Lifeskill, dll.)</p>
                                                    </div>
                                                </div>
                                                {canManage && (
                                                    <SecondaryButton type="button" onClick={() => openEditSubjectModal(subj)}>
                                                        Atur Kategori
                                                    </SecondaryButton>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 2: DAFTAR MATA PELAJARAN */}
                {activeTab === 'subjects' && (
                    <div className="space-y-6">
                        {/* Curriculums Filter Pills */}
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900">Filter Kurikulum</h3>
                                    <p className="text-xs text-gray-500">Pilih kurikulum yang diterapkan di cabang ini.</p>
                                </div>
                                <span className="text-xs text-gray-400">{curriculums.length} Kurikulum</span>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleSelectCurriculum(null)}
                                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                                        selectedCurriculumId === null
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                                    }`}
                                >
                                    <span>Semua Kurikulum</span>
                                    <span className="rounded-full px-1.5 py-0.2 text-[10px] font-bold bg-white/20">
                                        {subjects.length}
                                    </span>
                                </button>

                                {curriculums.map((curr) => {
                                    const isSelected = selectedCurriculumId === curr.id;
                                    return (
                                        <button
                                            key={curr.id}
                                            type="button"
                                            onClick={() => handleSelectCurriculum(curr.id)}
                                            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                                                isSelected
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                                            }`}
                                        >
                                            <span>{curr.name}</span>
                                            <span className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${isSelected ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'}`}>
                                                {curr.subjects_count ?? 0}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Category Filter Pills */}
                            {categories.length > 0 && (
                                <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-2">
                                    <span className="text-[11px] font-medium text-gray-500 mr-1">Kategori Mapel:</span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedCategoryFilter('all');
                                            setSubjectPage(1);
                                        }}
                                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                                            selectedCategoryFilter === 'all'
                                                ? 'bg-gray-800 text-white'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        Semua Kategori
                                    </button>
                                    {categories.map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => {
                                                setSelectedCategoryFilter(c.id);
                                                setSubjectPage(1);
                                            }}
                                            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                                                selectedCategoryFilter === c.id
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                            }`}
                                        >
                                            {c.name} ({c.code})
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Subject Table */}
                        <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
                                <input
                                    type="text"
                                    value={subjectSearch}
                                    onChange={(e) => {
                                        setSubjectSearch(e.target.value);
                                        setSubjectPage(1);
                                    }}
                                    placeholder="Cari kode, nama mapel, kategori, atau tipe..."
                                    className="w-full sm:w-80 rounded-lg border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                <div className="flex flex-wrap items-center gap-3">
                                    <label className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                                        <span>Tampilkan:</span>
                                        <select
                                            value={subjectPerPage}
                                            onChange={(e) => {
                                                setSubjectPerPage(Number(e.target.value));
                                                setSubjectPage(1);
                                            }}
                                            className="rounded-lg border-gray-300 py-1 pl-2 pr-7 text-xs font-semibold text-gray-700 focus:border-indigo-500 focus:ring-indigo-500"
                                        >
                                            <option value={10}>10</option>
                                            <option value={25}>25</option>
                                            <option value={50}>50</option>
                                            <option value={100}>100</option>
                                            <option value={0}>Semua</option>
                                        </select>
                                    </label>
                                    <span className="text-xs text-gray-500">
                                        Menampilkan <strong className="text-gray-800">{subjectShowingFrom}–{subjectShowingTo}</strong> dari{' '}
                                        <strong className="text-gray-800">{subjectTotalItems}</strong> mapel
                                    </span>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs text-gray-700">
                                    <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                                        <tr>
                                            <th className="px-4 py-3">No</th>
                                            <th className="px-4 py-3">Kode & Mapel</th>
                                            <th className="px-4 py-3">Kategori</th>
                                            <th className="px-4 py-3">Tipe Mapel</th>
                                            <th className="px-4 py-3">Jam / Minggu</th>
                                            <th className="px-4 py-3">Tingkatan Sasaran</th>
                                            <th className="px-4 py-3">Status</th>
                                            {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {paginatedSubjects.length === 0 ? (
                                            <tr>
                                                <td colSpan={canManage ? 8 : 7} className="text-center py-12 text-gray-400">
                                                    Belum ada mata pelajaran untuk cabang / kategori ini.
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedSubjects.map((s, idx) => (
                                                <tr key={s.id} className="hover:bg-gray-50/70 transition">
                                                    <td className="px-4 py-3 font-mono text-gray-400">{s.order || idx + 1}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-bold text-gray-900">{s.name}</div>
                                                        <div className="text-[11px] font-mono text-gray-500">{s.code}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {s.category ? (
                                                            <span className="inline-flex items-center rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700 border border-purple-200">
                                                                {s.category.name}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400 text-[11px]">Umum / Belum Dikategorikan</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700 capitalize">
                                                            {subjectTypes.find((st) => st.code === s.type)?.name ??
                                                                s.type.replace(/_/g, ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 font-semibold text-gray-900">
                                                        {s.grade_levels?.[0]?.pivot?.hours_per_week ?? s.hours_per_week ?? 2} Jam
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-wrap gap-1 max-w-xs">
                                                            {s.grade_levels && s.grade_levels.length > 0 ? (
                                                                s.grade_levels.map((gl) => (
                                                                    <span key={gl.id} className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                                                                        {gl.name}
                                                                    </span>
                                                                ))
                                                            ) : (
                                                                <span className="text-gray-400 text-[11px]">Semua Tingkat</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${s.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                                            {s.is_active ? 'Aktif' : 'Nonaktif'}
                                                        </span>
                                                    </td>
                                                    {canManage && (
                                                        <td className="px-4 py-3 text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditSubjectModal(s)}
                                                                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-900"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDeleteSubject(s)}
                                                                    className="text-xs font-semibold text-red-600 hover:text-red-900"
                                                                >
                                                                    Hapus
                                                                </button>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            {subjectTotalItems > 0 && (
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-100 px-4 py-3">
                                    <span className="text-xs text-gray-500">
                                        Halaman <strong className="text-gray-800">{subjectSafePage}</strong> dari{' '}
                                        <strong className="text-gray-800">{subjectTotalPages}</strong>
                                    </span>

                                    {subjectTotalPages > 1 && (
                                        <div className="flex flex-wrap items-center gap-1">
                                            <button
                                                type="button"
                                                disabled={subjectSafePage <= 1}
                                                onClick={() => setSubjectPage((p) => Math.max(1, p - 1))}
                                                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                &laquo; Sebelumnya
                                            </button>

                                            {Array.from({ length: subjectTotalPages }, (_, i) => i + 1)
                                                .filter(
                                                    (page) =>
                                                        page === 1 ||
                                                        page === subjectTotalPages ||
                                                        Math.abs(page - subjectSafePage) <= 1
                                                )
                                                .reduce<Array<number | 'ellipsis'>>((acc, page, idx, arr) => {
                                                    if (idx > 0 && page - arr[idx - 1] > 1) {
                                                        acc.push('ellipsis');
                                                    }
                                                    acc.push(page);
                                                    return acc;
                                                }, [])
                                                .map((entry, idx) =>
                                                    entry === 'ellipsis' ? (
                                                        <span key={`subj-ellipsis-${idx}`} className="px-1.5 text-xs text-gray-400">
                                                            ...
                                                        </span>
                                                    ) : (
                                                        <button
                                                            key={entry}
                                                            type="button"
                                                            onClick={() => setSubjectPage(entry)}
                                                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                                                entry === subjectSafePage
                                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                                    : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            {entry}
                                                        </button>
                                                    )
                                                )}

                                            <button
                                                type="button"
                                                disabled={subjectSafePage >= subjectTotalPages}
                                                onClick={() => setSubjectPage((p) => Math.min(subjectTotalPages, p + 1))}
                                                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                Berikutnya &raquo;
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* TAB: KATEGORI KURIKULUM (WAJIB, LIFESKILL, DLL) */}
                {activeTab === 'curriculum_categories' && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">Kategori Kurikulum</h3>
                                <p className="text-xs text-gray-500">
                                    Kelompok utama di bawah Kurikulum (contoh: Wajib, Lifeskill) sebelum Kategori Mapel (Matematika, IPA, IPS).
                                </p>
                            </div>
                            {canManage && (
                                <PrimaryButton type="button" onClick={openCreateCurriculumCategoryModal}>
                                    + Tambah Kategori Kurikulum
                                </PrimaryButton>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs text-gray-700">
                                <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3">Urutan</th>
                                        <th className="px-4 py-3">Kode</th>
                                        <th className="px-4 py-3">Nama Kategori Kurikulum</th>
                                        <th className="px-4 py-3">Kurikulum</th>
                                        <th className="px-4 py-3">Kategori Mapel</th>
                                        <th className="px-4 py-3">Status</th>
                                        {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {curriculumCategories.length === 0 ? (
                                        <tr>
                                            <td colSpan={canManage ? 7 : 6} className="text-center py-12 text-gray-400">
                                                Belum ada kategori kurikulum (misal: Wajib, Lifeskill). Klik "+ Tambah Kategori Kurikulum".
                                            </td>
                                        </tr>
                                    ) : (
                                        curriculumCategories.map((cc) => (
                                            <tr key={cc.id} className="hover:bg-gray-50/70 transition">
                                                <td className="px-4 py-3 font-mono text-gray-400">{cc.order}</td>
                                                <td className="px-4 py-3 font-bold text-gray-900 font-mono">{cc.code}</td>
                                                <td className="px-4 py-3 font-semibold text-gray-900">{cc.name}</td>
                                                <td className="px-4 py-3 text-gray-500">{cc.curriculum?.name || 'Semua Kurikulum'}</td>
                                                <td className="px-4 py-3">
                                                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                                                        {cc.subject_categories_count ?? 0} Kategori Mapel
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${cc.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                                        {cc.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                {canManage && (
                                                    <td className="px-4 py-3 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditCurriculumCategoryModal(cc)}
                                                                className="text-xs font-semibold text-indigo-600 hover:text-indigo-900"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDeleteCurriculumCategory(cc)}
                                                                className="text-xs font-semibold text-red-600 hover:text-red-900"
                                                            >
                                                                Hapus
                                                            </button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 3: KATEGORI MAPEL */}
                {activeTab === 'categories' && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">Kategori Mata Pelajaran Cabang</h3>
                                <p className="text-xs text-gray-500">
                                    Kelompokkan mata pelajaran cabang ini (misal: Pelajaran Umum, Lifeskill, Kejuruan, Coding, Tahfidz).
                                </p>
                            </div>
                            {canManage && (
                                <PrimaryButton type="button" onClick={openCreateCategoryModal}>
                                    + Tambah Kategori
                                </PrimaryButton>
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <input
                                type="text"
                                value={categorySearch}
                                onChange={(e) => {
                                    setCategorySearch(e.target.value);
                                    setCategoryPage(1);
                                }}
                                placeholder="Cari kode, nama kategori, atau deskripsi..."
                                className="w-full sm:w-80 rounded-lg border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <div className="flex flex-wrap items-center gap-3">
                                <label className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                                    <span>Tampilkan:</span>
                                    <select
                                        value={categoryPerPage}
                                        onChange={(e) => {
                                            setCategoryPerPage(Number(e.target.value));
                                            setCategoryPage(1);
                                        }}
                                        className="rounded-lg border-gray-300 py-1 pl-2 pr-7 text-xs font-semibold text-gray-700 focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        <option value={10}>10</option>
                                        <option value={25}>25</option>
                                        <option value={50}>50</option>
                                        <option value={100}>100</option>
                                        <option value={0}>Semua</option>
                                    </select>
                                </label>
                                <span className="text-xs text-gray-500">
                                    Menampilkan <strong className="text-gray-800">{categoryShowingFrom}–{categoryShowingTo}</strong> dari{' '}
                                    <strong className="text-gray-800">{categoryTotalItems}</strong> kategori
                                </span>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs text-gray-700">
                                <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3">Urutan</th>
                                        <th className="px-4 py-3">Kode</th>
                                        <th className="px-4 py-3">Nama Kategori</th>
                                        <th className="px-4 py-3">Kategori Kurikulum</th>
                                        <th className="px-4 py-3">Deskripsi</th>
                                        <th className="px-4 py-3">Jumlah Mapel</th>
                                        <th className="px-4 py-3">Status</th>
                                        {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {paginatedCategories.length === 0 ? (
                                        <tr>
                                            <td colSpan={canManage ? 8 : 7} className="text-center py-12 text-gray-400">
                                                Belum ada kategori mata pelajaran yang sesuai di cabang ini.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedCategories.map((c) => (
                                            <tr key={c.id} className="hover:bg-gray-50/70 transition">
                                                <td className="px-4 py-3 font-mono text-gray-400">{c.order}</td>
                                                <td className="px-4 py-3 font-bold text-gray-900 font-mono">{c.code}</td>
                                                <td className="px-4 py-3 font-semibold text-gray-900">{c.name}</td>
                                                <td className="px-4 py-3">
                                                    {c.curriculum_category ? (
                                                        <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
                                                            {c.curriculum_category.name}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{c.description || '-'}</td>
                                                <td className="px-4 py-3">
                                                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                                                        {c.subjects_count ?? 0} Mapel
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${c.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                                        {c.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </td>
                                                {canManage && (
                                                    <td className="px-4 py-3 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditCategoryModal(c)}
                                                                className="text-xs font-semibold text-indigo-600 hover:text-indigo-900"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDeleteCategory(c)}
                                                                className="text-xs font-semibold text-red-600 hover:text-red-900"
                                                            >
                                                                Hapus
                                                            </button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {categoryTotalItems > 0 && (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-100 pt-3">
                                <span className="text-xs text-gray-500">
                                    Halaman <strong className="text-gray-800">{categorySafePage}</strong> dari{' '}
                                    <strong className="text-gray-800">{categoryTotalPages}</strong>
                                </span>

                                {categoryTotalPages > 1 && (
                                    <div className="flex flex-wrap items-center gap-1">
                                        <button
                                            type="button"
                                            disabled={categorySafePage <= 1}
                                            onClick={() => setCategoryPage((p) => Math.max(1, p - 1))}
                                            className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            &laquo; Sebelumnya
                                        </button>

                                        {Array.from({ length: categoryTotalPages }, (_, i) => i + 1)
                                            .filter(
                                                (page) =>
                                                    page === 1 ||
                                                    page === categoryTotalPages ||
                                                    Math.abs(page - categorySafePage) <= 1
                                            )
                                            .reduce<Array<number | 'ellipsis'>>((acc, page, idx, arr) => {
                                                if (idx > 0 && page - arr[idx - 1] > 1) {
                                                    acc.push('ellipsis');
                                                }
                                                acc.push(page);
                                                return acc;
                                            }, [])
                                            .map((entry, idx) =>
                                                entry === 'ellipsis' ? (
                                                    <span key={`cat-ellipsis-${idx}`} className="px-1.5 text-xs text-gray-400">
                                                        ...
                                                    </span>
                                                ) : (
                                                    <button
                                                        key={entry}
                                                        type="button"
                                                        onClick={() => setCategoryPage(entry)}
                                                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                                            entry === categorySafePage
                                                                ? 'bg-indigo-600 text-white shadow-sm'
                                                                : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                                                        }`}
                                                    >
                                                        {entry}
                                                    </button>
                                                )
                                            )}

                                        <button
                                            type="button"
                                            disabled={categorySafePage >= categoryTotalPages}
                                            onClick={() => setCategoryPage((p) => Math.min(categoryTotalPages, p + 1))}
                                            className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Berikutnya &raquo;
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 4: LEVEL KESULITAN MATERI */}
                {activeTab === 'difficulty_levels' && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">Master Level Kesulitan Materi Ajar</h3>
                                <p className="text-xs text-gray-500">
                                    Label dan tingkatan kesulitan berjenjang (Mudah, Sedang, Sulit / HOTS, Pengayaan) yang digunakan guru saat mengunggah materi & latihan.
                                </p>
                            </div>
                            {canManage && (
                                <div className="flex items-center gap-2">
                                    {difficultyLevels.length === 0 && (
                                        <SecondaryButton type="button" onClick={() => {
                                            if (confirm('Buat 4 preset level kesulitan materi standar?')) {
                                                router.post(route('material-difficulty-levels.seed-defaults'), {
                                                    school_branch_id: currentBranchId,
                                                }, { preserveScroll: true });
                                            }
                                        }}>
                                            ⚡ Buat Preset Standar
                                        </SecondaryButton>
                                    )}
                                    <PrimaryButton type="button" onClick={openCreateDifficultyModal}>
                                        + Tambah Level
                                    </PrimaryButton>
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                            {difficultyLevels.length === 0 ? (
                                <div className="col-span-full text-center py-12 text-gray-400">
                                    Belum ada level kesulitan materi di cabang ini. Klik "⚡ Buat Preset Standar" untuk mengisi otomatis 4 level umum.
                                </div>
                            ) : (
                                difficultyLevels.map((lvl) => (
                                    <div
                                        key={lvl.id}
                                        className="rounded-xl border border-gray-200 p-4 bg-white shadow-sm hover:shadow transition flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getColorBadgeClass(lvl.color_badge)}`}>
                                                    Tier #{lvl.rank_order}
                                                </span>
                                                <span className="text-[11px] font-mono text-gray-400">{lvl.code}</span>
                                            </div>
                                            <h4 className="mt-2.5 text-sm font-bold text-gray-900">{lvl.name}</h4>
                                            <p className="mt-1 text-xs text-gray-500 line-clamp-3">
                                                {lvl.description || 'Tidak ada deskripsi panduan.'}
                                            </p>
                                        </div>

                                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                                            <span className="text-gray-400">{lvl.items_count ?? 0} item ajar</span>
                                            {canManage && (
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditDifficultyModal(lvl)}
                                                        className="font-semibold text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (confirm(`Hapus level kesulitan "${lvl.name}"?`)) {
                                                                router.delete(route('material-difficulty-levels.destroy', lvl.id), {
                                                                    preserveScroll: true,
                                                                });
                                                            }
                                                        }}
                                                        className="font-semibold text-red-600 hover:text-red-900"
                                                    >
                                                        Hapus
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 5: TINGKATAN KELAS CABANG */}
                {/* TAB 6: KOMPETENSI & SPESIALISASI GURU */}
                {activeTab === 'teacher_competencies' && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">6. Pengaturan Kompetensi &amp; Spesialisasi Guru</h3>
                                <p className="text-xs text-gray-500">
                                    Hubungkan guru dengan mata pelajaran, tingkatan kelas, topik/level materi yang dikuasai, serta gaya mengajarnya.
                                </p>
                            </div>
                            <input
                                type="text"
                                value={teacherSearch}
                                onChange={(e) => setTeacherSearch(e.target.value)}
                                placeholder="Cari nama guru atau spesialisasi..."
                                className="w-full sm:w-64 rounded-lg border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs text-gray-700">
                                <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3">Nama Guru</th>
                                        <th className="px-4 py-3">Mata Pelajaran Diampu</th>
                                        <th className="px-4 py-3">Tingkatan</th>
                                        <th className="px-4 py-3">Spesialisasi / Gaya Mengajar</th>
                                        {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {teachers
                                        .filter((t) => {
                                            const q = teacherSearch.trim().toLowerCase();
                                            if (!q) return true;
                                            return (
                                                t.name.toLowerCase().includes(q) ||
                                                (t.specialization_notes || '').toLowerCase().includes(q)
                                            );
                                        })
                                        .map((t) => (
                                            <tr key={t.id} className="hover:bg-gray-50/70 transition">
                                                <td className="px-4 py-3">
                                                    <div className="font-bold text-gray-900">{t.name}</div>
                                                    <div className="text-[11px] text-gray-400">NIP: {t.nip || '-'}</div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    {t.subjects && t.subjects.length > 0 ? (
                                                        <div className="flex flex-wrap gap-1">
                                                            {t.subjects.map((s) => (
                                                                <span key={s.id} className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                                                    {s.name}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400 italic">Belum diatur</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {t.grade_levels && t.grade_levels.length > 0 ? (
                                                        <div className="flex flex-wrap gap-1">
                                                            {t.grade_levels.map((g) => (
                                                                <span key={g.id} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                                                    {g.name}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-gray-600 max-w-xs">
                                                    {t.specialization_notes || (t.teaching_styles && t.teaching_styles.length > 0 ? t.teaching_styles.join(', ') : '-')}
                                                </td>
                                                {canManage && (
                                                    <td className="px-4 py-3 text-right">
                                                        <PrimaryButton
                                                            type="button"
                                                            onClick={() => setCompetencyTeacher(t)}
                                                            className="text-[11px] px-3 py-1.5"
                                                        >
                                                            Atur Kompetensi
                                                        </PrimaryButton>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

            </div>

            {(showCurriculumModal ||
                showSubjectModal ||
                showCurriculumCategoryModal ||
                showCategoryModal ||
                showTopicModal ||
                showLevelModal ||
                showModuleModal ||
                showDifficultyModal ||
                Boolean(competencyTeacher)) && (
                <Suspense fallback={null}>
                    <CurriculumModals
                        curriculums={curriculums}
                        curriculumCategories={curriculumCategories}
                        categories={categories}
                        subjectTypes={subjectTypes}
                        gradeLevels={gradeLevels}
                        schoolClasses={schoolClasses}
                        allSubjectsWithTopics={allSubjectsWithTopics}
                        showCurriculumModal={showCurriculumModal}
                        setShowCurriculumModal={setShowCurriculumModal}
                        curriculumForm={curriculumForm}
                        showSubjectModal={showSubjectModal}
                        setShowSubjectModal={setShowSubjectModal}
                        editingSubject={editingSubject}
                        subjectForm={subjectForm}
                        submitSubject={submitSubject}
                        bulkGenerateMode={bulkGenerateMode}
                        setBulkGenerateMode={setBulkGenerateMode}
                        selectedBulkClassIds={selectedBulkClassIds}
                        setSelectedBulkClassIds={setSelectedBulkClassIds}
                        bulkItems={bulkItems}
                        setBulkItems={setBulkItems}
                        bulkErrors={bulkErrors}
                        bulkSubmitting={bulkSubmitting}
                        regenerateBulkItems={regenerateBulkItems}
                        toggleBulkClassSelection={toggleBulkClassSelection}
                        toggleGradeSelection={toggleGradeSelection}
                        selectedSubjectCurrCatId={selectedSubjectCurrCatId}
                        setSelectedSubjectCurrCatId={setSelectedSubjectCurrCatId}
                        filteredCurrCatsForSubject={filteredCurrCatsForSubject}
                        filteredCategoriesForSubject={filteredCategoriesForSubject}
                        customSubjectTypeMode={customSubjectTypeMode}
                        setCustomSubjectTypeMode={setCustomSubjectTypeMode}
                        showCurriculumCategoryModal={showCurriculumCategoryModal}
                        setShowCurriculumCategoryModal={setShowCurriculumCategoryModal}
                        editingCurriculumCategory={editingCurriculumCategory}
                        curriculumCategoryForm={curriculumCategoryForm}
                        submitCurriculumCategory={submitCurriculumCategory}
                        showCategoryModal={showCategoryModal}
                        setShowCategoryModal={setShowCategoryModal}
                        editingCategory={editingCategory}
                        categoryForm={categoryForm}
                        submitCategory={submitCategory}
                        showTopicModal={showTopicModal}
                        setShowTopicModal={setShowTopicModal}
                        editingTopic={editingTopic}
                        topicForm={topicForm}
                        submitTopic={submitTopic}
                        showLevelModal={showLevelModal}
                        setShowLevelModal={setShowLevelModal}
                        editingLevel={editingLevel}
                        targetTopicForLevel={targetTopicForLevel}
                        levelForm={levelForm}
                        submitLevel={submitLevel}
                        showModuleModal={showModuleModal}
                        setShowModuleModal={setShowModuleModal}
                        editingModule={editingModule}
                        targetTopicForModule={targetTopicForModule}
                        moduleForm={moduleForm}
                        submitModule={submitModule}
                        showDifficultyModal={showDifficultyModal}
                        setShowDifficultyModal={setShowDifficultyModal}
                        editingDifficulty={editingDifficulty}
                        difficultyForm={difficultyForm}
                        submitDifficulty={submitDifficulty}
                        competencyTeacher={competencyTeacher}
                        setCompetencyTeacher={setCompetencyTeacher}
                    />
                </Suspense>
            )}
        </AuthenticatedLayout>
    );
}

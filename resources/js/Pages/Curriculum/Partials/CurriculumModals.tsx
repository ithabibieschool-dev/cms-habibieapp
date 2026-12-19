import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import TeacherCompetencyModal from '@/Pages/Employee/Partials/TeacherCompetencyModal';
import {
    Curriculum,
    CurriculumCategory,
    Employee,
    GradeLevel,
    MaterialDifficultyLevel,
    Subject,
    SubjectCategory,
    SubjectTopic,
    SubjectTopicModule,
    SubjectTypeItem,
    TopicLevel,
} from '@/types';
import React, { FormEventHandler } from 'react';

interface BulkSubjectItem {
    school_class_id: number;
    class_name: string;
    code: string;
    name: string;
}

interface CurriculumModalsProps {
    curriculums: Curriculum[];
    curriculumCategories: CurriculumCategory[];
    categories: SubjectCategory[];
    subjectTypes: SubjectTypeItem[];
    gradeLevels: GradeLevel[];
    schoolClasses: Array<{ id: number; name: string }>;
    allSubjectsWithTopics: Subject[];

    showCurriculumModal: boolean;
    setShowCurriculumModal: (v: boolean) => void;
    curriculumForm: any;

    showSubjectModal: boolean;
    setShowSubjectModal: (v: boolean) => void;
    editingSubject: Subject | null;
    subjectForm: any;
    submitSubject: FormEventHandler;
    bulkGenerateMode: boolean;
    setBulkGenerateMode: (v: boolean) => void;
    selectedBulkClassIds: number[];
    setSelectedBulkClassIds: (ids: number[]) => void;
    bulkItems: BulkSubjectItem[];
    setBulkItems: (items: BulkSubjectItem[]) => void;
    bulkErrors: Record<string, string>;
    bulkSubmitting: boolean;
    regenerateBulkItems: (classIds: number[], preserveEdits: boolean) => void;
    toggleBulkClassSelection: (classId: number) => void;
    toggleGradeSelection: (gradeId: number) => void;
    selectedSubjectCurrCatId: number | null;
    setSelectedSubjectCurrCatId: (id: number | null) => void;
    filteredCurrCatsForSubject: CurriculumCategory[];
    filteredCategoriesForSubject: SubjectCategory[];
    customSubjectTypeMode: boolean;
    setCustomSubjectTypeMode: (v: boolean) => void;

    showCurriculumCategoryModal: boolean;
    setShowCurriculumCategoryModal: (v: boolean) => void;
    editingCurriculumCategory: CurriculumCategory | null;
    curriculumCategoryForm: any;
    submitCurriculumCategory: FormEventHandler;

    showCategoryModal: boolean;
    setShowCategoryModal: (v: boolean) => void;
    editingCategory: SubjectCategory | null;
    categoryForm: any;
    submitCategory: FormEventHandler;

    showTopicModal: boolean;
    setShowTopicModal: (v: boolean) => void;
    editingTopic: SubjectTopic | null;
    topicForm: any;
    submitTopic: FormEventHandler;

    showLevelModal: boolean;
    setShowLevelModal: (v: boolean) => void;
    editingLevel: TopicLevel | null;
    targetTopicForLevel: SubjectTopic | null;
    levelForm: any;
    submitLevel: FormEventHandler;

    showModuleModal: boolean;
    setShowModuleModal: (v: boolean) => void;
    editingModule: SubjectTopicModule | null;
    targetTopicForModule: SubjectTopic | null;
    moduleForm: any;
    submitModule: FormEventHandler;

    showDifficultyModal: boolean;
    setShowDifficultyModal: (v: boolean) => void;
    editingDifficulty: MaterialDifficultyLevel | null;
    difficultyForm: any;
    submitDifficulty: FormEventHandler;

    competencyTeacher: Employee | null;
    setCompetencyTeacher: (emp: Employee | null) => void;
}

export default function CurriculumModals({
    curriculums,
    curriculumCategories,
    categories,
    subjectTypes,
    gradeLevels,
    schoolClasses,
    allSubjectsWithTopics,
    showCurriculumModal,
    setShowCurriculumModal,
    curriculumForm,
    showSubjectModal,
    setShowSubjectModal,
    editingSubject,
    subjectForm,
    submitSubject,
    bulkGenerateMode,
    setBulkGenerateMode,
    selectedBulkClassIds,
    setSelectedBulkClassIds,
    bulkItems,
    setBulkItems,
    bulkErrors,
    bulkSubmitting,
    regenerateBulkItems,
    toggleBulkClassSelection,
    toggleGradeSelection,
    selectedSubjectCurrCatId,
    setSelectedSubjectCurrCatId,
    filteredCurrCatsForSubject,
    filteredCategoriesForSubject,
    customSubjectTypeMode,
    setCustomSubjectTypeMode,
    showCurriculumCategoryModal,
    setShowCurriculumCategoryModal,
    editingCurriculumCategory,
    curriculumCategoryForm,
    submitCurriculumCategory,
    showCategoryModal,
    setShowCategoryModal,
    editingCategory,
    categoryForm,
    submitCategory,
    showTopicModal,
    setShowTopicModal,
    editingTopic,
    topicForm,
    submitTopic,
    showLevelModal,
    setShowLevelModal,
    editingLevel,
    targetTopicForLevel,
    levelForm,
    submitLevel,
    showModuleModal,
    setShowModuleModal,
    editingModule,
    targetTopicForModule,
    moduleForm,
    submitModule,
    showDifficultyModal,
    setShowDifficultyModal,
    editingDifficulty,
    difficultyForm,
    submitDifficulty,
    competencyTeacher,
    setCompetencyTeacher,
}: CurriculumModalsProps) {
    return (
        <>
            {/* Modal: Kurikulum Baru */}
            <Modal show={showCurriculumModal} onClose={() => setShowCurriculumModal(false)} maxWidth="md">
                <form onSubmit={(e) => {
                    e.preventDefault();
                    curriculumForm.post(route('curriculum.store'), {
                        onSuccess: () => {
                            curriculumForm.reset();
                            setShowCurriculumModal(false);
                        },
                    });
                }} className="p-6">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        Tambah Kurikulum Baru
                    </h3>
                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel htmlFor="curr_name" value="Nama Kurikulum" />
                            <TextInput
                                id="curr_name"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Contoh: Kurikulum Merdeka 2026"
                                value={curriculumForm.data.name}
                                onChange={(e) => curriculumForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={curriculumForm.errors.name} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="curr_code" value="Kode Singkatan" />
                            <TextInput
                                id="curr_code"
                                type="text"
                                className="mt-1 block w-full uppercase"
                                placeholder="Contoh: KM-26"
                                value={curriculumForm.data.code}
                                onChange={(e) => curriculumForm.setData('code', e.target.value)}
                                required
                            />
                            <InputError message={curriculumForm.errors.code} className="mt-1" />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-2 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowCurriculumModal(false)}>Batal</SecondaryButton>
                        <PrimaryButton disabled={curriculumForm.processing}>Simpan Kurikulum</PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal: Tambah / Edit Mata Pelajaran */}
            <Modal
                show={showSubjectModal}
                onClose={() => setShowSubjectModal(false)}
                maxWidth={!editingSubject && bulkGenerateMode ? '2xl' : 'lg'}
            >
                <form onSubmit={submitSubject} className="p-6">
                    <div className="flex flex-col gap-2 border-b border-gray-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
                        <h3 className="text-base font-bold text-gray-900">
                            {editingSubject ? 'Ubah Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
                        </h3>
                        {!editingSubject && (
                            <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-[11px] font-semibold">
                                <button
                                    type="button"
                                    onClick={() => setBulkGenerateMode(false)}
                                    className={`rounded-md px-2.5 py-1 transition ${
                                        !bulkGenerateMode
                                            ? 'bg-white text-indigo-700 shadow-sm'
                                            : 'text-gray-600 hover:text-gray-900'
                                    }`}
                                >
                                    1 Mapel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setBulkGenerateMode(true);
                                        const allClassIds = schoolClasses.map((cls) => cls.id);
                                        const targetIds =
                                            selectedBulkClassIds.length > 0 ? selectedBulkClassIds : allClassIds;
                                        setSelectedBulkClassIds(targetIds);
                                        regenerateBulkItems(targetIds, false);
                                    }}
                                    className={`rounded-md px-2.5 py-1 transition ${
                                        bulkGenerateMode
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'text-gray-600 hover:text-gray-900'
                                    }`}
                                >
                                    Generate Per Rombel ({schoolClasses.length})
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <InputLabel htmlFor="subj_curriculum" value="1. Kurikulum Terkait" />
                            <select
                                id="subj_curriculum"
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={subjectForm.data.curriculum_id || ''}
                                onChange={(e) => {
                                    const nextCurrId = e.target.value ? parseInt(e.target.value, 10) : null;
                                    const nextCurrCats = curriculumCategories.filter(
                                        (cc) => !nextCurrId || !cc.curriculum_id || cc.curriculum_id === nextCurrId
                                    );
                                    const nextCurrCatId = nextCurrCats[0]?.id || null;
                                    const nextSubjCats = categories.filter((c) =>
                                        nextCurrCatId ? c.curriculum_category_id === nextCurrCatId : true
                                    );
                                    setSelectedSubjectCurrCatId(nextCurrCatId);
                                    subjectForm.setData((prev: any) => ({
                                        ...prev,
                                        curriculum_id: nextCurrId,
                                        subject_category_id: nextSubjCats[0]?.id || null,
                                    }));
                                }}
                            >
                                <option value="">Universal / Tanpa Kurikulum</option>
                                {curriculums.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({c.code})
                                    </option>
                                ))}
                            </select>
                            <InputError message={subjectForm.errors.curriculum_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="subj_curr_cat" value="2. Kategori Kurikulum" />
                            <select
                                id="subj_curr_cat"
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={selectedSubjectCurrCatId || ''}
                                onChange={(e) => {
                                    const nextCurrCatId = e.target.value ? parseInt(e.target.value, 10) : null;
                                    setSelectedSubjectCurrCatId(nextCurrCatId);
                                    const nextSubjCats = categories.filter((c) =>
                                        nextCurrCatId ? c.curriculum_category_id === nextCurrCatId : true
                                    );
                                    subjectForm.setData('subject_category_id', nextSubjCats[0]?.id || null);
                                }}
                            >
                                <option value="">Semua Kategori Kurikulum</option>
                                {filteredCurrCatsForSubject.map((cc) => (
                                    <option key={cc.id} value={cc.id}>
                                        {cc.name} ({cc.code})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="subj_category" value="3. Kategori Mata Pelajaran" />
                            <select
                                id="subj_category"
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={subjectForm.data.subject_category_id || ''}
                                onChange={(e) =>
                                    subjectForm.setData(
                                        'subject_category_id',
                                        e.target.value ? parseInt(e.target.value, 10) : null
                                    )
                                }
                            >
                                <option value="">Tanpa Kategori (Umum)</option>
                                {filteredCategoriesForSubject.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({c.code})
                                    </option>
                                ))}
                            </select>
                            <InputError message={subjectForm.errors.subject_category_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="subj_code"
                                value={bulkGenerateMode ? 'Prefix Kode Dasar' : 'Kode Mapel'}
                            />
                            <TextInput
                                id="subj_code"
                                type="text"
                                className="mt-1 block w-full uppercase"
                                placeholder={bulkGenerateMode ? 'Contoh: MTK (akan jadi MTK-1-3, dst)' : 'Contoh: MTK-01'}
                                value={subjectForm.data.code}
                                onChange={(e) => subjectForm.setData('code', e.target.value)}
                                required={!bulkGenerateMode}
                            />
                            <InputError message={subjectForm.errors.code} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="subj_name"
                                value={bulkGenerateMode ? 'Nama Dasar Mata Pelajaran' : 'Nama Mata Pelajaran'}
                            />
                            <TextInput
                                id="subj_name"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder={
                                    bulkGenerateMode
                                        ? 'Contoh: Matematika (otomatis + nama kelas)'
                                        : 'Contoh: Matematika Peminatan'
                                }
                                value={subjectForm.data.name}
                                onChange={(e) => subjectForm.setData('name', e.target.value)}
                                required={!bulkGenerateMode}
                            />
                            <InputError message={subjectForm.errors.name} className="mt-1" />
                        </div>

                        <div>
                            <div className="flex items-center justify-between">
                                <InputLabel htmlFor="subj_type" value="Tipe Mapel" />
                                <button
                                    type="button"
                                    onClick={() => {
                                        const next = !customSubjectTypeMode;
                                        setCustomSubjectTypeMode(next);
                                        if (next) {
                                            subjectForm.setData('type', '');
                                        } else {
                                            subjectForm.setData('type', subjectTypes[0]?.code ?? 'wajib');
                                        }
                                    }}
                                    className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                                >
                                    {customSubjectTypeMode ? 'Pilih dari daftar' : '+ Tipe Custom'}
                                </button>
                            </div>
                            {customSubjectTypeMode ? (
                                <TextInput
                                    id="subj_type"
                                    type="text"
                                    className="mt-1 block w-full"
                                    placeholder="Ketik tipe mapel custom, misal: Lifeskill"
                                    value={subjectForm.data.type}
                                    onChange={(e) => subjectForm.setData('type', e.target.value)}
                                    required
                                />
                            ) : (
                                <select
                                    id="subj_type"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={subjectForm.data.type}
                                    onChange={(e) => subjectForm.setData('type', e.target.value)}
                                    required
                                >
                                    {subjectTypes.length > 0 ? (
                                        subjectTypes.map((st) => (
                                            <option key={st.id} value={st.code}>
                                                {st.name}
                                            </option>
                                        ))
                                    ) : (
                                        <>
                                            <option value="wajib">Wajib</option>
                                            <option value="pilihan">Pilihan</option>
                                            <option value="muatan_lokal">Muatan Lokal</option>
                                            <option value="mandiri_iep">Homeschooling / IEP Mandiri</option>
                                        </>
                                    )}
                                    {subjectForm.data.type &&
                                        !subjectTypes.some((st) => st.code === subjectForm.data.type) && (
                                            <option value={subjectForm.data.type}>
                                                {subjectForm.data.type}
                                            </option>
                                        )}
                                </select>
                            )}
                            <InputError message={subjectForm.errors.type} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="subj_hours" value="Jam / Minggu" />
                            <TextInput
                                id="subj_hours"
                                type="number"
                                min={1}
                                max={20}
                                className="mt-1 block w-full"
                                value={subjectForm.data.hours_per_week}
                                onChange={(e) =>
                                    subjectForm.setData('hours_per_week', parseInt(e.target.value, 10) || 1)
                                }
                                required
                            />
                        </div>

                        <div className="sm:col-span-2 pt-2 border-t border-gray-100">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-gray-700">
                                    {!editingSubject && bulkGenerateMode
                                        ? 'Pilih Kelas (Rombongan Belajar) yang Akan Dibuatkan Mapel:'
                                        : 'Berlaku untuk Tingkatan Cabang Ini:'}
                                </span>
                                {!editingSubject && bulkGenerateMode && (
                                    <div className="flex items-center gap-2 text-[11px]">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const allIds = schoolClasses.map((cls) => cls.id);
                                                setSelectedBulkClassIds(allIds);
                                                regenerateBulkItems(allIds, true);
                                            }}
                                            className="font-semibold text-indigo-600 hover:text-indigo-800"
                                        >
                                            Pilih Semua
                                        </button>
                                        <span className="text-gray-300">|</span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedBulkClassIds([]);
                                                setBulkItems([]);
                                            }}
                                            className="font-semibold text-gray-500 hover:text-gray-700"
                                        >
                                            Kosongkan
                                        </button>
                                        <span className="text-gray-300">|</span>
                                        <button
                                            type="button"
                                            onClick={() => regenerateBulkItems(selectedBulkClassIds, false)}
                                            className="rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700 hover:bg-indigo-100"
                                        >
                                            Terapkan Prefix &amp; Nama ke Semua
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 max-h-36 overflow-y-auto p-1 border border-gray-100 rounded-lg">
                                {!editingSubject && bulkGenerateMode ? (
                                    schoolClasses.length === 0 ? (
                                        <div className="col-span-full py-3 text-center text-xs text-gray-500">
                                            Belum ada rombongan belajar aktif pada cabang / tahun ajaran ini.
                                        </div>
                                    ) : (
                                        schoolClasses.map((cls) => {
                                            const isChecked = selectedBulkClassIds.includes(cls.id);
                                            return (
                                                <label
                                                    key={cls.id}
                                                    className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer hover:text-gray-900"
                                                >
                                                    <Checkbox
                                                        checked={isChecked}
                                                        onChange={() => toggleBulkClassSelection(cls.id)}
                                                    />
                                                    <span>{cls.name}</span>
                                                </label>
                                            );
                                        })
                                    )
                                ) : (
                                    gradeLevels.map((g) => {
                                        const isChecked = subjectForm.data.grade_level_ids.includes(g.id);
                                        return (
                                            <label
                                                key={g.id}
                                                className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer hover:text-gray-900"
                                            >
                                                <Checkbox
                                                    checked={isChecked}
                                                    onChange={() => toggleGradeSelection(g.id)}
                                                />
                                                <span>{g.name}</span>
                                            </label>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        {!editingSubject && bulkGenerateMode && (
                            <div className="sm:col-span-2 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="text-xs font-bold text-indigo-900">
                                            Daftar Mapel yang Akan Digenerate ({bulkItems.length})
                                        </h4>
                                        <p className="text-[11px] text-indigo-700/80">
                                            Kode dan nama tiap rombongan belajar dapat diedit manual sebelum disimpan.
                                        </p>
                                    </div>
                                </div>
                                {bulkErrors.items && (
                                    <p className="text-xs font-medium text-rose-600">{bulkErrors.items}</p>
                                )}
                                {bulkItems.length === 0 ? (
                                    <div className="rounded-lg border border-dashed border-indigo-200 bg-white py-4 text-center text-xs text-gray-500">
                                        Centang minimal satu rombongan belajar di atas untuk meng-generate daftar mapel.
                                    </div>
                                ) : (
                                    <div className="max-h-56 overflow-y-auto rounded-lg border border-indigo-100 bg-white">
                                        <table className="w-full text-left text-xs">
                                            <thead className="bg-indigo-50/70 text-[11px] font-semibold text-indigo-900">
                                                <tr>
                                                    <th className="px-3 py-2">Rombongan Belajar</th>
                                                    <th className="px-3 py-2">Kode Mapel (Editable)</th>
                                                    <th className="px-3 py-2">Nama Mapel</th>
                                                    <th className="px-2 py-2 text-right">Hapus</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {bulkItems.map((item, idx) => (
                                                    <tr key={item.school_class_id}>
                                                        <td className="px-3 py-2 font-medium text-gray-700 whitespace-nowrap">
                                                            {item.class_name}
                                                        </td>
                                                        <td className="px-3 py-1.5">
                                                            <input
                                                                type="text"
                                                                value={item.code}
                                                                onChange={(e) => {
                                                                    const next = [...bulkItems];
                                                                    next[idx] = {
                                                                        ...next[idx],
                                                                        code: e.target.value.toUpperCase(),
                                                                    };
                                                                    setBulkItems(next);
                                                                }}
                                                                className="w-full rounded border-gray-300 px-2 py-1 font-mono text-xs uppercase focus:border-indigo-500 focus:ring-indigo-500"
                                                                required
                                                            />
                                                            {bulkErrors[`items.${idx}.code`] && (
                                                                <p className="mt-0.5 text-[10px] text-rose-600">
                                                                    {bulkErrors[`items.${idx}.code`]}
                                                                </p>
                                                            )}
                                                        </td>
                                                        <td className="px-3 py-1.5">
                                                            <input
                                                                type="text"
                                                                value={item.name}
                                                                onChange={(e) => {
                                                                    const next = [...bulkItems];
                                                                    next[idx] = { ...next[idx], name: e.target.value };
                                                                    setBulkItems(next);
                                                                }}
                                                                className="w-full rounded border-gray-300 px-2 py-1 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                                                required
                                                            />
                                                            {bulkErrors[`items.${idx}.name`] && (
                                                                <p className="mt-0.5 text-[10px] text-rose-600">
                                                                    {bulkErrors[`items.${idx}.name`]}
                                                                </p>
                                                            )}
                                                        </td>
                                                        <td className="px-2 py-1.5 text-right">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toggleBulkClassSelection(item.school_class_id)
                                                                }
                                                                className="rounded px-1.5 py-0.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                                                                title="Hapus dari daftar"
                                                            >
                                                                &times;
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex justify-end gap-2.5 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowSubjectModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            disabled={
                                bulkGenerateMode
                                    ? bulkSubmitting || bulkItems.length === 0
                                    : subjectForm.processing
                            }
                        >
                            {bulkGenerateMode
                                ? bulkSubmitting
                                    ? 'Menggenerate...'
                                    : `Generate ${bulkItems.length} Mapel`
                                : subjectForm.processing
                                ? 'Menyimpan...'
                                : 'Simpan Mapel'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal: Tambah / Edit Kategori Kurikulum */}
            <Modal show={showCurriculumCategoryModal} onClose={() => setShowCurriculumCategoryModal(false)} maxWidth="md">
                <form onSubmit={submitCurriculumCategory} className="p-6">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        {editingCurriculumCategory ? 'Ubah Kategori Kurikulum' : 'Tambah Kategori Kurikulum Baru'}
                    </h3>

                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel htmlFor="cc_curriculum" value="Kurikulum Terkait (Opsional)" />
                            <select
                                id="cc_curriculum"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                                value={curriculumCategoryForm.data.curriculum_id}
                                onChange={(e) => curriculumCategoryForm.setData('curriculum_id', e.target.value)}
                            >
                                <option value="">Semua Kurikulum</option>
                                {curriculums.map((curr) => (
                                    <option key={curr.id} value={curr.id}>
                                        {curr.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel htmlFor="cc_code" value="Kode" />
                            <TextInput
                                id="cc_code"
                                type="text"
                                className="mt-1 block w-full uppercase"
                                placeholder="Contoh: WAJIB, LIFESKILL"
                                value={curriculumCategoryForm.data.code}
                                onChange={(e) => curriculumCategoryForm.setData('code', e.target.value)}
                                required
                            />
                            <InputError message={curriculumCategoryForm.errors.code} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="cc_name" value="Nama Kategori Kurikulum" />
                            <TextInput
                                id="cc_name"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Contoh: Wajib, Lifeskill"
                                value={curriculumCategoryForm.data.name}
                                onChange={(e) => curriculumCategoryForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={curriculumCategoryForm.errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="cc_desc" value="Deskripsi (Opsional)" />
                            <TextInput
                                id="cc_desc"
                                type="text"
                                className="mt-1 block w-full"
                                value={curriculumCategoryForm.data.description}
                                onChange={(e) => curriculumCategoryForm.setData('description', e.target.value)}
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="cc_order" value="Urutan Tampil" />
                            <TextInput
                                id="cc_order"
                                type="number"
                                min={1}
                                className="mt-1 block w-full"
                                value={curriculumCategoryForm.data.order}
                                onChange={(e) => curriculumCategoryForm.setData('order', parseInt(e.target.value, 10) || 1)}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowCurriculumCategoryModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={curriculumCategoryForm.processing}>
                            {curriculumCategoryForm.processing ? 'Menyimpan...' : 'Simpan'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal: Tambah / Edit Kategori Mapel */}
            <Modal show={showCategoryModal} onClose={() => setShowCategoryModal(false)} maxWidth="md">
                <form onSubmit={submitCategory} className="p-6">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        {editingCategory ? 'Ubah Kategori Mapel' : 'Tambah Kategori Mapel Baru'}
                    </h3>

                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel htmlFor="cat_curr_cat" value="Kategori Kurikulum (Induk)" />
                            <select
                                id="cat_curr_cat"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                                value={categoryForm.data.curriculum_category_id}
                                onChange={(e) => categoryForm.setData('curriculum_category_id', e.target.value)}
                            >
                                <option value="">-- Pilih Kategori Kurikulum (Opsional) --</option>
                                {curriculumCategories.map((cc) => (
                                    <option key={cc.id} value={cc.id}>
                                        {cc.name} ({cc.code})
                                    </option>
                                ))}
                            </select>
                            <InputError message={categoryForm.errors.curriculum_category_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="cat_code" value="Kode Kategori" />
                            <TextInput
                                id="cat_code"
                                type="text"
                                className="mt-1 block w-full uppercase"
                                placeholder="Contoh: UMUM, LIFE, VOK, THZ"
                                value={categoryForm.data.code}
                                onChange={(e) => categoryForm.setData('code', e.target.value)}
                                required
                            />
                            <InputError message={categoryForm.errors.code} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="cat_name" value="Nama Kategori" />
                            <TextInput
                                id="cat_name"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Contoh: Pelajaran Umum, Lifeskill & Kemandirian"
                                value={categoryForm.data.name}
                                onChange={(e) => categoryForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={categoryForm.errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="cat_desc" value="Deskripsi / Catatan (Opsional)" />
                            <TextInput
                                id="cat_desc"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Deskripsi singkat kelompok mapel"
                                value={categoryForm.data.description}
                                onChange={(e) => categoryForm.setData('description', e.target.value)}
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="cat_order" value="Nomor Urutan Tampilan" />
                            <TextInput
                                id="cat_order"
                                type="number"
                                min={1}
                                className="mt-1 block w-full"
                                value={categoryForm.data.order}
                                onChange={(e) => categoryForm.setData('order', parseInt(e.target.value, 10) || 1)}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2.5 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowCategoryModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={categoryForm.processing}>
                            {categoryForm.processing ? 'Menyimpan...' : 'Simpan Kategori'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal: Tambah / Edit Pembagian Materi (Topic) */}
            <Modal show={showTopicModal} onClose={() => setShowTopicModal(false)} maxWidth="md">
                <form onSubmit={submitTopic} className="p-6">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        {editingTopic ? 'Ubah Pembagian Materi' : 'Tambah Pembagian Materi Baru'}
                    </h3>

                    <div className="mt-4 space-y-4">
                        <InputError message={topicForm.errors.subject_id} className="mt-1" />

                        <div>
                            <InputLabel htmlFor="top_code" value="Kode Materi Singkat" />
                            <TextInput
                                id="top_code"
                                type="text"
                                className="mt-1 block w-full uppercase"
                                placeholder="Contoh: BIL, ALJ, GEO, UANG, BACA, TULIS"
                                value={topicForm.data.code}
                                onChange={(e) => topicForm.setData('code', e.target.value)}
                                required
                            />
                            <InputError message={topicForm.errors.code} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="top_name" value="Nama Pembagian Materi" />
                            <TextInput
                                id="top_name"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Contoh: Bilangan, Aljabar, Geometri, Membaca"
                                value={topicForm.data.name}
                                onChange={(e) => topicForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={topicForm.errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="top_desc" value="Deskripsi / Catatan Lingkup Materi" />
                            <TextInput
                                id="top_desc"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Cakupan pokok bahasan materi ini..."
                                value={topicForm.data.description}
                                onChange={(e) => topicForm.setData('description', e.target.value)}
                            />
                        </div>

                        <div>
                            <InputLabel htmlFor="top_order" value="Nomor Urutan Pembelajaran" />
                            <TextInput
                                id="top_order"
                                type="number"
                                min={1}
                                className="mt-1 block w-full"
                                value={topicForm.data.order}
                                onChange={(e) => topicForm.setData('order', parseInt(e.target.value, 10) || 1)}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2.5 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowTopicModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={topicForm.processing}>
                            {topicForm.processing ? 'Menyimpan...' : 'Simpan Materi'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal: Tambah / Edit Level Pembagian Materi yang Diajarkan */}
            <Modal show={showLevelModal} onClose={() => setShowLevelModal(false)} maxWidth="lg">
                <form onSubmit={submitLevel} className="p-6">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        {editingLevel ? 'Ubah Level Pembagian Materi' : `Tambah Level Baru untuk "${targetTopicForLevel?.name}"`}
                    </h3>

                    <div className="mt-4 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="lvl_code" value="Kode Level" />
                                <TextInput
                                    id="lvl_code"
                                    type="text"
                                    className="mt-1 block w-full uppercase"
                                    placeholder="Contoh: EASY, MEDIUM, HARD, LVL-1"
                                    value={levelForm.data.code}
                                    onChange={(e) => levelForm.setData('code', e.target.value)}
                                    required
                                />
                                <InputError message={levelForm.errors.code} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="lvl_rank" value="Tingkat Urutan (Rank)" />
                                <TextInput
                                    id="lvl_rank"
                                    type="number"
                                    min={1}
                                    className="mt-1 block w-full"
                                    value={levelForm.data.rank_order}
                                    onChange={(e) => levelForm.setData('rank_order', parseInt(e.target.value, 10) || 1)}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="lvl_name" value="Nama Level yang Diajarkan" />
                            <TextInput
                                id="lvl_name"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Contoh: Level Mudah, Level Sedang, Level Mahir"
                                value={levelForm.data.name}
                                onChange={(e) => levelForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={levelForm.errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="lvl_scope" value="Uraian Materi yang Diajarkan di Level Ini" />
                            <textarea
                                id="lvl_scope"
                                rows={3}
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                placeholder="Rincikan konsep/materi yang diajarkan, misal: Operasi hitung dasar penjumlahan dan pengurangan pecahan campuran..."
                                value={levelForm.data.teaching_scope}
                                onChange={(e) => levelForm.setData('teaching_scope', e.target.value)}
                                required
                            />
                            <InputError message={levelForm.errors.teaching_scope} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="lvl_indicators" value="Kriteria & Indikator Penguasaan Siswa (Opsional)" />
                            <textarea
                                id="lvl_indicators"
                                rows={2}
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                placeholder="Indikator penguasaan yang harus dicapai siswa, misal: Mampu menghitung pecahan campuran dengan benar..."
                                value={levelForm.data.mastery_indicators}
                                onChange={(e) => levelForm.setData('mastery_indicators', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2.5 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowLevelModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={levelForm.processing}>
                            {levelForm.processing ? 'Menyimpan...' : 'Simpan Level Materi'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal: Tambah / Edit Modul di dalam Topik Materi */}
            <Modal show={showModuleModal} onClose={() => setShowModuleModal(false)} maxWidth="lg">
                <form onSubmit={submitModule} className="p-6">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        {editingModule ? 'Ubah Modul Materi' : `Tambah Modul Baru untuk "${targetTopicForModule?.name}"`}
                    </h3>

                    <div className="mt-4 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="mod_code" value="Kode Modul (Opsional)" />
                                <TextInput
                                    id="mod_code"
                                    type="text"
                                    className="mt-1 block w-full uppercase"
                                    placeholder="Contoh: MOD-01"
                                    value={moduleForm.data.code}
                                    onChange={(e) => moduleForm.setData('code', e.target.value)}
                                />
                                <InputError message={moduleForm.errors.code} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="mod_order" value="Urutan Modul" />
                                <TextInput
                                    id="mod_order"
                                    type="number"
                                    min={1}
                                    className="mt-1 block w-full"
                                    value={moduleForm.data.order}
                                    onChange={(e) => moduleForm.setData('order', parseInt(e.target.value, 10) || 1)}
                                    required
                                />
                                <InputError message={moduleForm.errors.order} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="mod_name" value="Nama Modul" />
                            <TextInput
                                id="mod_name"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Contoh: Modul 1: Pengenalan Pecahan"
                                value={moduleForm.data.name}
                                onChange={(e) => moduleForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={moduleForm.errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="mod_desc" value="Deskripsi / Ringkasan Modul (Opsional)" />
                            <textarea
                                id="mod_desc"
                                rows={3}
                                className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                placeholder="Uraikan ringkasan materi atau aktivitas pada modul ini..."
                                value={moduleForm.data.description}
                                onChange={(e) => moduleForm.setData('description', e.target.value)}
                            />
                            <InputError message={moduleForm.errors.description} className="mt-1" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2.5 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowModuleModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={moduleForm.processing}>
                            {moduleForm.processing ? 'Menyimpan...' : 'Simpan Modul'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal: Tambah / Edit Level Kesulitan */}
            <Modal show={showDifficultyModal} onClose={() => setShowDifficultyModal(false)} maxWidth="md">
                <form onSubmit={submitDifficulty} className="p-6">
                    <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
                        {editingDifficulty ? 'Ubah Level Kesulitan Materi' : 'Tambah Level Kesulitan Baru'}
                    </h3>

                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel htmlFor="diff_code" value="Kode / Slug (Unik per Cabang)" />
                            <TextInput
                                id="diff_code"
                                type="text"
                                className="mt-1 block w-full uppercase"
                                placeholder="Contoh: EASY, MEDIUM, HARD, HOTS"
                                value={difficultyForm.data.code}
                                onChange={(e) => difficultyForm.setData('code', e.target.value)}
                                required
                            />
                            <InputError message={difficultyForm.errors.code} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="diff_name" value="Nama Level Kesulitan" />
                            <TextInput
                                id="diff_name"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Contoh: Dasar / Mudah, HOTS / Analisis"
                                value={difficultyForm.data.name}
                                onChange={(e) => difficultyForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={difficultyForm.errors.name} className="mt-1" />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="diff_rank" value="Tingkat Urutan (Rank)" />
                                <TextInput
                                    id="diff_rank"
                                    type="number"
                                    min={1}
                                    className="mt-1 block w-full"
                                    value={difficultyForm.data.rank_order}
                                    onChange={(e) => difficultyForm.setData('rank_order', parseInt(e.target.value, 10) || 1)}
                                    required
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="diff_color" value="Warna Badge" />
                                <select
                                    id="diff_color"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    value={difficultyForm.data.color_badge}
                                    onChange={(e) => difficultyForm.setData('color_badge', e.target.value)}
                                >
                                    <option value="emerald">Hijau (Mudah / Dasar)</option>
                                    <option value="blue">Biru (Menengah / Sedang)</option>
                                    <option value="rose">Merah (Sulit / HOTS)</option>
                                    <option value="purple">Ungu (Pengayaan / Akselerasi)</option>
                                    <option value="amber">Kuning / Oranye</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="diff_desc" value="Panduan Guru (Deskripsi)" />
                            <TextInput
                                id="diff_desc"
                                type="text"
                                className="mt-1 block w-full"
                                placeholder="Kriteria materi untuk level ini"
                                value={difficultyForm.data.description}
                                onChange={(e) => difficultyForm.setData('description', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-2.5 border-t border-gray-100 pt-4">
                        <SecondaryButton type="button" onClick={() => setShowDifficultyModal(false)}>
                            Batal
                        </SecondaryButton>
                        <PrimaryButton disabled={difficultyForm.processing}>
                            {difficultyForm.processing ? 'Menyimpan...' : 'Simpan Level'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal: Pengaturan Kompetensi & Spesialisasi Guru */}
            <TeacherCompetencyModal
                show={Boolean(competencyTeacher)}
                onClose={() => setCompetencyTeacher(null)}
                employee={competencyTeacher}
                allSubjects={allSubjectsWithTopics}
                allGradeLevels={gradeLevels}
            />
        </>
    );
}

import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import StudentSubjectPlacementPanel, {
    AvailableClassOption,
    EffectiveSubjectItem,
} from '@/Pages/Student/Partials/StudentSubjectPlacementPanel';
import { SchoolClass } from '@/types';
import { formatCurrency } from '@/Utils/formatters';
import { router } from '@inertiajs/react';
import React, { useEffect, useMemo, useState } from 'react';

export interface UnpaidInvoicePreview {
    id: number;
    title: string;
    remaining: number;
    status: string;
}

export interface PlacementStudentItem {
    id: number;
    name: string;
    nis?: string | null;
    gender?: string | null;
    status?: string;
    learning_type?: string | null;
    current_class_id?: number | null;
    school_branch_id?: number | null;
    current_class?: {
        id: number;
        name: string;
        grade_level?: { id: number; name: string } | null;
    } | null;
    unpaid_invoices_count?: number;
    unpaid_total_amount?: number;
    unpaid_invoices?: UnpaidInvoicePreview[];
    re_registration_status?: string | null;
    effective_subjects?: EffectiveSubjectItem[];
}

interface Props {
    students: PlacementStudentItem[];
    classes: Array<SchoolClass & AvailableClassOption>;
}

const PER_PAGE = 10;

export default function StudentClassPlacementTab({ students, classes }: Props) {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterClassId, setFilterClassId] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [targetClassId, setTargetClassId] = useState<string>(classes[0]?.id ? String(classes[0].id) : '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // State Popup Validasi Penempatan Kelas
    const [pendingPlacement, setPendingPlacement] = useState<{
        students: PlacementStudentItem[];
        targetClassId: string;
    } | null>(null);
    const [verifiedObligations, setVerifiedObligations] = useState(false);
    const [allowDispensation, setAllowDispensation] = useState(false);
    const [dispensationReason, setDispensationReason] = useState('');
    const [validationError, setValidationError] = useState<string | null>(null);

    // State Popup Pengaturan Mata Pelajaran Siswa
    const [subjectModalStudentId, setSubjectModalStudentId] = useState<number | null>(null);

    const filteredStudents = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return students.filter((s) => {
            const matchesSearch =
                !q ||
                s.name.toLowerCase().includes(q) ||
                (s.nis || '').toLowerCase().includes(q);
            if (!matchesSearch) return false;

            if (filterClassId === 'unassigned') return !s.current_class_id;
            if (filterClassId !== 'all') return String(s.current_class_id || '') === filterClassId;
            return true;
        });
    }, [students, searchQuery, filterClassId]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, filterClassId]);

    const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedStudents = useMemo(() => {
        const start = (safePage - 1) * PER_PAGE;
        return filteredStudents.slice(start, start + PER_PAGE);
    }, [filteredStudents, safePage]);

    const unassignedCount = useMemo(
        () => students.filter((s) => !s.current_class_id).length,
        [students]
    );

    const allVisibleSelected =
        paginatedStudents.length > 0 && paginatedStudents.every((s) => selectedIds.includes(s.id));

    const toggleSelectAll = () => {
        if (allVisibleSelected) {
            const visibleSet = new Set(paginatedStudents.map((s) => s.id));
            setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
        } else {
            const merged = new Set([...selectedIds, ...paginatedStudents.map((s) => s.id)]);
            setSelectedIds(Array.from(merged));
        }
    };

    const toggleOne = (id: number) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const submitAssign = (
        ids: number[],
        classIdValue: string,
        options?: {
            verified_obligations?: boolean;
            allow_dispensation?: boolean;
            dispensation_reason?: string;
        }
    ) => {
        if (ids.length === 0) return;
        setIsSubmitting(true);
        setValidationError(null);
        router.post(
            route('learning-preparation.assign-students'),
            {
                student_ids: ids,
                school_class_id: classIdValue ? Number(classIdValue) : null,
                ...(options || {}),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
                    setPendingPlacement(null);
                },
                onError: (errors) => {
                    const firstErr = Object.values(errors)[0];
                    if (firstErr) {
                        setValidationError(String(firstErr));
                    }
                },
                onFinish: () => setIsSubmitting(false),
            }
        );
    };

    const requestAssign = (ids: number[], classIdValue: string) => {
        if (ids.length === 0) return;
        if (!classIdValue) {
            submitAssign(ids, '');
            return;
        }
        const targetStudents = students.filter((s) => ids.includes(s.id));
        setVerifiedObligations(false);
        setAllowDispensation(false);
        setDispensationReason('');
        setValidationError(null);
        setPendingPlacement({
            students: targetStudents,
            targetClassId: classIdValue,
        });
    };

    const pendingTargetClass = useMemo(
        () =>
            pendingPlacement
                ? classes.find((c) => String(c.id) === pendingPlacement.targetClassId) || null
                : null,
        [pendingPlacement, classes]
    );

    const pendingHasUnpaid = useMemo(
        () =>
            Boolean(
                pendingPlacement?.students.some((s) => (s.unpaid_invoices_count || 0) > 0)
            ),
        [pendingPlacement]
    );

    const canConfirmPlacement =
        verifiedObligations &&
        (!pendingHasUnpaid || (allowDispensation && dispensationReason.trim().length > 0));

    const subjectModalStudent = useMemo(
        () => students.find((s) => s.id === subjectModalStudentId) || null,
        [students, subjectModalStudentId]
    );

    return (
        <div className="space-y-4">
            {/* Ringkasan & Filter */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setFilterClassId('all')}
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                filterClassId === 'all'
                                    ? 'bg-indigo-600 text-white shadow-2xs'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                        >
                            Semua Murid ({students.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilterClassId('unassigned')}
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                filterClassId === 'unassigned'
                                    ? 'bg-amber-600 text-white shadow-2xs'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                        >
                            Belum Masuk Kelas ({unassignedCount})
                        </button>
                        <select
                            value={filterClassId === 'all' || filterClassId === 'unassigned' ? '' : filterClassId}
                            onChange={(e) => setFilterClassId(e.target.value || 'all')}
                            className="rounded-xl border-slate-300 text-xs py-1.5"
                        >
                            <option value="">Filter per Kelas...</option>
                            {classes.map((cls) => (
                                <option key={cls.id} value={String(cls.id)}>
                                    {cls.name} ({cls.students_count ?? 0} murid)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="w-full sm:w-64">
                        <TextInput
                            type="text"
                            placeholder="Cari nama atau NIS murid..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full text-xs py-1.5"
                        />
                    </div>
                </div>

                {/* Bar Penempatan Massal */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3">
                    <div className="text-xs text-slate-700">
                        <span className="font-bold text-indigo-900">{selectedIds.length} murid dipilih</span>
                        <span className="text-slate-500 ml-1.5">
                            &bull; Pilih rombel tujuan lalu klik Terapkan (akan divalidasi terlebih dahulu).
                        </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={targetClassId}
                            onChange={(e) => setTargetClassId(e.target.value)}
                            className="rounded-xl border-slate-300 text-xs py-1.5 min-w-[200px]"
                        >
                            <option value="">-- Keluarkan dari Kelas --</option>
                            {classes.map((cls) => (
                                <option key={cls.id} value={String(cls.id)}>
                                    {cls.name} {cls.grade_level ? `(${cls.grade_level.name})` : ''}
                                </option>
                            ))}
                        </select>
                        <PrimaryButton
                            type="button"
                            disabled={selectedIds.length === 0 || isSubmitting}
                            onClick={() => requestAssign(selectedIds, targetClassId)}
                            className="text-xs py-1.5 px-3.5"
                        >
                            {isSubmitting ? 'Menyimpan...' : `Terapkan ke ${selectedIds.length} Murid`}
                        </PrimaryButton>
                    </div>
                </div>
            </div>

            {/* Tabel Murid */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                            <tr>
                                <th className="py-3 pl-4 pr-2 w-10">
                                    <input
                                        type="checkbox"
                                        checked={allVisibleSelected}
                                        onChange={toggleSelectAll}
                                        className="rounded text-indigo-600 focus:ring-indigo-500"
                                    />
                                </th>
                                <th className="py-3 px-3">Nama Murid &amp; NIS</th>
                                <th className="py-3 px-3">Status Kewajiban</th>
                                <th className="py-3 px-3">Kelas Saat Ini</th>
                                <th className="py-3 px-3">Mata Pelajaran</th>
                                <th className="py-3 pr-4 pl-3 text-right min-w-[200px]">Pindahkan / Atur Kelas</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-slate-400">
                                        Tidak ada data murid yang cocok dengan filter.
                                    </td>
                                </tr>
                            ) : (
                                paginatedStudents.map((st) => {
                                    const checked = selectedIds.includes(st.id);
                                    const unpaidCount = st.unpaid_invoices_count || 0;
                                    const subjectCount = st.effective_subjects?.length || 0;
                                    const overrideCount =
                                        st.effective_subjects?.filter((s) => s.is_override).length || 0;

                                    return (
                                        <tr key={st.id} className={checked ? 'bg-indigo-50/40' : 'hover:bg-slate-50/70'}>
                                            <td className="py-3 pl-4 pr-2">
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleOne(st.id)}
                                                    className="rounded text-indigo-600 focus:ring-indigo-500"
                                                />
                                            </td>
                                            <td className="py-3 px-3">
                                                <div className="font-bold text-slate-900">{st.name}</div>
                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                    <span className="text-[11px] font-mono text-slate-400">
                                                        NIS: {st.nis || '-'}
                                                    </span>
                                                    <span
                                                        className={`inline-block rounded px-1.5 py-0.2 text-[9px] font-bold capitalize ${
                                                            st.learning_type === 'homeschooling'
                                                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                                                : 'bg-blue-50 text-blue-800 border border-blue-200'
                                                        }`}
                                                    >
                                                        {st.learning_type || 'Reguler'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-3">
                                                {unpaidCount > 0 ? (
                                                    <div>
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                                            ⚠ {unpaidCount} Tagihan Belum Lunas
                                                        </span>
                                                        <div className="text-[10px] text-rose-600 font-semibold mt-0.5">
                                                            Sisa: {formatCurrency(st.unpaid_total_amount || 0)}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                                        ✓ Kewajiban Lunas
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 px-3">
                                                {st.current_class ? (
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                                                        {st.current_class.name}
                                                        {st.current_class.grade_level ? ` (${st.current_class.grade_level.name})` : ''}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                                                        Belum ada kelas
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 px-3">
                                                {st.current_class_id ? (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[11px] font-semibold text-slate-700">
                                                            {subjectCount} Mapel
                                                            {overrideCount > 0 && (
                                                                <span className="ml-1 text-[10px] text-indigo-600">
                                                                    ({overrideCount} khusus)
                                                                </span>
                                                            )}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setSubjectModalStudentId(st.id)}
                                                            className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-2 py-1 text-[10px] font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                                                        >
                                                            Atur Mapel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-[11px] text-slate-400 italic">
                                                        Ikut kelas setelah ditempatkan
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 pr-4 pl-3 text-right">
                                                <select
                                                    disabled={isSubmitting}
                                                    value={st.current_class_id ? String(st.current_class_id) : ''}
                                                    onChange={(e) => requestAssign([st.id], e.target.value)}
                                                    className="rounded-xl border-slate-300 text-xs py-1.5 w-44"
                                                >
                                                    <option value="">-- Belum Ada Kelas --</option>
                                                    {classes.map((cls) => (
                                                        <option key={cls.id} value={String(cls.id)}>
                                                            {cls.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {filteredStudents.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs">
                        <span className="text-slate-500">
                            Menampilkan{' '}
                            <strong className="text-slate-700">
                                {(safePage - 1) * PER_PAGE + 1}
                            </strong>
                            –
                            <strong className="text-slate-700">
                                {Math.min(safePage * PER_PAGE, filteredStudents.length)}
                            </strong>{' '}
                            dari <strong className="text-slate-700">{filteredStudents.length}</strong> murid
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                            >
                                &larr; Sebelumnya
                            </button>
                            <span className="px-2 font-semibold text-slate-700">
                                Hal {safePage} / {totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                            >
                                Berikutnya &rarr;
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Validasi Kelayakan & Checklist Penempatan Kelas */}
            <Modal
                show={Boolean(pendingPlacement)}
                onClose={() => !isSubmitting && setPendingPlacement(null)}
                maxWidth="xl"
            >
                <div className="p-6 space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-base font-bold text-slate-900">
                            Validasi Penempatan Kelas Siswa
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Kelas tujuan:{' '}
                            <strong className="text-indigo-700">
                                {pendingTargetClass?.name || '-'}
                                {pendingTargetClass?.grade_level
                                    ? ` (${pendingTargetClass.grade_level.name})`
                                    : ''}
                            </strong>
                            {pendingTargetClass?.capacity ? (
                                <span className="ml-2 text-slate-500">
                                    • Kapasitas terisi: {pendingTargetClass.students_count ?? 0}/{pendingTargetClass.capacity}
                                </span>
                            ) : null}
                        </p>
                    </div>

                    {/* Daftar Status Kewajiban Murid */}
                    <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200">
                        {pendingPlacement?.students.map((st) => {
                            const hasUnpaid = (st.unpaid_invoices_count || 0) > 0;
                            return (
                                <div key={st.id} className="p-3 space-y-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <div>
                                            <span className="text-xs font-bold text-slate-900">{st.name}</span>
                                            <span className="ml-2 text-[11px] font-mono text-slate-400">
                                                ({st.nis || 'Tanpa NIS'})
                                            </span>
                                        </div>
                                        {hasUnpaid ? (
                                            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-800">
                                                Belum Lunas ({formatCurrency(st.unpaid_total_amount || 0)})
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                                ✓ SPP / Tagihan Lunas
                                            </span>
                                        )}
                                    </div>
                                    {hasUnpaid && st.unpaid_invoices && st.unpaid_invoices.length > 0 && (
                                        <div className="text-[11px] text-rose-700 pl-1">
                                            Tunggakan:{' '}
                                            {st.unpaid_invoices
                                                .map((inv) => `${inv.title} (${formatCurrency(inv.remaining)})`)
                                                .join(', ')}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Checklist Verifikasi */}
                    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                        <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={verifiedObligations}
                                onChange={(e) => setVerifiedObligations(e.target.checked)}
                                className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>
                                Saya telah memeriksa kelengkapan data administrasi, status daftar ulang, dan kewajiban SPP siswa di atas.
                            </span>
                        </label>

                        {pendingHasUnpaid && (
                            <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                                <p className="text-xs font-semibold text-amber-900">
                                    Secara default kewajiban SPP/tagihan harus lunas sebelum siswa masuk ke kelas.
                                </p>
                                <label className="flex items-start gap-2.5 text-xs text-amber-900 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={allowDispensation}
                                        onChange={(e) => setAllowDispensation(e.target.checked)}
                                        className="mt-0.5 rounded text-amber-600 focus:ring-amber-500"
                                    />
                                    <span className="font-semibold">
                                        Aktifkan Dispensasi (tetap tempatkan siswa ke kelas meski masih ada tunggakan)
                                    </span>
                                </label>
                                {allowDispensation && (
                                    <div>
                                        <InputLabel
                                            htmlFor="dispensation_reason"
                                            value="Alasan / Catatan Dispensasi *"
                                            className="text-[11px]"
                                        />
                                        <TextInput
                                            id="dispensation_reason"
                                            type="text"
                                            className="mt-1 block w-full text-xs"
                                            placeholder="Contoh: Janji bayar orang tua tgl 10 / Beasiswa Yayasan"
                                            value={dispensationReason}
                                            onChange={(e) => setDispensationReason(e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <InputError message={validationError || undefined} />

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                        <SecondaryButton
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => setPendingPlacement(null)}
                            className="text-xs"
                        >
                            Batal
                        </SecondaryButton>
                        <PrimaryButton
                            type="button"
                            disabled={!canConfirmPlacement || isSubmitting}
                            onClick={() => {
                                if (!pendingPlacement) return;
                                submitAssign(
                                    pendingPlacement.students.map((s) => s.id),
                                    pendingPlacement.targetClassId,
                                    {
                                        verified_obligations: verifiedObligations,
                                        allow_dispensation: allowDispensation,
                                        dispensation_reason: dispensationReason,
                                    }
                                );
                            }}
                            className="text-xs"
                        >
                            {isSubmitting ? 'Menyimpan...' : 'Konfirmasi & Tempatkan ke Kelas'}
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>

            {/* Modal Pengaturan Mata Pelajaran Murid */}
            <Modal
                show={Boolean(subjectModalStudent)}
                onClose={() => setSubjectModalStudentId(null)}
                maxWidth="4xl"
            >
                {subjectModalStudent && (
                    <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Pengaturan Mata Pelajaran — {subjectModalStudent.name}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Kelas induk: <strong>{subjectModalStudent.current_class?.name || '-'}</strong>. Secara default mapel mengikuti kelas, atau tambahkan pengecualian di bawah.
                                </p>
                            </div>
                            <SecondaryButton
                                type="button"
                                onClick={() => setSubjectModalStudentId(null)}
                                className="text-xs shrink-0"
                            >
                                Tutup
                            </SecondaryButton>
                        </div>

                        <StudentSubjectPlacementPanel
                            studentId={subjectModalStudent.id}
                            effectiveSubjects={subjectModalStudent.effective_subjects || []}
                            availableClasses={classes}
                            embedded
                        />
                    </div>
                )}
            </Modal>
        </div>
    );
}

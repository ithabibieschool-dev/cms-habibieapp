import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { AcademicYear, FeeTariffItem, SchoolClass, Student } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler } from 'react';

interface AdmissionComponentOption {
    id: number;
    code: string;
    name: string;
    fee_type: string;
    default_amount: number;
    billing_cycle: string;
    billing_day?: number | null;
    due_day?: number | null;
    auto_generate?: boolean;
    cash_account_id?: number | null;
    income_category_id?: number | null;
    cash_account?: { id: number; name: string } | null;
}

interface Props {
    show: boolean;
    onClose: () => void;
    formData: {
        students: Array<
            Pick<Student, 'id' | 'name' | 'nis' | 'learning_type' | 'current_class_id'> & {
                current_class?: Pick<SchoolClass, 'id' | 'name'> | null;
                custom_tariffs?: Array<{
                    id: number;
                    student_id: number;
                    fee_tariff_id: number;
                    custom_amount: number;
                    notes?: string | null;
                    is_active: boolean;
                }>;
            }
        >;
        tariffs: FeeTariffItem[];
        admission_components?: AdmissionComponentOption[];
        academic_years: AcademicYear[];
        classes: SchoolClass[];
    };
}

const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(val || 0);
};

const MONTH_NAMES_ID = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

function buildPeriodOptions(startDate?: string, endDate?: string) {
    const now = new Date();
    const fallbackStart = `${now.getFullYear()}-07`;
    const fallbackEnd = `${now.getFullYear() + 1}-06`;
    const startStr = startDate ? String(startDate).slice(0, 7) : fallbackStart;
    const endStr = endDate ? String(endDate).slice(0, 7) : fallbackEnd;

    const [sy, sm] = startStr.split('-').map(Number);
    const [ey, em] = endStr.split('-').map(Number);

    const options: Array<{ value: string; label: string }> = [];
    let year = sy;
    let month = sm;
    let guard = 0;

    while ((year < ey || (year === ey && month <= em)) && guard < 36) {
        const value = `${year}-${String(month).padStart(2, '0')}`;
        const label = `${MONTH_NAMES_ID[month - 1] || month} ${year} (${value})`;
        options.push({ value, label });

        month += 1;
        if (month > 12) {
            month = 1;
            year += 1;
        }
        guard += 1;
    }

    return options;
}

function buildYearOptions(academicYears: Array<AcademicYear & { start_date?: string; end_date?: string }>) {
    const yearSet = new Set<number>();
    const currentYear = new Date().getFullYear();
    for (let y = currentYear - 1; y <= currentYear + 3; y++) {
        yearSet.add(y);
    }
    academicYears.forEach((ay) => {
        if (ay.start_date) yearSet.add(Number(String(ay.start_date).slice(0, 4)));
        if (ay.end_date) yearSet.add(Number(String(ay.end_date).slice(0, 4)));
    });
    return Array.from(yearSet)
        .filter((y) => Number.isFinite(y) && y > 2000)
        .sort((a, b) => a - b)
        .map((y) => ({ value: String(y), label: `Tahun ${y}` }));
}

export default function BillingCreateModal({ show, onClose, formData }: Props) {
    const [selectedComponentId, setSelectedComponentId] = React.useState('');
    const form = useForm({
        student_id: '' as string | number,
        fee_tariff_id: '' as string | number,
        admission_fee_component_id: '' as string | number,
        cash_account_id: '' as string | number,
        income_category_id: '' as string | number,
        academic_year_id: (formData.academic_years.find((ay) => ay.is_active)?.id || formData.academic_years[0]?.id || '') as string | number,
        title: '',
        period: new Date().toISOString().slice(0, 7),
        period_end: '',
        billing_cycle: '',
        invoice_date: new Date().toISOString().slice(0, 10),
        due_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        total_amount: '' as string | number,
        notes: '',
        generate_until_end_of_year: false,
    });

    const components = formData.admission_components || [];

    const selectedAcademicYear = formData.academic_years.find(
        (ay) => Number(ay.id) === Number(form.data.academic_year_id)
    ) as (AcademicYear & { start_date?: string; end_date?: string }) | undefined;

    const selectedComponentObj = components.find((c) => c.id === Number(selectedComponentId));
    const selectedCycle = selectedComponentObj?.billing_cycle || form.data.billing_cycle || '';
    const isMonthlyCycle = selectedCycle === 'bulanan';
    const isYearlyCycle = selectedCycle === 'tahunan';
    const isPeriodicCycle = isMonthlyCycle || isYearlyCycle;

    const monthOptions = React.useMemo(
        () => buildPeriodOptions(selectedAcademicYear?.start_date, selectedAcademicYear?.end_date),
        [selectedAcademicYear?.start_date, selectedAcademicYear?.end_date]
    );

    const yearOptions = React.useMemo(
        () => buildYearOptions(formData.academic_years as Array<AcademicYear & { start_date?: string; end_date?: string }>),
        [formData.academic_years]
    );

    const periodOptions = isYearlyCycle ? yearOptions : monthOptions;

    const rangePreview = React.useMemo(() => {
        if (isYearlyCycle) {
            const startY = /^\d{4}/.test(form.data.period) ? Number(form.data.period.slice(0, 4)) : new Date().getFullYear();
            const endY = /^\d{4}/.test(form.data.period_end) ? Number(form.data.period_end.slice(0, 4)) : startY;
            const validEnd = Math.max(startY, endY);
            const count = Math.max(1, validEnd - startY + 1);
            return { count, startPeriod: String(startY), endPeriod: String(validEnd), unit: 'tahun' as const };
        }

        const startPeriod = form.data.period && /^\d{4}-\d{2}$/.test(form.data.period)
            ? form.data.period
            : (form.data.invoice_date || new Date().toISOString().slice(0, 10)).slice(0, 7);
        const defaultEnd = selectedAcademicYear?.end_date
            ? String(selectedAcademicYear.end_date).slice(0, 7)
            : startPeriod;
        const endPeriod = form.data.period_end && /^\d{4}-\d{2}$/.test(form.data.period_end)
            ? form.data.period_end
            : defaultEnd;

        const [sy, sm] = startPeriod.split('-').map(Number);
        const [ey, em] = endPeriod.split('-').map(Number);
        const diff = (ey - sy) * 12 + (em - sm) + 1;
        const count = Math.max(1, Math.min(24, Number.isFinite(diff) ? diff : 1));
        return { count, startPeriod, endPeriod: diff >= 1 ? endPeriod : startPeriod, unit: 'bulan' as const };
    }, [isYearlyCycle, form.data.period, form.data.period_end, form.data.invoice_date, selectedAcademicYear?.end_date]);

    const handleSelectComponent = (componentId: string) => {
        setSelectedComponentId(componentId);
        const comp = components.find((c) => c.id === Number(componentId));
        if (comp) {
            const isMonthly = comp.billing_cycle === 'bulanan';
            const isYearly = comp.billing_cycle === 'tahunan';
            const dueDay = comp.due_day ? String(Math.min(28, Math.max(1, comp.due_day))).padStart(2, '0') : null;

            const currentMonth = new Date().toISOString().slice(0, 7);
            const currentYear = String(new Date().getFullYear());
            const nextStartPeriod = isYearly
                ? (/^\d{4}$/.test(form.data.period) ? form.data.period : currentYear)
                : (/^\d{4}-\d{2}$/.test(form.data.period) ? form.data.period : currentMonth);
            const defaultMonthEnd = selectedAcademicYear?.end_date
                ? String(selectedAcademicYear.end_date).slice(0, 7)
                : nextStartPeriod;
            const nextEndPeriod = isYearly ? nextStartPeriod : defaultMonthEnd;

            form.setData((prev) => ({
                ...prev,
                fee_tariff_id: '',
                admission_fee_component_id: comp.id,
                cash_account_id: comp.cash_account_id || '',
                income_category_id: comp.income_category_id || '',
                billing_cycle: comp.billing_cycle,
                period: nextStartPeriod,
                period_end: nextEndPeriod,
                title: (isMonthly || isYearly) ? `${comp.name} - Periode ${nextStartPeriod}` : comp.name,
                due_date: isMonthly && dueDay ? `${nextStartPeriod}-${dueDay}` : prev.due_date,
                total_amount: comp.default_amount ?? '',
                generate_until_end_of_year: isMonthly || isYearly,
            }));
        } else {
            form.setData((prev) => ({
                ...prev,
                admission_fee_component_id: '',
                cash_account_id: '',
                income_category_id: '',
                billing_cycle: '',
                period_end: '',
                generate_until_end_of_year: false,
            }));
        }
    };

    const handleSelectStudent = (studentId: string) => {
        form.setData('student_id', studentId);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('billing.store'), {
            onSuccess: () => {
                setSelectedComponentId('');
                form.reset();
                onClose();
            },
        });
    };

    const selectedTariffObj = formData.tariffs.find((t) => t.id === Number(form.data.fee_tariff_id));
    const activeCustomTariff = selectedTariffObj?.student_tariffs?.find(
        (st) => String(st.student_id) === String(form.data.student_id)
    );

    return (
        <Modal show={show} onClose={onClose} maxWidth="xl">
            <div className="flex flex-col overflow-hidden bg-white">
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <h3 className="text-base font-bold text-gray-900">
                        Terbitkan Tagihan Siswa Satuan
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 text-xl font-bold"
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={submit} className="p-6 space-y-4">
                    {/* Pilih Siswa */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700">
                            Pilih Siswa <span className="text-rose-500">*</span>
                        </label>
                        <select
                            required
                            value={form.data.student_id}
                            onChange={(e) => handleSelectStudent(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-gray-200 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">-- Pilih Siswa --</option>
                            {formData.students.map((st) => (
                                <option key={st.id} value={st.id}>
                                    {st.name} (NIS: {st.nis}) &bull; {st.current_class?.name || 'Tanpa Rombel'} &bull; {st.learning_type}
                                </option>
                            ))}
                        </select>
                        {form.errors.student_id && (
                            <p className="mt-1 text-xs text-rose-500">
                                {form.errors.student_id}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Komponen Biaya Siswa */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Komponen Biaya Siswa (Opsional)
                            </label>
                            <select
                                value={selectedComponentId}
                                onChange={(e) => handleSelectComponent(e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">-- Input Manual / Custom --</option>
                                {components.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} ({formatCurrency(c.default_amount || 0)}) {c.cash_account ? `[${c.cash_account.name}]` : ''}
                                    </option>
                                ))}
                            </select>
                            {selectedComponentObj?.cash_account && (
                                <p className="mt-1 text-[10px] text-emerald-700 font-semibold">
                                    Tujuan Kas: {selectedComponentObj.cash_account.name}
                                </p>
                            )}
                        </div>

                        {/* Periode Mulai & Selesai */}
                        <div className={isPeriodicCycle ? 'grid grid-cols-2 gap-2' : ''}>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700">
                                    {isPeriodicCycle
                                        ? (isYearlyCycle ? 'Tahun Mulai' : 'Periode Mulai')
                                        : (isYearlyCycle ? 'Tahun' : 'Periode Bulan/Tahun')}
                                </label>
                                <select
                                    value={form.data.period}
                                    onChange={(e) => {
                                        const nextPeriod = e.target.value;
                                        const comp = components.find((c) => c.id === Number(selectedComponentId));
                                        const dueDay = comp?.due_day
                                            ? String(Math.min(28, Math.max(1, comp.due_day))).padStart(2, '0')
                                            : null;

                                        form.setData((prev) => ({
                                            ...prev,
                                            period: nextPeriod,
                                            period_end: prev.period_end && prev.period_end < nextPeriod ? nextPeriod : prev.period_end,
                                            title: comp && (isMonthlyCycle || isYearlyCycle) ? `${comp.name} - Periode ${nextPeriod}` : prev.title,
                                            due_date: comp && isMonthlyCycle && dueDay ? `${nextPeriod}-${dueDay}` : prev.due_date,
                                        }));
                                    }}
                                    className="mt-1 w-full rounded-xl border border-gray-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    {!periodOptions.some((o) => o.value === form.data.period) && form.data.period && (
                                        <option value={form.data.period}>{form.data.period}</option>
                                    )}
                                    {periodOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {isPeriodicCycle && (
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700">
                                        {isYearlyCycle ? 'Tahun Selesai' : 'Periode Selesai'}
                                    </label>
                                    <select
                                        value={form.data.period_end || rangePreview.endPeriod}
                                        onChange={(e) => form.setData('period_end', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-gray-200 py-2 px-3 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        {periodOptions
                                            .filter((opt) => opt.value >= form.data.period)
                                            .map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Info Tarif Khusus */}
                    {selectedTariffObj && (
                        <div className="space-y-2">
                            {activeCustomTariff && (
                                <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 border border-amber-200">
                                    <span className="text-base">⭐</span>
                                    <div>
                                        <p className="font-semibold text-amber-900">Tarif Khusus Siswa Diterapkan</p>
                                        <p className="mt-0.5 text-amber-800">
                                            Siswa ini memiliki tarif khusus sebesar <strong className="font-bold">{formatCurrency(activeCustomTariff.custom_amount)}</strong>
                                            {activeCustomTariff.notes ? ` (${activeCustomTariff.notes})` : ''}.
                                        </p>
                                    </div>
                                </div>
                            )}
                            {selectedTariffObj.cash_account && (
                                <div className="flex items-center justify-between text-xs bg-emerald-50/70 border border-emerald-100 text-emerald-900 px-3.5 py-2 rounded-xl">
                                    <span className="font-medium text-emerald-800 flex items-center gap-1.5">
                                        <span>🏦</span> Rekening Kas Penampung:
                                    </span>
                                    <span className="font-semibold text-emerald-950">
                                        {selectedTariffObj.cash_account.name}
                                    </span>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Judul Tagihan */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700">
                            Judul Tagihan <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            placeholder="Contoh: SPP Bulan Oktober 2026"
                            className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                        />
                        {form.errors.title && (
                            <p className="mt-1 text-xs text-rose-500">
                                {form.errors.title}
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {/* Total Nominal */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Nominal Tagihan <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="number"
                                required
                                min="1000"
                                value={form.data.total_amount}
                                onChange={(e) => form.setData('total_amount', e.target.value)}
                                placeholder="500000"
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        {/* Tanggal Terbit */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Tanggal Terbit
                            </label>
                            <input
                                type="date"
                                required
                                value={form.data.invoice_date}
                                onChange={(e) => form.setData('invoice_date', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>

                        {/* Tanggal Jatuh Tempo */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700">
                                Jatuh Tempo <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="date"
                                required
                                value={form.data.due_date}
                                onChange={(e) => form.setData('due_date', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    {/* Opsi Terbitkan Periodik (Hanya untuk siklus Bulanan / Tahunan) */}
                    {isPeriodicCycle && (
                        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 space-y-1">
                            <label className="flex items-start gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.data.generate_until_end_of_year}
                                    onChange={(e) => form.setData('generate_until_end_of_year', e.target.checked)}
                                    className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="text-xs">
                                    <span className="font-bold text-sky-900 block">
                                        {isYearlyCycle
                                            ? `Terbitkan tagihan tahunan sesuai rentang periode (${rangePreview.count} tahun)`
                                            : `Terbitkan tagihan bulanan sesuai rentang periode (${rangePreview.count} bulan)`}
                                    </span>
                                    <span className="text-[11px] text-sky-700">
                                        {form.data.generate_until_end_of_year
                                            ? `Akan diterbitkan ${rangePreview.count} tagihan ${rangePreview.unit}an dari ${rangePreview.startPeriod} s/d ${rangePreview.endPeriod}.`
                                            : `Centang untuk menerbitkan otomatis seluruh periode dari ${rangePreview.startPeriod} s/d ${rangePreview.endPeriod}.`}
                                    </span>
                                </div>
                            </label>
                        </div>
                    )}

                    {/* Catatan */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-700">
                            Catatan Tambahan
                        </label>
                        <textarea
                            rows={2}
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                            placeholder="Keterangan tambahan untuk wali murid..."
                            className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                        <SecondaryButton onClick={onClose}>
                            Batal
                        </SecondaryButton>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {form.processing ? 'Menyimpan...' : 'Terbitkan Tagihan'}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
}


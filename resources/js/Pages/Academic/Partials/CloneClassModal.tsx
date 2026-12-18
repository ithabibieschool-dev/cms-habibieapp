import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { AcademicYear } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';
import { AcademicYearItem } from './AcademicYearHeaderBar';

interface Props {
    show: boolean;
    onClose: () => void;
    currentYear: AcademicYear | undefined;
    availableSourceYears: AcademicYearItem[];
}

export default function CloneClassModal({
    show,
    onClose,
    currentYear,
    availableSourceYears,
}: Props) {
    const form = useForm<{
        source_academic_year_id: number;
        target_academic_year_id: number;
        copy_homeroom_teacher: boolean;
        on_duplicate: 'skip' | 'update';
    }>({
        source_academic_year_id: 0,
        target_academic_year_id: currentYear?.id || 0,
        copy_homeroom_teacher: false,
        on_duplicate: 'skip',
    });

    useEffect(() => {
        if (show) {
            const defaultSource = availableSourceYears[0]?.id || 0;
            form.setData({
                source_academic_year_id: defaultSource,
                target_academic_year_id: currentYear?.id || 0,
                copy_homeroom_teacher: false,
                on_duplicate: 'skip',
            });
            form.clearErrors();
        }
    }, [show, currentYear, availableSourceYears]);

    const selectedSourceYear = availableSourceYears.find(
        (y) => y.id === Number(form.data.source_academic_year_id)
    );
    const previewClasses = selectedSourceYear?.school_classes || [];

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('academic.classes.clone'), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="xl">
            <form onSubmit={handleSubmit} className="p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-gray-900">
                            Salin Rombel dari Tahun Ajaran Lain
                        </h3>
                        <p className="text-xs text-gray-500">
                            Kloning daftar rombel dan kapasitas kelas dari tahun ajaran asal ke tahun ajaran tujuan.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="mt-4 space-y-4">
                    {/* Tahun Asal */}
                    <div>
                        <InputLabel htmlFor="source_year" value="Tahun Ajaran Asal (Sumber) *" />
                        <select
                            id="source_year"
                            className="mt-1 block w-full rounded-md border-gray-300 text-xs shadow-xs focus:border-brand-primary focus:ring-brand-light"
                            value={form.data.source_academic_year_id}
                            onChange={(e) =>
                                form.setData('source_academic_year_id', Number(e.target.value))
                            }
                            required
                        >
                            <option value="">Pilih Tahun Ajaran Asal...</option>
                            {availableSourceYears.map((y) => (
                                <option key={y.id} value={y.id}>
                                    {y.name} ({y.school_classes_count ?? y.school_classes?.length ?? 0} Kelas)
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.source_academic_year_id} className="mt-1 text-xs" />
                    </div>

                    {/* Target Tahun Ajaran */}
                    <div>
                        <InputLabel value="Tahun Ajaran Tujuan" />
                        <div className="mt-1 flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-800">
                            <span>{currentYear?.name || '-'}</span>
                            <span className="rounded bg-brand-light text-brand-primary px-2 py-0.5 text-[10px] font-bold">
                                Tahun Ajaran Terpilih
                            </span>
                        </div>
                    </div>

                    {/* Preview Rombel yang Akan Disalin */}
                    {previewClasses.length > 0 && (
                        <div>
                            <InputLabel value={`Pratinjau Kelas yang Akan Disalin (${previewClasses.length} Kelas)`} />
                            <div className="mt-1 max-h-36 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-2">
                                <div className="flex flex-wrap gap-1.5">
                                    {previewClasses.map((c) => (
                                        <span
                                            key={c.id}
                                            className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-medium text-gray-700 border border-gray-200 shadow-2xs"
                                        >
                                            <span className="font-bold">{c.name}</span>
                                            <span className="text-[10px] text-gray-400">({c.capacity} kursi)</span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Opsi Tambahan */}
                    <div className="space-y-3 pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="copy_homeroom_teacher"
                                checked={form.data.copy_homeroom_teacher}
                                onChange={(e) =>
                                    form.setData('copy_homeroom_teacher', e.target.checked)
                                }
                            />
                            <InputLabel
                                htmlFor="copy_homeroom_teacher"
                                value="Ikut salin penugasan Wali Kelas yang sama"
                            />
                        </div>

                        <div>
                            <InputLabel value="Jika Terdapat Nama Rombel yang Sudah Ada di Tahun Tujuan:" />
                            <div className="mt-1.5 flex gap-4 text-xs">
                                <label className="flex items-center gap-1.5 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="on_duplicate"
                                        value="skip"
                                        checked={form.data.on_duplicate === 'skip'}
                                        onChange={() => form.setData('on_duplicate', 'skip')}
                                        className="text-brand-primary focus:ring-brand-light"
                                    />
                                    <span>Lewati (Skip)</span>
                                </label>
                                <label className="flex items-center gap-1.5 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="on_duplicate"
                                        value="update"
                                        checked={form.data.on_duplicate === 'update'}
                                        onChange={() => form.setData('on_duplicate', 'update')}
                                        className="text-brand-primary focus:ring-brand-light"
                                    />
                                    <span>Perbarui Kapasitas & Wali Kelas</span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        type="submit"
                        disabled={form.processing || !form.data.source_academic_year_id}
                    >
                        Salin {previewClasses.length > 0 ? `${previewClasses.length} Rombel` : 'Rombel'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

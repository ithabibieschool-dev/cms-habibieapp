import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect, useMemo } from 'react';
import { generateJpTimeSlots, JpSettings } from './jpSlotUtils';

interface Props {
    show: boolean;
    jpSettings: JpSettings;
    onClose: () => void;
}

const DURATION_PRESETS = [30, 35, 40, 45, 50, 60] as const;

export default function JpSettingsModal({ show, jpSettings, onClose }: Props) {
    const form = useForm<JpSettings>({
        jp_duration_minutes: jpSettings.jp_duration_minutes,
        schedule_start_time: jpSettings.schedule_start_time,
        schedule_slot_count: jpSettings.schedule_slot_count,
        target_jp_per_week: jpSettings.target_jp_per_week,
    });

    useEffect(() => {
        if (show) {
            form.clearErrors();
            form.setData({
                jp_duration_minutes: jpSettings.jp_duration_minutes,
                schedule_start_time: jpSettings.schedule_start_time,
                schedule_slot_count: jpSettings.schedule_slot_count,
                target_jp_per_week: jpSettings.target_jp_per_week,
            });
        }
    }, [show, jpSettings]);

    const previewSlots = useMemo(() => generateJpTimeSlots(form.data), [form.data]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post(route('schedules.jp-settings'), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                        Pengaturan JP &amp; Pola Slot Jam Pelajaran
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Sesuaikan durasi 1 Jam Pelajaran (JP) dan pola slot jam harian sesuai kebijakan sekolah.
                        Perhitungan beban ajar guru dan opsi jam di form jadwal akan otomatis mengikuti pengaturan ini.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Durasi 1 JP */}
                    <div className="sm:col-span-2">
                        <InputLabel htmlFor="jp_duration_minutes" value="Durasi 1 JP (Menit) *" className="text-xs" />
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            {DURATION_PRESETS.map((preset) => {
                                const active = Number(form.data.jp_duration_minutes) === preset;
                                return (
                                    <button
                                        key={preset}
                                        type="button"
                                        onClick={() => form.setData('jp_duration_minutes', preset)}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                                            active
                                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50'
                                        }`}
                                    >
                                        {preset} Menit
                                    </button>
                                );
                            })}
                            <div className="flex items-center gap-1.5">
                                <TextInput
                                    id="jp_duration_minutes"
                                    type="number"
                                    min={15}
                                    max={180}
                                    value={form.data.jp_duration_minutes}
                                    onChange={(e) => form.setData('jp_duration_minutes', Number(e.target.value))}
                                    className="w-24 text-xs py-1.5"
                                    required
                                />
                                <span className="text-xs text-slate-500">menit/JP</span>
                            </div>
                        </div>
                        <InputError message={form.errors.jp_duration_minutes} className="mt-1" />
                    </div>

                    {/* Jam Mulai KBM */}
                    <div>
                        <InputLabel htmlFor="schedule_start_time" value="Jam Mulai Slot JP 1 *" className="text-xs" />
                        <TextInput
                            id="schedule_start_time"
                            type="time"
                            value={form.data.schedule_start_time}
                            onChange={(e) => form.setData('schedule_start_time', e.target.value)}
                            className="mt-1 block w-full text-xs"
                            required
                        />
                        <InputError message={form.errors.schedule_start_time} className="mt-1" />
                    </div>

                    {/* Jumlah Slot JP per Hari */}
                    <div>
                        <InputLabel htmlFor="schedule_slot_count" value="Jumlah Slot JP per Hari *" className="text-xs" />
                        <TextInput
                            id="schedule_slot_count"
                            type="number"
                            min={1}
                            value={form.data.schedule_slot_count}
                            onChange={(e) => form.setData('schedule_slot_count', Number(e.target.value))}
                            className="mt-1 block w-full text-xs"
                            required
                        />
                        <InputError message={form.errors.schedule_slot_count} className="mt-1" />
                    </div>

                    {/* Target Beban Ajar Mingguan */}
                    <div className="sm:col-span-2">
                        <InputLabel htmlFor="target_jp_per_week" value="Target Beban Ajar Guru per Minggu (JP) *" className="text-xs" />
                        <div className="mt-1 flex items-center gap-2">
                            <TextInput
                                id="target_jp_per_week"
                                type="number"
                                min={1}
                                max={60}
                                value={form.data.target_jp_per_week}
                                onChange={(e) => form.setData('target_jp_per_week', Number(e.target.value))}
                                className="w-28 text-xs"
                                required
                            />
                            <span className="text-xs text-slate-500">
                                JP/minggu (standar sertifikasi nasional: 24 JP)
                            </span>
                        </div>
                        <InputError message={form.errors.target_jp_per_week} className="mt-1" />
                    </div>
                </div>

                {/* Live Preview Pola Slot */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-700">
                            Preview Pola Slot Penjadwalan ({previewSlots.length} JP × {form.data.jp_duration_minutes} menit)
                        </span>
                        <span className="text-[11px] text-slate-500">
                            {previewSlots[0]?.label.split(' - ')[0]} s.d. {previewSlots[previewSlots.length - 1]?.label.split(' - ')[1]}
                        </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 max-h-60 overflow-y-auto pr-1">
                        {previewSlots.map((slot) => (
                            <div
                                key={slot.id}
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center"
                            >
                                <div className="text-[10px] font-bold text-indigo-600">{slot.shortLabel}</div>
                                <div className="text-[11px] font-semibold text-slate-700">{slot.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={form.processing}>
                        {form.processing ? 'Menyimpan...' : 'Simpan Pengaturan JP'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

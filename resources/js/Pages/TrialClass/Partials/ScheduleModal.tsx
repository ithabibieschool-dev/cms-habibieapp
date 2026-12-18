import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { TrialClassItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    trialClass: TrialClassItem | null;
    teachers: Array<{ id: number; name: string; nip?: string | null; specialization?: string | null }>;
    rooms: Array<{ id: number; name: string; code?: string | null }>;
}

export default function ScheduleModal({ show, onClose, trialClass, teachers, rooms }: Props) {
    const form = useForm({
        assigned_teacher_id: '',
        assigned_teacher_2_id: '',
        room_id: '',
        session_type: 'tatap_muka' as 'tatap_muka' | 'online',
        scheduled_date: '',
        scheduled_time_start: '08:30',
        scheduled_time_end: '10:00',
        location_notes: '',
    });

    useEffect(() => {
        if (trialClass) {
            form.setData({
                assigned_teacher_id: trialClass.assigned_teacher_id ? String(trialClass.assigned_teacher_id) : (teachers[0]?.id ? String(teachers[0].id) : ''),
                assigned_teacher_2_id: trialClass.assigned_teacher_2_id ? String(trialClass.assigned_teacher_2_id) : '',
                room_id: trialClass.room_id ? String(trialClass.room_id) : '',
                session_type: trialClass.session_type || 'tatap_muka',
                scheduled_date: trialClass.scheduled_date ? trialClass.scheduled_date.substring(0, 10) : new Date().toISOString().substring(0, 10),
                scheduled_time_start: trialClass.scheduled_time_start || '08:30',
                scheduled_time_end: trialClass.scheduled_time_end || '10:00',
                location_notes: (trialClass as any).location_notes || '',
            });
            form.clearErrors();
        }
    }, [trialClass]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!trialClass) return;
        form.patch(route('trial-classes.schedule', trialClass.id), {
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={submit} className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Jadwalkan Trial & Pilih Guru
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Calon Siswa: <strong>{trialClass?.student_name}</strong> ({trialClass?.target_grade_level?.name})
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                    >
                        &times;
                    </button>
                </div>

                {trialClass?.child_interests && (
                    <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs text-indigo-900">
                        <strong>Minat Anak:</strong> {trialClass.child_interests}
                        <div className="text-[11px] text-indigo-600 mt-0.5">
                            Sesuaikan guru pendamping dengan minat dan kebutuhan calon siswa.
                        </div>
                    </div>
                )}

                <div className="space-y-3">
                    <div>
                        <InputLabel value="Guru Pendamping Utama *" />
                        <select
                            value={form.data.assigned_teacher_id}
                            onChange={(e) => form.setData('assigned_teacher_id', e.target.value)}
                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1 font-medium"
                            required
                        >
                            <option value="">-- Pilih Guru Pendamping Utama --</option>
                            {teachers.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.name} {t.specialization ? `(${t.specialization})` : ''}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.assigned_teacher_id} className="mt-1" />
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <InputLabel value="Guru Pendamping 2 (Opsional)" />
                            <span className="text-[10px] text-slate-400 italic">Boleh dikosongkan</span>
                        </div>
                        <select
                            value={form.data.assigned_teacher_2_id}
                            onChange={(e) => form.setData('assigned_teacher_2_id', e.target.value)}
                            className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1 font-medium"
                        >
                            <option value="">-- Tanpa Guru Pendamping 2 --</option>
                            {teachers
                                .filter((t) => String(t.id) !== form.data.assigned_teacher_id)
                                .map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.name} {t.specialization ? `(${t.specialization})` : ''}
                                    </option>
                                ))}
                        </select>
                        <InputError message={form.errors.assigned_teacher_2_id} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <InputLabel value="Jenis Sesi Trial *" />
                            <select
                                value={form.data.session_type}
                                onChange={(e) => form.setData('session_type', e.target.value as 'tatap_muka' | 'online')}
                                className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                            >
                                <option value="tatap_muka">Tatap Muka di Sekolah</option>
                                <option value="online">Online / Virtual Class</option>
                            </select>
                        </div>

                        <div>
                            <InputLabel value="Ruang / Fasilitas (Opsional)" />
                            <select
                                value={form.data.room_id}
                                onChange={(e) => form.setData('room_id', e.target.value)}
                                className="w-full text-xs rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 mt-1"
                            >
                                <option value="">-- Pilih Ruangan --</option>
                                {rooms.map((r) => (
                                    <option key={r.id} value={r.id}>
                                        {r.name} {r.code ? `[${r.code}]` : ''}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.room_id} className="mt-1" />
                        </div>
                    </div>

                    <div>
                        <InputLabel value="Tanggal Trial *" />
                        <TextInput
                            type="date"
                            value={form.data.scheduled_date}
                            onChange={(e) => form.setData('scheduled_date', e.target.value)}
                            className="w-full mt-1"
                            required
                        />
                        <InputError message={form.errors.scheduled_date} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel value="Jam Mulai *" />
                            <TextInput
                                type="time"
                                value={form.data.scheduled_time_start}
                                onChange={(e) => form.setData('scheduled_time_start', e.target.value)}
                                className="w-full mt-1"
                                required
                            />
                            <InputError message={form.errors.scheduled_time_start} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel value="Jam Selesai *" />
                            <TextInput
                                type="time"
                                value={form.data.scheduled_time_end}
                                onChange={(e) => form.setData('scheduled_time_end', e.target.value)}
                                className="w-full mt-1"
                                required
                            />
                            <InputError message={form.errors.scheduled_time_end} className="mt-1" />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                    <SecondaryButton onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={form.processing}>
                        {form.processing ? 'Menyimpan...' : 'Konfirmasi Jadwal'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}


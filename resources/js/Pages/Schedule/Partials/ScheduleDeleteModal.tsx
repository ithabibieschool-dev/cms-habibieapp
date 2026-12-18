import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { TeachingScheduleItem } from '@/types';
import { router } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    show: boolean;
    schedule: TeachingScheduleItem | null;
    onClose: () => void;
}

export default function ScheduleDeleteModal({
    show,
    schedule,
    onClose,
}: Props) {
    const [deleting, setDeleting] = useState(false);

    if (!schedule) return null;

    const handleDelete = () => {
        setDeleting(true);
        router.delete(route('schedules.destroy', schedule.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleting(false);
                onClose();
            },
            onError: () => {
                setDeleting(false);
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Hapus Sesi Jadwal KBM?
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Tindakan ini akan menghapus sesi mengajar ini dari kalender KBM mingguan.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1 text-slate-700">
                    <p>
                        <strong>Mata Pelajaran:</strong> {schedule.subject?.name}
                    </p>
                    <p>
                        <strong>Kelas Rombel:</strong> {schedule.school_class?.name}
                    </p>
                    <p>
                        <strong>Guru Pengampu:</strong> {schedule.employee?.name}
                    </p>
                    <p>
                        <strong>Waktu:</strong> {schedule.day_of_week},{' '}
                        {schedule.start_time.substring(0, 5)} - {schedule.end_time.substring(0, 5)}
                    </p>
                    {schedule.room && (
                        <p>
                            <strong>Ruang:</strong> {schedule.room}
                        </p>
                    )}
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <DangerButton onClick={handleDelete} disabled={deleting} className="text-xs">
                        {deleting ? 'Menghapus...' : 'Ya, Hapus Jadwal'}
                    </DangerButton>
                </div>
            </div>
        </Modal>
    );
}

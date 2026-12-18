import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler } from 'react';
import { EmployeeLeaveItem } from './LeaveTable';

interface Props {
    show: boolean;
    onClose: () => void;
    leave: EmployeeLeaveItem | null;
    onSuccess: () => void;
}

export default function LeaveRejectModal({
    show,
    onClose,
    leave,
    onSuccess,
}: Props) {
    const { data, setData, patch, processing, errors, reset, clearErrors } = useForm<{
        rejection_reason: string;
    }>({
        rejection_reason: '',
    });

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!leave) return;

        patch(route('employee-leaves.reject', leave.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                clearErrors();
                onSuccess();
            },
        });
    };

    if (!leave) return null;

    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <form onSubmit={handleSubmit} className="p-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                    <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center font-bold text-lg shadow-2xs">
                        ⚠️
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-slate-900 leading-tight">
                            Tolak Permohonan Cuti
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Pemohon: <strong>{leave.employee?.name}</strong> ({leave.leave_type_label})
                        </p>
                    </div>
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="rejection_reason"
                        value="Alasan Penolakan *"
                        className="text-xs font-semibold"
                    />
                    <textarea
                        id="rejection_reason"
                        rows={3}
                        value={data.rejection_reason}
                        onChange={(e) => setData('rejection_reason', e.target.value)}
                        placeholder="Contoh: Jadwal ujian sekolah berlangsung pada tanggal tersebut, mohon ajukan di tanggal lain..."
                        className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-rose-500 focus:ring-rose-500"
                        required
                    />
                    <InputError message={errors.rejection_reason} className="mt-1" />
                </div>

                <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs rounded-xl">
                        Batal
                    </SecondaryButton>
                    <DangerButton
                        type="submit"
                        disabled={processing || !data.rejection_reason.trim()}
                        className="text-xs rounded-xl shadow-2xs"
                    >
                        {processing ? 'Menolak...' : 'Konfirmasi Tolak Permohonan'}
                    </DangerButton>
                </div>
            </form>
        </Modal>
    );
}

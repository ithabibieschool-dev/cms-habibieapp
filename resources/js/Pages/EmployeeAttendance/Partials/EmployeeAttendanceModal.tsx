import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { AttendanceStatus, EmployeeAttendanceItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    employee: EmployeeAttendanceItem | null;
    date: string;
    formattedDate: string;
}

const QUICK_NOTES_BY_STATUS: Record<AttendanceStatus, string[]> = {
    hadir: ['Tepat waktu', 'Hadir apel pagi', 'Piket pagi'],
    terlambat: ['Macet lalu lintas', 'Kendaraan bermasalah', 'Urusan darurat', 'Hujan deras'],
    izin: ['Tugas dinas luar', 'Pelatihan / workshop', 'Urusan keluarga', 'Cuti tahunan'],
    sakit: ['Surat dokter terlampir', 'Istirahat di rumah', 'Rawat inap', 'Gejala flu'],
    alpa: ['Tanpa keterangan', 'Tidak dapat dihubungi'],
};

export default function EmployeeAttendanceModal({
    show,
    onClose,
    employee,
    date,
    formattedDate,
}: Props) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm<{
        employee_id: number;
        date: string;
        status: AttendanceStatus;
        check_in: string;
        check_out: string;
        notes: string;
    }>({
        employee_id: 0,
        date: date,
        status: 'hadir',
        check_in: '07:00',
        check_out: '',
        notes: '',
    });

    useEffect(() => {
        if (employee) {
            setData({
                employee_id: employee.id,
                date: date,
                status: employee.attendance?.status || 'hadir',
                check_in: employee.attendance?.check_in || '07:00',
                check_out: employee.attendance?.check_out || '',
                notes: employee.attendance?.notes || '',
            });
            clearErrors();
        }
    }, [employee, date]);

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('employee-attendances.store'), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
            },
        });
    };

    if (!employee) return null;

    const statusOptions: { value: AttendanceStatus; label: string; icon: string; color: string }[] = [
        { value: 'hadir', label: 'Hadir', icon: '✅', color: 'border-emerald-500 bg-emerald-50 text-emerald-800' },
        { value: 'terlambat', label: 'Terlambat', icon: '⚠️', color: 'border-amber-500 bg-amber-50 text-amber-800' },
        { value: 'izin', label: 'Izin', icon: '📄', color: 'border-sky-500 bg-sky-50 text-sky-800' },
        { value: 'sakit', label: 'Sakit', icon: '🏥', color: 'border-purple-500 bg-purple-50 text-purple-800' },
        { value: 'alpa', label: 'Alpa', icon: '❌', color: 'border-rose-500 bg-rose-50 text-rose-800' },
    ];

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-base shadow-2xs">
                            {employee.name.charAt(0)}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-900 leading-tight">
                                Presensi Pegawai: {employee.name}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {formattedDate} &bull; {employee.nip ? `NIP: ${employee.nip}` : 'Non-NIP'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                    >
                        ✕
                    </button>
                </div>

                <div className="mt-5 space-y-4">
                    {/* Status Selection Buttons */}
                    <div>
                        <InputLabel value="Status Kehadiran" className="text-xs font-bold text-slate-700 mb-2" />
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {statusOptions.map((opt) => {
                                const isSelected = data.status === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setData('status', opt.value)}
                                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-bold transition shadow-2xs ${
                                            isSelected
                                                ? `${opt.color} ring-2 ring-indigo-400`
                                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span className="text-base mb-1">{opt.icon}</span>
                                        <span>{opt.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <InputError message={errors.status} className="mt-1" />
                    </div>

                    {/* Time fields (only relevant for hadir/terlambat) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="check_in" value="Jam Masuk (Check-in)" className="text-xs font-semibold" />
                            <TextInput
                                id="check_in"
                                type="time"
                                value={data.check_in || ''}
                                onChange={(e) => setData('check_in', e.target.value)}
                                className="mt-1 block w-full text-xs rounded-xl"
                            />
                            <InputError message={errors.check_in} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="check_out" value="Jam Pulang (Check-out)" className="text-xs font-semibold" />
                            <TextInput
                                id="check_out"
                                type="time"
                                value={data.check_out || ''}
                                onChange={(e) => setData('check_out', e.target.value)}
                                className="mt-1 block w-full text-xs rounded-xl"
                            />
                            <InputError message={errors.check_out} className="mt-1" />
                        </div>
                    </div>

                    {/* Quick Tags for Notes */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <InputLabel htmlFor="notes" value="Keterangan / Alasan" className="text-xs font-semibold" />
                            <span className="text-[10px] text-slate-400">Klik tag untuk menambahkan cepat</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {QUICK_NOTES_BY_STATUS[data.status]?.map((tag) => (
                                <button
                                    key={tag}
                                    type="button"
                                    onClick={() => setData('notes', tag)}
                                    className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition"
                                >
                                    + {tag}
                                </button>
                            ))}
                        </div>
                        <textarea
                            id="notes"
                            rows={3}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Catatan kehadiran, nomor surat tugas/dokter, atau alasan izin..."
                            className="w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                        />
                        <InputError message={errors.notes} className="mt-1" />
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs rounded-xl">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        type="submit"
                        disabled={processing}
                        className="text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Presensi'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

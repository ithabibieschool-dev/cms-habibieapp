import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler } from 'react';

interface EmployeeItem {
    id: number;
    name: string;
    nip: string | null;
    type: string;
}

interface Props {
    show: boolean;
    onClose: () => void;
    canManage: boolean;
    currentEmployee: EmployeeItem | null;
    activeEmployees: EmployeeItem[];
    leaveTypes: Record<string, string>;
}

export default function LeaveCreateModal({
    show,
    onClose,
    canManage,
    currentEmployee,
    activeEmployees,
    leaveTypes,
}: Props) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm<{
        employee_id: number | string;
        leave_type: string;
        start_date: string;
        end_date: string;
        reason: string;
        attachment: File | null;
        substitute_teacher_id: number | string;
        substitute_notes: string;
    }>({
        employee_id: currentEmployee ? currentEmployee.id : '',
        leave_type: 'cuti_tahunan',
        start_date: '',
        end_date: '',
        reason: '',
        attachment: null,
        substitute_teacher_id: '',
        substitute_notes: '',
    });

    const calculateEstimatedDays = () => {
        if (!data.start_date || !data.end_date) return 0;
        const start = new Date(data.start_date);
        const end = new Date(data.end_date);
        if (end < start) return 0;

        let count = 0;
        const cur = new Date(start);
        while (cur <= end) {
            if (cur.getDay() !== 0) {
                // Not Sunday
                count++;
            }
            cur.setDate(cur.getDate() + 1);
        }
        return Math.max(1, count);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('employee-leaves.store'), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                reset();
                clearErrors();
            },
        });
    };

    const estimatedDays = calculateEstimatedDays();

    return (
        <Modal show={show} onClose={onClose} maxWidth="xl">
            <form onSubmit={handleSubmit} className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shadow-2xs">
                            📝
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-900 leading-tight">
                                Formulir Pengajuan Cuti & Izin
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Permohonan akan diajukan ke kepala sekolah untuk ditinjau dan disetujui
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
                    {/* Employee Selector (if admin / canManage) */}
                    {canManage && (
                        <div>
                            <InputLabel htmlFor="employee_id" value="Pegawai Pemohon *" className="text-xs font-semibold" />
                            <select
                                id="employee_id"
                                value={data.employee_id}
                                onChange={(e) => setData('employee_id', e.target.value)}
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                                required
                            >
                                <option value="">-- Pilih Pegawai --</option>
                                {activeEmployees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name} {emp.nip ? `(${emp.nip})` : ''} - {emp.type}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.employee_id} className="mt-1" />
                        </div>
                    )}

                    {/* Jenis Cuti */}
                    <div>
                        <InputLabel htmlFor="leave_type" value="Jenis Cuti / Izin *" className="text-xs font-semibold" />
                        <select
                            id="leave_type"
                            value={data.leave_type}
                            onChange={(e) => setData('leave_type', e.target.value)}
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500 font-semibold"
                            required
                        >
                            {Object.entries(leaveTypes).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.leave_type} className="mt-1" />
                    </div>

                    {/* Rentang Tanggal */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <InputLabel htmlFor="start_date" value="Tanggal Mulai *" className="text-xs font-semibold" />
                            <TextInput
                                id="start_date"
                                type="date"
                                value={data.start_date}
                                onChange={(e) => setData('start_date', e.target.value)}
                                className="mt-1 block w-full text-xs rounded-xl"
                                required
                            />
                            <InputError message={errors.start_date} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="end_date" value="Tanggal Selesai *" className="text-xs font-semibold" />
                            <TextInput
                                id="end_date"
                                type="date"
                                value={data.end_date}
                                onChange={(e) => setData('end_date', e.target.value)}
                                className="mt-1 block w-full text-xs rounded-xl"
                                required
                            />
                            <InputError message={errors.end_date} className="mt-1" />
                        </div>
                    </div>

                    {/* Estimasi Durasi Hari */}
                    {estimatedDays > 0 && (
                        <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between text-xs">
                            <span className="font-semibold text-indigo-900">Perkiraan Durasi Cuti:</span>
                            <span className="font-black text-indigo-700 bg-white px-2.5 py-1 rounded-lg shadow-2xs border border-indigo-100">
                                {estimatedDays} Hari Kerja (Senin–Sabtu)
                            </span>
                        </div>
                    )}

                    {/* Alasan */}
                    <div>
                        <InputLabel htmlFor="reason" value="Alasan Pengajuan Cuti / Izin *" className="text-xs font-semibold" />
                        <textarea
                            id="reason"
                            rows={3}
                            value={data.reason}
                            onChange={(e) => setData('reason', e.target.value)}
                            placeholder="Jelaskan keperluan atau alasan pengajuan cuti secara ringkas..."
                            className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                            required
                        />
                        <InputError message={errors.reason} className="mt-1" />
                    </div>

                    {/* Guru Pengganti / Inval */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
                        <h4 className="text-xs font-bold text-slate-800">
                            🔄 Koordinasi KBM / Guru Pengganti (Inval)
                        </h4>
                        <div>
                            <InputLabel htmlFor="substitute_teacher_id" value="Pilih Guru Pengganti (Opsional)" className="text-[11px] font-semibold" />
                            <select
                                id="substitute_teacher_id"
                                value={data.substitute_teacher_id}
                                onChange={(e) => setData('substitute_teacher_id', e.target.value)}
                                className="mt-1 block w-full rounded-xl border-slate-300 text-xs shadow-2xs focus:border-indigo-500 focus:ring-indigo-500"
                            >
                                <option value="">-- Tidak Ada / Pengganti Mandiri --</option>
                                {activeEmployees
                                    .filter((emp) => emp.type === 'guru' && emp.id !== Number(data.employee_id))
                                    .map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.name} {emp.nip ? `(${emp.nip})` : ''}
                                        </option>
                                    ))}
                            </select>
                        </div>
                        <div>
                            <InputLabel htmlFor="substitute_notes" value="Catatan Tugas / Arahan KBM" className="text-[11px] font-semibold" />
                            <TextInput
                                id="substitute_notes"
                                type="text"
                                value={data.substitute_notes}
                                onChange={(e) => setData('substitute_notes', e.target.value)}
                                placeholder="Contoh: Modul latihan bab 4 dan tugas kelompok..."
                                className="mt-1 block w-full text-xs rounded-xl"
                            />
                        </div>
                    </div>

                    {/* Dokumen Lampiran */}
                    <div>
                        <InputLabel htmlFor="attachment" value="Dokumen Bukti Lampiran (PDF / Gambar)" className="text-xs font-semibold" />
                        <input
                            id="attachment"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => setData('attachment', e.target.files ? e.target.files[0] : null)}
                            className="mt-1 block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                            Format diizinkan: JPG, PNG, PDF (Maks. 2MB). Wajib untuk izin sakit dokter atau surat tugas.
                        </p>
                        <InputError message={errors.attachment} className="mt-1" />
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
                        className="text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 focus:bg-indigo-700 shadow-2xs font-bold"
                    >
                        {processing ? 'Mengirimkan...' : 'Kirim Pengajuan Cuti'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

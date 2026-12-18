import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { Student } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    student: Student;
    onClose: () => void;
}

export default function LeaveApplicationModal({ show, student, onClose }: Props) {
    const leaveForm = useForm<{
        student_id: number | string;
        permission_type: string;
        start_date: string;
        end_date: string;
        reason: string;
        attachment: File | null;
        applicant_name: string;
        applicant_phone: string;
    }>({
        student_id: student.id,
        permission_type: 'sakit',
        start_date: '',
        end_date: '',
        reason: '',
        attachment: null,
        applicant_name: student.parent_name || 'Orang Tua Murid',
        applicant_phone: student.parent_phone || '',
    });

    useEffect(() => {
        if (show) {
            leaveForm.setData({
                student_id: student.id,
                permission_type: 'sakit',
                start_date: '',
                end_date: '',
                reason: '',
                attachment: null,
                applicant_name: student.parent_name || 'Orang Tua Murid',
                applicant_phone: student.parent_phone || '',
            });
            leaveForm.clearErrors();
        }
    }, [show, student]);

    const handleLeaveSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        leaveForm.post(route('student-leaves.store'), {
            onSuccess: () => {
                onClose();
                leaveForm.reset();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleLeaveSubmit} className="p-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-900">
                                Ajukan Izin / Sakit untuk {student.name}
                            </h3>
                            <p className="text-xs text-slate-500">
                                Pemberitahuan resmi langsung ke Wali Kelas & Kesiswaan.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 text-xl font-bold"
                    >
                        &times;
                    </button>
                </div>

                <div className="py-4 space-y-4">
                    {/* Jenis Izin */}
                    <div>
                        <InputLabel htmlFor="parent_perm_type" value="Jenis Izin / Kondisi *" />
                        <select
                            id="parent_perm_type"
                            value={leaveForm.data.permission_type}
                            onChange={(e) => leaveForm.setData('permission_type', e.target.value)}
                            className="mt-1 block w-full text-xs font-medium border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-indigo-500"
                            required
                        >
                            <option value="sakit">Sakit (Disertai Surat Dokter/Resep bila ada)</option>
                            <option value="izin">Izin Kepentingan Pribadi</option>
                            <option value="keperluan_keluarga">Keperluan Keluarga / Acara Penting</option>
                            <option value="dispensasi">Dispensasi Lomba / Kegiatan Khusus</option>
                        </select>
                        <InputError message={leaveForm.errors.permission_type} className="mt-1" />
                    </div>

                    {/* Rentang Tanggal Mulai & Selesai */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="parent_start_date" value="Tanggal Mulai *" />
                            <TextInput
                                id="parent_start_date"
                                type="date"
                                value={leaveForm.data.start_date}
                                onChange={(e) => leaveForm.setData('start_date', e.target.value)}
                                className="mt-1 block w-full text-xs font-medium"
                                required
                            />
                            <InputError message={leaveForm.errors.start_date} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="parent_end_date" value="Tanggal Selesai *" />
                            <TextInput
                                id="parent_end_date"
                                type="date"
                                value={leaveForm.data.end_date}
                                onChange={(e) => leaveForm.setData('end_date', e.target.value)}
                                className="mt-1 block w-full text-xs font-medium"
                                required
                            />
                            <InputError message={leaveForm.errors.end_date} className="mt-1" />
                        </div>
                    </div>

                    {/* Nama Pemohon & No Kontak */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="parent_applicant_name" value="Nama Orang Tua / Pemohon *" />
                            <TextInput
                                id="parent_applicant_name"
                                type="text"
                                placeholder="Nama Ayah / Ibu"
                                value={leaveForm.data.applicant_name}
                                onChange={(e) => leaveForm.setData('applicant_name', e.target.value)}
                                className="mt-1 block w-full text-xs font-medium"
                                required
                            />
                            <InputError message={leaveForm.errors.applicant_name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="parent_applicant_phone" value="No. WhatsApp / HP" />
                            <TextInput
                                id="parent_applicant_phone"
                                type="text"
                                placeholder="0812xxxxxxxx"
                                value={leaveForm.data.applicant_phone}
                                onChange={(e) => leaveForm.setData('applicant_phone', e.target.value)}
                                className="mt-1 block w-full text-xs font-medium"
                            />
                            <InputError message={leaveForm.errors.applicant_phone} className="mt-1" />
                        </div>
                    </div>

                    {/* Alasan */}
                    <div>
                        <InputLabel htmlFor="parent_reason" value="Alasan Izin / Kondisi Sakit Anak *" />
                        <textarea
                            id="parent_reason"
                            rows={3}
                            value={leaveForm.data.reason}
                            onChange={(e) => leaveForm.setData('reason', e.target.value)}
                            placeholder="Jelaskan kondisi kesehatan anak atau keperluan izin..."
                            className="mt-1 block w-full text-xs font-medium border-slate-200 rounded-xl bg-white focus:border-indigo-500 focus:ring-indigo-500"
                            required
                        />
                        <InputError message={leaveForm.errors.reason} className="mt-1" />
                    </div>

                    {/* Foto Surat Dokter */}
                    <div>
                        <InputLabel
                            htmlFor="parent_attachment"
                            value="Foto Surat Keterangan Dokter / Bukti (Opsional)"
                        />
                        <input
                            id="parent_attachment"
                            type="file"
                            accept=".jpg,.jpeg,.png,.pdf"
                            onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    leaveForm.setData('attachment', e.target.files[0]);
                                }
                            }}
                            className="mt-1 block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        <p className="text-[11px] text-slate-400 mt-1">Format: JPG, PNG, PDF (Maksimal 5MB)</p>
                        <InputError message={leaveForm.errors.attachment} className="mt-1" />
                    </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={leaveForm.processing} className="text-xs">
                        {leaveForm.processing ? 'Mengirim...' : 'Kirim Permohonan Izin'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
